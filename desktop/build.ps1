param([string]$Sdk,[string]$Out)
$ErrorActionPreference='Stop'
$Sdk=(Resolve-Path $Sdk).Path
$icons=Join-Path $Sdk "scriptflow.ico"
Add-Type -AssemblyName System.Drawing
# Store each Windows icon size in the ICO, using the same artwork as the editor.
$source=[Drawing.Image]::FromFile((Resolve-Path "$PSScriptRoot\..\scriptflow.jpg").Path)
$sizes=16,24,32,48,64,128,256
$writer=[IO.BinaryWriter]::new([IO.File]::Create($icons))
try {
 $writer.Write([UInt16]0)
 $writer.Write([UInt16]1)
 $writer.Write([UInt16]$sizes.Count)
 $offset=6+16*$sizes.Count
 foreach($size in $sizes){
  $bitmap=[Drawing.Bitmap]::new($size,$size)
  $graphics=[Drawing.Graphics]::FromImage($bitmap)
  $buffer=[IO.MemoryStream]::new()
  try {
   $graphics.InterpolationMode=[Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
   $graphics.DrawImage($source,0,0,$size,$size)
   $bitmap.Save($buffer,[Drawing.Imaging.ImageFormat]::Png)
   $writer.Write([byte]($size%256))
   $writer.Write([byte]($size%256))
   $writer.Write([UInt16]0)
   $writer.Write([UInt16]1)
   $writer.Write([UInt16]32)
   $writer.Write([UInt32]$buffer.Length)
   $writer.Write([UInt32]$offset)
   $next=$writer.BaseStream.Position
   $writer.BaseStream.Position=$offset
   $writer.Write($buffer.ToArray())
   $offset+=$buffer.Length
   $writer.BaseStream.Position=$next
  }finally{$buffer.Dispose();$graphics.Dispose();$bitmap.Dispose()}
 }
}finally{$writer.Dispose();$source.Dispose()}
$lib=Join-Path $Sdk 'lib\net462'
& node "$PSScriptRoot\bundle.mjs"
if($LASTEXITCODE -ne 0){throw 'No se pudo preparar el servidor integrado'}
$a=@('/nologo','/target:winexe','/optimize+','/platform:x64',"/out:$Out","/win32icon:$icons","/resource:$PSScriptRoot\..\dist\index.html,app")
foreach($name in 'host.mjs','node.exe','cloudflared.exe','Licencias.txt'){$a+="/resource:$PSScriptRoot\..\dist\host\$name.gz,$name.gz"}
foreach($name in 'Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll'){$a+="/reference:$lib\$name";$a+="/resource:$lib\$name,$name"}
foreach($name in 'LICENSE.txt','NOTICE.txt'){$a+="/resource:$Sdk\$name,$name"}
$a+="/resource:$Sdk\build\native\x64\WebView2Loader.dll,WebView2Loader.dll"
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" @a "$PSScriptRoot\ScriptFlow.cs" "$PSScriptRoot\ServerHost.cs"
if($LASTEXITCODE -ne 0){throw 'Compilación fallida'}
