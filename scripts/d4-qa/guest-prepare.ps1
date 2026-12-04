param([Parameter(Mandatory=$true)][ValidatePattern('^[a-fA-F0-9]{64}$')][string]$ManifestSha256)
$ErrorActionPreference = 'Stop'
if ($env:USERNAME -ne 'WDAGUtilityAccount') { throw 'Guest copy is restricted to Windows Sandbox.' }
$source = 'C:\PeerSwapInput'
$target = 'C:\PeerSwapQA'
if (!(Test-Path -LiteralPath "$source/manifest.json") -or (Test-Path -LiteralPath $target)) { throw 'Expected input missing or guest destination occupied; nothing was reset.' }
if (@(Get-ChildItem -LiteralPath $source -Recurse -Force | Where-Object { $_.Attributes -band [IO.FileAttributes]::ReparsePoint }).Count) { throw 'Input contains a link/junction.' }
if ((Get-FileHash -LiteralPath "$source/manifest.json" -Algorithm SHA256).Hash -ne $ManifestSha256) { throw 'Manifest differs from independently approved host checksum.' }
$manifest = Get-Content -LiteralPath "$source/manifest.json" -Raw | ConvertFrom-Json
if ($manifest.project -ne 'demo-peerswap-d4-qa' -or $manifest.database -ne '(default)') { throw 'Unexpected QA identity.' }
foreach ($file in $manifest.files) {
  if ($file.path -match '(^/|\\|:|(^|/)\.\.?(/|$))') { throw 'Unsafe manifest path.' }
  $path = [IO.Path]::GetFullPath((Join-Path $source $file.path))
  if (!$path.StartsWith($source + '\', [StringComparison]::OrdinalIgnoreCase)) { throw 'Manifest escaped input.' }
  if ((Get-Item -LiteralPath $path).Length -ne $file.size -or (Get-FileHash -LiteralPath $path -Algorithm SHA256).Hash -ne $file.sha256) { throw 'Input integrity failed.' }
}
New-Item -ItemType Directory -Path $target | Out-Null
Get-ChildItem -LiteralPath $source -Force | Copy-Item -Destination $target -Recurse
Write-Output 'Copied to guest-local C:\PeerSwapQA. No build, emulator or test was started.'
Write-Output "After approval for containment probes: C:\PeerSwapQA\tools\node24.exe C:\PeerSwapQA\app\scripts\d4-qa\guest-verify.mjs --collect-probes-in-approved-sandbox --manifest-sha256=$ManifestSha256"
