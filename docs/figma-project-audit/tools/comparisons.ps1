$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$docsRoot=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$renders=Join-Path $docsRoot 'evidence\renders'
$out=Join-Path $docsRoot 'evidence\comparisons'
New-Item -ItemType Directory -Force -Path $out | Out-Null
function Make-Comparison([string]$name,[string]$title,[string[]]$images,[string[]]$labels,[int]$columns=2,[int]$cellWidth=720,[int]$cellHeight=450) {
 $rows=[int][Math]::Ceiling($images.Count/$columns)
 $bitmap=[Drawing.Bitmap]::new($columns*$cellWidth+48,100+$rows*($cellHeight+50)+24)
 $graphics=[Drawing.Graphics]::FromImage($bitmap)
 $graphics.Clear([Drawing.Color]::FromArgb(239,241,234))
 $graphics.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
 $font=[Drawing.Font]::new('Arial',18,[Drawing.FontStyle]::Bold)
 $small=[Drawing.Font]::new('Arial',12)
 $brush=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(23,32,27))
 try {
  $graphics.DrawString($title,$font,$brush,24,20)
  $graphics.DrawString('READ-ONLY AUDIT | Native Figma exports | 4 December 2026 | No design changes',$small,$brush,24,55)
  for($i=0;$i -lt $images.Count;$i++){
   $x=24+($i%$columns)*$cellWidth; $y=100+[int][Math]::Floor($i/$columns)*($cellHeight+50)
   $graphics.DrawString($labels[$i],$small,$brush,$x,$y)
   $image=[Drawing.Image]::FromFile((Join-Path $renders ($images[$i]+'.png')))
   try { $scale=[Math]::Min(($cellWidth-16)/$image.Width,$cellHeight/$image.Height); $w=[int]($image.Width*$scale);$h=[int]($image.Height*$scale);$graphics.DrawImage($image,[Drawing.Rectangle]::new($x,$y+28,$w,$h)) } finally {$image.Dispose()}
  }
  $bitmap.Save((Join-Path $out ($name+'.png')),[Drawing.Imaging.ImageFormat]::Png)
 } finally {$brush.Dispose();$font.Dispose();$small.Dispose();$graphics.Dispose();$bitmap.Dispose()}
}
Make-Comparison 'files-brand-system' 'Historical original vs experimental V2 - different product surfaces' @('original-login','v2-C-desktop') @('Historical original / Login / 1440 x 900','Experimental V2 / Journey C / 1440 x 900')
Make-Comparison 'journey-desktop-ABC' 'Experimental Journey A / B / C - equal desktop viewport' @('v2-A-desktop','v2-B-desktop','v2-C-desktop') @('A / Precision','B / Playful Mastery','C / Hybrid') 3 640 400
Make-Comparison 'journey-mobile-ABC' 'Experimental mobile A / B / C - actual 390 x 844 source frames' @('v2-A-mobile','v2-B-mobile','v2-C-mobile') @('A / Precision','B / Playful Mastery','C / Hybrid') 3 390 844
Make-Comparison 'button-families' 'Native button families - unapproved controls' @('v2-buttons-A','v2-buttons-B','v2-buttons-C') @('A / Precision edge','B / Tactile enamel','C / Shared instrument') 1 1680 548
Make-Comparison 'node-materials' 'Native node materials - functional glyphs still generic' @('v2-nodes-A','v2-nodes-B','v2-nodes-C') @('A / Technical module','B / Soft token','C / Sculpted facets') 1 1120 316
Make-Comparison 'auth-import-defects' 'Historical native imports - shared text-fit defects' @('original-login','original-signup','original-recovery') @('Login / headline and button wrapping','Signup / headline and CTA clipping','Recovery / same editorial layout constraints') 3 640 400
Get-ChildItem -LiteralPath $out -File | Select-Object Name,Length
