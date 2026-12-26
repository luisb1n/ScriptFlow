param([string]$Sdk,[string]$Out)
$ErrorActionPreference='Stop'
$Sdk=(Resolve-Path $Sdk).Path
$icons=Join-Path $Sdk "scriptflow.ico"
Add-Type -AssemblyName System.Drawing
$b=[Drawing.Bitmap]::new(64,64)
$g=[Drawing.Graphics]::FromImage($b)
$g.SmoothingMode='AntiAlias'
$purple=[Drawing.SolidBrush]::new([Drawing.Color]::FromArgb(144,107,241))
$g.FillEllipse($purple,0,0,63,63)
$g.FillRectangle([Drawing.Brushes]::White,15,26,34,19)
$g.TranslateTransform(15,23);$g.RotateTransform(-14)
$g.FillRectangle([Drawing.Brushes]::White,0,-7,35,7)
$g.ResetTransform()
foreach($x in 20,30,40){$g.FillPolygon($purple,[Drawing.Point[]]@([Drawing.Point]::new($x,26),[Drawing.Point]::new(($x+4),26),[Drawing.Point]::new($x,32),[Drawing.Point]::new(($x-4),32)))}
$f=[IO.File]::Create($icons)
[Drawing.Icon]::FromHandle($b.GetHicon()).Save($f);$f.Dispose();$g.Dispose();$b.Dispose()
$lib=Join-Path $Sdk 'lib\net462'
$a=@('/nologo','/target:winexe','/optimize+','/platform:x64',"/out:$Out","/win32icon:$icons","/resource:$PSScriptRoot\..\dist\index.html,app")
foreach($name in 'Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.WinForms.dll'){$a+="/reference:$lib\$name";$a+="/resource:$lib\$name,$name"}
foreach($name in 'LICENSE.txt','NOTICE.txt'){$a+="/resource:$Sdk\$name,$name"}
$a+="/resource:$Sdk\build\native\x64\WebView2Loader.dll,WebView2Loader.dll"
& "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319\csc.exe" @a "$PSScriptRoot\ScriptFlow.cs"
if($LASTEXITCODE -ne 0){throw 'Compilación fallida'}
