$ErrorActionPreference = 'Stop'
# Read-only guest inventory. Never output environment values, command lines or credentials.
$adapters = @(Get-NetAdapter -IncludeHidden | Select-Object Name, Status, InterfaceDescription)
$routes = @(Get-NetRoute | Where-Object { $_.DestinationPrefix -notmatch '^(127\.|::1/|224\.|ff00:)' } | Select-Object DestinationPrefix, InterfaceAlias)
$dns = @(Get-DnsClientServerAddress | Where-Object { $_.ServerAddresses.Count -gt 0 } | Select-Object InterfaceAlias, AddressFamily, ServerAddresses)
$proxy = Get-ItemProperty 'HKCU:\Software\Microsoft\Windows\CurrentVersion\Internet Settings' -ErrorAction SilentlyContinue
$winHttp = (& "$env:SystemRoot/System32/netsh.exe" winhttp show proxy | Out-String)
if ($LASTEXITCODE -ne 0) { throw 'WinHTTP inventory failed.' }
$sensitive = @('FIREBASE_CONFIG','GOOGLE_APPLICATION_CREDENTIALS','GOOGLE_CLOUD_PROJECT','FIREBASE_TOKEN','GOOGLE_OAUTH_ACCESS_TOKEN','HTTP_PROXY','HTTPS_PROXY','ALL_PROXY','NODE_OPTIONS','NODE_PATH')
$present = @($sensitive | Where-Object { [Environment]::GetEnvironmentVariable($_) })
$credentialPaths = @('.config/gcloud','.config/firebase','.aws','.azure','.ssh','AppData/Roaming/gcloud','AppData/Roaming/configstore')
$credentialPresent = @($credentialPaths | Where-Object { Test-Path -LiteralPath (Join-Path $env:USERPROFILE $_) })
$processes = @(Get-CimInstance Win32_Process | Select-Object ProcessId, ParentProcessId, Name, ExecutablePath, CreationDate)
[pscustomobject]@{
  sandboxAccount = ($env:USERNAME -eq 'WDAGUtilityAccount')
  adapters = $adapters
  routes = $routes
  dns = $dns
  proxyConfigured = ([bool]$proxy.ProxyEnable -or [bool]$proxy.AutoConfigURL -or $winHttp -notmatch 'Direct access \(no proxy server\)')
  sensitiveVariablesPresent = $present
  credentialDirectoriesPresent = $credentialPresent
  drives = @(Get-PSDrive -PSProvider FileSystem | Select-Object Name, Root)
  processes = $processes
} | ConvertTo-Json -Depth 6 -Compress
