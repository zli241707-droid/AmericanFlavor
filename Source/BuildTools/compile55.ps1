param([string]$GameDirectory)
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
. ./deps55.ps1
$dest='build/pocket56'
New-Item -ItemType Directory -Path "$dest/META-INF" -Force|Out-Null
Copy-Item -LiteralPath mods.toml -Destination "$dest/META-INF/mods.toml"
[IO.File]::WriteAllText("$PSScriptRoot/$dest/pack.mcmeta",'{"pack":{"pack_format":15,"description":"American Flavor Pocket"}}')
javac -encoding UTF-8 -proc:none --release 17 -classpath "$cp" -d $dest Pocket.java Stage.java
if($LASTEXITCODE){throw 'Compilation failed'}
jar --create --file build/afpocket-5.6.0.jar -C $dest .
if($LASTEXITCODE){throw 'Archive failed'}

