[CmdletBinding()]
param(
  [ValidateSet('Preflight','Demo','Smoke','Verify')][string]$Mode = 'Preflight',
  [string]$Node22 = $env:LEARNING_NODE22,
  [string]$Node24 = $env:LEARNING_NODE24,
  [string]$JavaHome = $env:LEARNING_JAVA_HOME,
  [string]$EmulatorCache = $env:LEARNING_EMULATOR_CACHE,
  [string]$Chrome = $env:LEARNING_CHROME,
  [switch]$Headed
)
$ErrorActionPreference = 'Stop'
if ($env:OS -ne 'Windows_NT') { throw 'Learning Demo requires the Windows host.' }
if ($Headed -and $Mode -ne 'Smoke') { throw '-Headed is available with Smoke. Demo already opens a visible isolated window.' }
$repo = (Resolve-Path -LiteralPath (Join-Path $PSScriptRoot '..')).Path

function Find-Node([int]$major, [string]$specified) {
  $systemNode = (Get-Command node.exe -ErrorAction SilentlyContinue).Source
  $cached = Join-Path $env:TEMP "peerswap-node$major/node_modules/node/bin/node.exe"
  foreach ($candidate in @($specified, $systemNode, $cached)) {
    if (!$candidate -or !(Test-Path -LiteralPath $candidate -PathType Leaf)) { continue }
    $version = & $candidate --version
    if ($LASTEXITCODE -eq 0 -and $version -match "^v$major[.]") { return (Resolve-Path -LiteralPath $candidate).Path }
  }
  throw "Supply the installed Node $major executable via -Node$major or LEARNING_NODE$major."
}

$node22Exe = Find-Node 22 $Node22
$node24Exe = Find-Node 24 $Node24
if (!$JavaHome) { $JavaHome = $env:JAVA_HOME }
if (!$JavaHome) {
  $javaExecutable = (Get-Command java.exe -ErrorAction SilentlyContinue).Source
  if ($javaExecutable) { $JavaHome = Split-Path -Parent (Split-Path -Parent $javaExecutable) }
}
if (!$JavaHome -and (Test-Path -LiteralPath "$env:TEMP/peerswap-jre21")) {
  $jre = Get-ChildItem -LiteralPath "$env:TEMP/peerswap-jre21" -Directory |
    Where-Object { Test-Path -LiteralPath (Join-Path $_.FullName 'bin/java.exe') } | Select-Object -First 1
  if ($jre) { $JavaHome = $jre.FullName }
}
if (!$JavaHome -or !(Test-Path -LiteralPath "$JavaHome/bin/java.exe" -PathType Leaf)) {
  throw 'Supply the installed Java 21+ runtime via -JavaHome or LEARNING_JAVA_HOME.'
}
$javaVersion = (& "$JavaHome/bin/java.exe" --version | Select-Object -First 1)
if ($LASTEXITCODE -ne 0 -or $javaVersion -notmatch '^(openjdk|java) (2[1-9]|[3-9][0-9])([. ]|$)') {
  throw 'The cached Firestore emulator requires Java 21 or later.'
}
if (!$EmulatorCache) { $EmulatorCache = Join-Path $env:USERPROFILE '.cache/firebase/emulators' }
$want = Join-Path $repo 'node_modules/firebase-tools/lib/emulator/downloadableEmulatorInfo.json'
if (!(Test-Path -LiteralPath $want)) { throw 'Existing Firebase CLI emulator metadata is unavailable.' }
$info = Get-Content -LiteralPath $want -Raw | ConvertFrom-Json
$binary = $info.firestore.downloadPathRelativeToCacheDir
if (!$binary -or !(Test-Path -LiteralPath (Join-Path $EmulatorCache $binary) -PathType Leaf)) {
  throw "Cached Firestore emulator unavailable. Supply a populated -EmulatorCache path for $binary."
}
if (!$Chrome) {
  $Chrome = @("$env:ProgramFiles/Google/Chrome/Application/chrome.exe",
    "${env:ProgramFiles(x86)}/Google/Chrome/Application/chrome.exe","$env:LOCALAPPDATA/Google/Chrome/Application/chrome.exe") |
    Where-Object { Test-Path -LiteralPath $_ -PathType Leaf } | Select-Object -First 1
}
if (!$Chrome -or !(Test-Path -LiteralPath $Chrome -PathType Leaf)) { throw 'Supply the locally installed Google Chrome executable via -Chrome.' }
$Chrome = (Resolve-Path -LiteralPath $Chrome).Path
if ((Get-Item -LiteralPath $Chrome).VersionInfo.ProductName -ne 'Google Chrome') { throw 'The selected executable is not Google Chrome.' }
foreach ($file in @('firebase.chat-test.json','firestore.rules','node_modules/firebase-tools/lib/bin/firebase.js',
                    'node_modules/playwright/package.json','node_modules/typescript/bin/tsc',
                    'functions/node_modules/firebase-admin/package.json','scripts/learning-demo/loopback.cjs',
                    'scripts/learning-demo/chrome.cjs','scripts/learning-demo/runner.cjs','scripts/learning-demo/session.mjs')) {
  if (!(Test-Path -LiteralPath (Join-Path $repo $file) -PathType Leaf)) { throw "Required repository file or installed dependency is missing: $file" }
}
$config = Get-Content -LiteralPath (Join-Path $repo 'firebase.chat-test.json') -Raw | ConvertFrom-Json
if ($config.firestore.database -ne '(default)' -or $config.emulators.auth.port -ne 9197 -or
    $config.emulators.firestore.port -ne 8187 -or $config.emulators.functions.port -ne 5187 -or
    @(@($config.emulators.auth.host, $config.emulators.firestore.host, $config.emulators.functions.host) |
      Where-Object { $_ -ne '127.0.0.1' }).Count -gt 0) { throw 'The Firebase demo config differs from the approved loopback binding.' }
