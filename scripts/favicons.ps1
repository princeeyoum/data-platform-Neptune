# Génère les favicons PNG et ICO du Portail CAP100, à partir du même dessin que public/favicon.svg
# (grille 64 x 64 : tuile au dégradé Neptune, « N » blanc, point blanc).
# Après une modification de favicon.svg, reporter le dessin ici puis lancer (Windows) :
#   powershell -ExecutionPolicy Bypass -File scripts/favicons.ps1
param([string]$Sortie = (Join-Path $PSScriptRoot '..\public'))
Add-Type -AssemblyName System.Drawing

function New-Icone([int]$Taille, [bool]$Arrondi) {
  $bmp = New-Object System.Drawing.Bitmap $Taille, $Taille
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.SmoothingMode = 'AntiAlias'
  $g.PixelOffsetMode = 'HighQuality'
  $g.Clear([System.Drawing.Color]::Transparent)
  $g.ScaleTransform($Taille / 64.0, $Taille / 64.0)

  # Tuile : dégradé diagonal #1C3F7A -> #22529A -> #3589CB
  $tuile = New-Object System.Drawing.Drawing2D.GraphicsPath
  if ($Arrondi) {
    $r = 28
    $tuile.AddArc(0, 0, $r, $r, 180, 90); $tuile.AddArc(64 - $r, 0, $r, $r, 270, 90)
    $tuile.AddArc(64 - $r, 64 - $r, $r, $r, 0, 90); $tuile.AddArc(0, 64 - $r, $r, $r, 90, 90)
    $tuile.CloseFigure()
  } else { $tuile.AddRectangle((New-Object System.Drawing.RectangleF 0, 0, 64, 64)) }
  $pinceau = New-Object System.Drawing.Drawing2D.LinearGradientBrush ((New-Object System.Drawing.PointF 0, 0), (New-Object System.Drawing.PointF 64, 64), [System.Drawing.Color]::Black, [System.Drawing.Color]::Black)
  $melange = New-Object System.Drawing.Drawing2D.ColorBlend 3
  $melange.Colors = @([System.Drawing.ColorTranslator]::FromHtml('#1C3F7A'), [System.Drawing.ColorTranslator]::FromHtml('#22529A'), [System.Drawing.ColorTranslator]::FromHtml('#3589CB'))
  $melange.Positions = @(0.0, 0.45, 1.0)
  $pinceau.InterpolationColors = $melange
  $g.FillPath($pinceau, $tuile)

  # « N » et point, en blanc
  $blanc = [System.Drawing.Brushes]::White
  $n = [System.Drawing.PointF[]]@(
    (New-Object System.Drawing.PointF 12, 48), (New-Object System.Drawing.PointF 12, 16),
    (New-Object System.Drawing.PointF 20.5, 16), (New-Object System.Drawing.PointF 34, 35.5),
    (New-Object System.Drawing.PointF 34, 16), (New-Object System.Drawing.PointF 42, 16),
    (New-Object System.Drawing.PointF 42, 48), (New-Object System.Drawing.PointF 33.5, 48),
    (New-Object System.Drawing.PointF 20, 28.5), (New-Object System.Drawing.PointF 20, 48))
  $g.FillPolygon($blanc, $n)
  $g.FillEllipse($blanc, 45, 40, 8, 8)
  $g.Dispose()
  return $bmp
}

function Save-Png($Bmp, [string]$Chemin) {
  $Bmp.Save($Chemin, [System.Drawing.Imaging.ImageFormat]::Png)
  $Bmp.Dispose()
}

Save-Png (New-Icone 32 $true) (Join-Path $Sortie 'favicon-32.png')
Save-Png (New-Icone 192 $true) (Join-Path $Sortie 'icone-192.png')
Save-Png (New-Icone 512 $true) (Join-Path $Sortie 'icone-512.png')
# iPhone / iPad : carré plein, l'appareil arrondit lui-même les coins
Save-Png (New-Icone 180 $false) (Join-Path $Sortie 'apple-touch-icon.png')

# favicon.ico (Windows, raccourcis, Teams) : une image PNG 32 x 32 dans un conteneur ICO
$png = [System.IO.File]::ReadAllBytes((Join-Path $Sortie 'favicon-32.png'))
$flux = New-Object System.IO.MemoryStream
$ecrivain = New-Object System.IO.BinaryWriter $flux
$ecrivain.Write([UInt16]0); $ecrivain.Write([UInt16]1); $ecrivain.Write([UInt16]1)
$ecrivain.Write([Byte]32); $ecrivain.Write([Byte]32); $ecrivain.Write([Byte]0); $ecrivain.Write([Byte]0)
$ecrivain.Write([UInt16]1); $ecrivain.Write([UInt16]32); $ecrivain.Write([UInt32]$png.Length); $ecrivain.Write([UInt32]22)
$ecrivain.Write($png)
[System.IO.File]::WriteAllBytes((Join-Path $Sortie 'favicon.ico'), $flux.ToArray())
Get-ChildItem $Sortie -Include *.png, *.ico, *.svg -Recurse | Select-Object Name, Length
