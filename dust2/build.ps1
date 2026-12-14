# Compiles prefire.vjs and installs it into CS2. Restart CS2 afterwards.
param([string]$Cs2 = "D:\SteamLibrary\steamapps\common\Counter-Strike Global Offensive")
$ErrorActionPreference = "Stop"
$compiler = "$Cs2\game\bin\win64\resourcecompiler.exe"
$content  = "$Cs2\content\csgo_addons\cs_script_demo\maps\scripts"
$out      = "$Cs2\game\csgo_addons\cs_script_demo\maps\scripts\prefire.vjs_c"
foreach ($p in $compiler, $content) { if (-not (Test-Path $p)) { throw "Missing $p. Install the CS2 Workshop Tools first." } }

Copy-Item "$PSScriptRoot\prefire.vjs" $content -Force
if (Test-Path $out) { Remove-Item $out }   # so an old build can't pass for a new one
& $compiler -f -i "$content\prefire.vjs"
if (-not (Test-Path $out)) { throw "Compile failed, see the output above." }
Copy-Item $out "$Cs2\game\csgo\cfg\prefire.vjs_c" -Force
Write-Host 'Installed. Restart CS2, start an offline Dust 2 match, then in the console:'
Write-Host '  sv_cheats 1'
Write-Host '  ent_create point_script {"cs_script" "cfg/prefire.vjs"}'