$available = Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory
if ($available.AvailableMBytes -lt 2400 -or $available.PercentCommittedBytesInUse -ge 88) {
  throw "Memory preflight failed: $($available.AvailableMBytes) MiB available and $($available.PercentCommittedBytesInUse)% committed."
}
$listeners = @(Get-NetTCPConnection -State Listen -ErrorAction SilentlyContinue |
  Where-Object LocalPort -in @(3000,8187,9197,5187,4197,4400,4500,9150))
if ($listeners.Count) {
  throw ("Reserved ports occupied. No process was stopped. " + ($listeners | Select-Object LocalAddress,LocalPort,OwningProcess | ConvertTo-Json -Compress))
}
Write-Host "Host preflight passed ($($available.AvailableMBytes) MiB available, $($available.PercentCommittedBytesInUse)% committed)."
if ($Mode -eq 'Preflight') { return }

$snapshot = @{}
function Set-DemoEnv([string]$key, [string]$value) {
  if (!$snapshot.ContainsKey($key)) { $snapshot[$key] = [Environment]::GetEnvironmentVariable($key,'Process') }
  [Environment]::SetEnvironmentVariable($key,$value,'Process')
}
$stage = Join-Path $env:TEMP ('peerswap-learning-demo-' + [Guid]::NewGuid().ToString('N').Substring(0,12))
$evidence = Join-Path $stage 'evidence'
$hostAppData = $env:APPDATA
$hostProfile = $env:USERPROFILE
New-Item -ItemType Directory -Path $stage,$evidence,"$stage/functions","$stage/cli","$stage/home" | Out-Null
Write-Host "Learning evidence: $evidence"
Push-Location -LiteralPath $stage
try {
  foreach ($directory in @('src','public','scripts','test','e2e','functions/src','functions/test')) {
    & robocopy.exe (Join-Path $repo $directory) (Join-Path $stage $directory) /E /XJ /R:0 /W:0 /XD node_modules artifacts test-results playwright-report /XF '.env*' /NFL /NDL /NJH /NJS /NP | Out-Null
    if ($LASTEXITCODE -ge 8) { throw "Could not stage $directory." }
  }
  foreach ($file in @('package.json','tsconfig.json','vite.config.ts','nitro.config.ts','index.html','firebase.chat-test.json','firebase.json','firestore.rules','functions/package.json','functions/tsconfig.json')) {
    Copy-Item -LiteralPath (Join-Path $repo $file) -Destination (Join-Path $stage $file)
  }
  New-Item -ItemType Junction -Path "$stage/node_modules" -Target "$repo/node_modules" | Out-Null
  New-Item -ItemType Junction -Path "$stage/functions/node_modules" -Target "$repo/functions/node_modules" | Out-Null
  '{"projectId":"peerswap-learning-unbound","apiKey":"unused-fail-closed","authDomain":"localhost","firestoreDatabaseId":"(default)"}' |
    Set-Content -LiteralPath "$stage/firebase-applet-config.json" -Encoding utf8
  @(
    'import { mergeConfig } from "vite";',
    'import config from "./vite.config.ts";',
    'const rediscovered = ["@radix-ui/react-accordion","@radix-ui/react-collapsible","@radix-ui/react-dialog","@radix-ui/react-label","@radix-ui/react-progress","@radix-ui/react-radio-group","@radix-ui/react-slot","@radix-ui/react-tabs","@supabase/supabase-js","@tanstack/react-query","class-variance-authority","clsx","firebase/app","firebase/auth","firebase/firestore","firebase/functions","i18next","lucide-react","react-i18next","sonner","tailwind-merge","zod"];',
    'export default async (env) => mergeConfig(typeof config === "function" ? await config(env) : await config, { cacheDir: ".learning-vite-cache", optimizeDeps: { include: rediscovered } });'
  ) | Set-Content -LiteralPath "$stage/vite.learning-demo.config.mts" -Encoding utf8

  foreach ($variable in @(Get-ChildItem Env: | Where-Object Name -Match '^(VITE_|GOOGLE_|GCLOUD_|GCP_|CLOUDSDK_|FIREBASE_|PEERSWAP_LEARNING_|.*_PROXY$|NODE_OPTIONS|NODE_PATH|.*JAVA.*OPTIONS|JDK.*OPTIONS)')) {
    Set-DemoEnv $variable.Name $null
  }
  Set-DemoEnv PATH ((Split-Path -Parent $node22Exe) + ';' + (Join-Path $JavaHome 'bin') + ';' + "$env:SystemRoot/System32;$env:SystemRoot")
  Set-DemoEnv JAVA_HOME $JavaHome
  Set-DemoEnv JAVA_TOOL_OPTIONS '-Xms64m -Xmx352m -XX:ActiveProcessorCount=2 -Djava.net.useSystemProxies=false -Dhttp.proxyHost=127.0.0.1 -Dhttp.proxyPort=4197 -Dhttps.proxyHost=127.0.0.1 -Dhttps.proxyPort=4197'
  Set-DemoEnv FIREBASE_EMULATORS_PATH $EmulatorCache
  Set-DemoEnv HOME "$stage/home"
  Set-DemoEnv APPDATA "$stage/home"
  Set-DemoEnv USERPROFILE "$stage/home"
  Set-DemoEnv XDG_CONFIG_HOME "$stage/cli"
  Set-DemoEnv CLOUDSDK_CONFIG "$stage/cli"
  Set-DemoEnv CI 'true'
  Set-DemoEnv DO_NOT_TRACK '1'
  Set-DemoEnv FIREBASE_CLI_DISABLE_UPDATE_CHECK 'true'
  Set-DemoEnv GCE_METADATA_HOST '127.0.0.1:1'
  Set-DemoEnv GCLOUD_PROJECT 'demo-peerswap-chat-ui'
  Set-DemoEnv FIRESTORE_DATABASE_ID '(default)'
  Set-DemoEnv FIRESTORE_EMULATOR_HOST '127.0.0.1:8187'
  Set-DemoEnv FIREBASE_AUTH_EMULATOR_HOST '127.0.0.1:9197'
  Set-DemoEnv PEERSWAP_LEARNING_EMULATOR 'true'
  Set-DemoEnv PEERSWAP_LEARNING_FUNCTIONS_HOST '127.0.0.1:5187'
  Set-DemoEnv PEERSWAP_LEARNING_REGION 'us-central1'
  Set-DemoEnv PEERSWAP_LEARNING_ACTIVE_KEY 'local-v1'
  $bytes = New-Object byte[] 32
  $rng = [Security.Cryptography.RandomNumberGenerator]::Create()
  try { $rng.GetBytes($bytes) } finally { $rng.Dispose() }
  Set-DemoEnv PEERSWAP_LEARNING_KEYS ('local-v1:' + ([BitConverter]::ToString($bytes).Replace('-','').ToLowerInvariant()))
  [Array]::Clear($bytes,0,$bytes.Length)
  foreach ($flag in @('VITE_FIREBASE_EMULATORS','VITE_CHAT_WORKSPACE','VITE_LEARNING_PREVIEW','VITE_LEARNING_PERSISTENCE','CHAT_REQUESTS_EMULATOR_ENABLED','FIREBASE_FUNCTIONS_DISCOVERY_OUTPUT_PATH')) { Set-DemoEnv $flag 'true' }
  Set-DemoEnv VITE_ACTIVITY_COUNTERS 'false'
  Set-DemoEnv ACTIVITY_COUNTERS_EMULATOR_ENABLED 'false'
  Set-DemoEnv FUNCTIONS_DISCOVERY_TIMEOUT '40'
  Set-DemoEnv LEARNING_DEMO_MODE $Mode
  Set-DemoEnv LEARNING_DEMO_HEADED_SMOKE $(if ($Headed) { 'true' } else { 'false' })
  Set-DemoEnv LEARNING_DEMO_STAGE $stage
  Set-DemoEnv LEARNING_DEMO_EVIDENCE $evidence
  Set-DemoEnv QA_RESULTS $evidence
  Set-DemoEnv LEARNING_DEMO_NODE24 $node24Exe
  Set-DemoEnv LEARNING_DEMO_CHROME $Chrome
  Set-DemoEnv LEARNING_DEMO_HOST_APPDATA $hostAppData
  Set-DemoEnv LEARNING_DEMO_HOST_PROFILE $hostProfile
  $portable = $stage.Replace('\','/')
  Set-DemoEnv NODE_OPTIONS ('--require "' + $portable + '/scripts/learning-demo/loopback.cjs" --max-old-space-size=448')
  & $node22Exe node_modules/typescript/bin/tsc -p functions/tsconfig.json *> "$evidence/functions-compile.log"
  if ($LASTEXITCODE -ne 0) { throw "Functions compilation failed. See $evidence/functions-compile.log." }
  Set-DemoEnv NODE_OPTIONS ($env:NODE_OPTIONS + ' --require "' + $portable + '/scripts/learning-demo/chrome.cjs"')
  if ($Mode -eq 'Demo') { Write-Host 'Starting the isolated Chrome demo. Close its tab or window to end the session.' }
  & $node22Exe node_modules/firebase-tools/lib/bin/firebase.js emulators:exec --only auth,firestore,functions --project demo-peerswap-chat-ui --config firebase.chat-test.json ('node "' + $portable + '/scripts/learning-demo/runner.cjs"') *> "$evidence/emulators.log"
  if ($LASTEXITCODE -ne 0) { throw "Learning $Mode failed. See $evidence/emulators.log and the suite evidence." }
  Write-Host "Learning $Mode finished. Emulator lifecycle closed. Evidence: $evidence"
} finally {
  Pop-Location
  foreach ($key in $snapshot.Keys) { [Environment]::SetEnvironmentVariable($key,$snapshot[$key],'Process') }
}
