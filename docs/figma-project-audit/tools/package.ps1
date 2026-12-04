$ErrorActionPreference='Stop'
$docsRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$repoRoot=[IO.Path]::GetFullPath((Join-Path $docsRoot '..\..'))
$target=Join-Path $repoRoot 'figma-project-audit.zip'
$files=@(Get-ChildItem -LiteralPath $docsRoot -Recurse -File | ForEach-Object {$_.FullName.Substring($docsRoot.Length+1).Replace('\','/')} | Where-Object {$_ -ne 'evidence/repository-before.json' -and $_ -ne 'evidence/archive-manifest.json'} | Sort-Object)
$manifest=[ordered]@{AuditDate='2026-12-04';Task='figma-project-audit';Status='Read-only audit delivered; founder approval pending';NativeFiles=@('https://www.figma.com/design/khx9TrLSUaulF7A70LVTeU','https://www.figma.com/design/hQIoVYIPSwqrimz9NJIqDT');SourcePNGExports=17;ComparisonSheets=6;Files=$files;Excluded=@('Detailed repository baseline path/hash list','Credentials and account identifiers','Browser/session data','Signed temporary asset URLs','Unrelated production code or archives','Font binaries')}
$manifest | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath (Join-Path $docsRoot 'evidence\archive-manifest.json') -Encoding utf8
Add-Type -AssemblyName System.IO.Compression
Add-Type -AssemblyName System.IO.Compression.FileSystem
$stream=[IO.File]::Open($target,[IO.FileMode]::Create)
$zip=[IO.Compression.ZipArchive]::new($stream,[IO.Compression.ZipArchiveMode]::Create)
try {foreach($relative in @($files)+@('evidence/archive-manifest.json')){[IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,(Join-Path $docsRoot $relative),('figma-project-audit/'+$relative),[IO.Compression.CompressionLevel]::Optimal) | Out-Null}}finally{$zip.Dispose();$stream.Dispose()}
$verify=[IO.Compression.ZipFile]::OpenRead($target)
try{$count=$verify.Entries.Count;foreach($entry in $verify.Entries){$read=$entry.Open();try{$read.CopyTo([IO.Stream]::Null)}finally{$read.Dispose()}}}finally{$verify.Dispose()}
[pscustomobject]@{Archive=$target;Entries=$count;Bytes=(Get-Item -LiteralPath $target).Length;SHA256=(Get-FileHash -LiteralPath $target).Hash;AllEntriesReadBack=$true} | ConvertTo-Json
