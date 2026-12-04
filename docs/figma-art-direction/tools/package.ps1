$ErrorActionPreference = 'Stop'
$docsRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$repoRoot = [IO.Path]::GetFullPath((Join-Path $docsRoot '..\..'))
$archiveTarget = Join-Path $repoRoot 'figma-art-direction.zip'
$exclusions = @('evidence/repository-before.json','evidence/archive-manifest.json','evidence/native-state.json','tools/write-specifications.mjs','tools/update-native-report.mjs')
$relativeFiles = @(Get-ChildItem -LiteralPath $docsRoot -Recurse -File | ForEach-Object { $_.FullName.Substring($docsRoot.Length+1).Replace('\','/') } | Where-Object { $exclusions -notcontains $_ } | Sort-Object)
$manifest = [ordered]@{ CreatedDate='2026-12-03'; Status='NATIVE INITIAL DESIGN CREATED — FULL VISUAL VALIDATION BLOCKED BY STARTER MCP LIMIT'; FileURL='https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT'; Files=$relativeFiles; IncludedGeneratedVisuals=2; MissingRequestedVisuals=@('Rendered A/B/C Golden Screen comparison','Complete original expressive icon studies','Desktop/mobile exports','Native interaction prototype','Two rendered before/after refinement cycles','Complete light/dark specimens'); Excluded=@('Detailed baseline path/hash list','Local workflow session ledger and one-time report generators','Credentials and browser data','Font binaries','Proprietary reference assets','Private account screenshots','Unrelated existing reports or source code') }
$manifest | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $docsRoot 'evidence\archive-manifest.json') -Encoding utf8
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$stream = [IO.File]::Open($archiveTarget,[IO.FileMode]::Create)
$archive = [IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Create)
try {
  foreach ($relative in @($relativeFiles)+@('evidence/archive-manifest.json')) {
    [IO.Compression.ZipFileExtensions]::CreateEntryFromFile($archive,(Join-Path $docsRoot $relative),('figma-art-direction/'+$relative),[IO.Compression.CompressionLevel]::Optimal) | Out-Null
  }
} finally { $archive.Dispose(); $stream.Dispose() }
$readBack = [IO.Compression.ZipFile]::OpenRead($archiveTarget)
try {
  $entries=$readBack.Entries.Count
  foreach ($entry in $readBack.Entries) { $reader=$entry.Open(); try { $reader.CopyTo([IO.Stream]::Null) } finally { $reader.Dispose() } }
} finally { $readBack.Dispose() }
[pscustomobject]@{ Archive=$archiveTarget; Entries=$entries; Bytes=(Get-Item -LiteralPath $archiveTarget).Length; SHA256=(Get-FileHash -LiteralPath $archiveTarget).Hash; EveryEntryReadBack=$true; NativeFileReferenceIncluded=$true; NativeFileBinaryIncluded=$false } | ConvertTo-Json
