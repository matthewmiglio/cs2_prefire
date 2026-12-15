# Puts the routes in maps/ into prefire.vjs, compiles it and installs it into CS2. Restart CS2 afterwards.
param([string]$Cs2 = "D:\SteamLibrary\steamapps\common\Counter-Strike Global Offensive")
$ErrorActionPreference = "Stop"
$compiler = "$Cs2\game\bin\win64\resourcecompiler.exe"
$content  = "$Cs2\content\csgo_addons\cs_script_demo\maps\scripts"
$out      = "$Cs2\game\csgo_addons\cs_script_demo\maps\scripts\prefire.vjs_c"
foreach ($p in $compiler, $content) { if (-not (Test-Path $p)) { throw "Missing $p. Install the CS2 Workshop Tools first." } }

$maps = Get-ChildItem "$PSScriptRoot\maps\*.json" | ForEach-Object { "`"$($_.BaseName)`": " + [IO.File]::ReadAllText($_.FullName).Trim() }
$script = [IO.File]::ReadAllText("$PSScriptRoot\prefire.vjs").Replace("/*MAPS*/", $maps -join ",`n")
[IO.File]::WriteAllText("$content\prefire.vjs", $script)   # UTF-8 without BOM
if (Test-Path $out) { Remove-Item $out }   # so an old build can't pass for a new one
& $compiler -f -i "$content\prefire.vjs"
if (-not (Test-Path $out)) { throw "Compile failed, see the output above." }
Copy-Item $out "$Cs2\game\csgo\cfg\prefire.vjs_c" -Force
Copy-Item "$PSScriptRoot\prefire.cfg", "$PSScriptRoot\prefire_menu.cfg" "$Cs2\game\csgo\cfg" -Force
Write-Host "Installed for $((Get-ChildItem "$PSScriptRoot\maps\*.json").BaseName -join ', '). Restart CS2, start an offline match on one of them, then in the console: exec prefire"
