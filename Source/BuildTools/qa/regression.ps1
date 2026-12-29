param(
 [Parameter(Mandatory=$true)][string]$World,
 [ValidateSet('parse','solo','duo','all')][string]$Mode='all'
)
$ErrorActionPreference='Stop'
$source=(Resolve-Path -LiteralPath $World).Path
if (!(Test-Path -LiteralPath (Join-Path $source 'datapacks/af/pack.mcmeta'))) {throw 'An unpacked AmericanFlavor world is required'}
Push-Location $PSScriptRoot
try {
 $hash='84194a2f286ef7c14ed7ce0090dba59902951553'
 if (!(Test-Path -LiteralPath 'server.jar')) {
  Invoke-WebRequest -Uri "https://piston-data.mojang.com/v1/objects/$hash/server.jar" -OutFile 'server.jar'
 }
 if ((Get-FileHash -LiteralPath 'server.jar' -Algorithm SHA1).Hash -ne $hash) {throw 'Unexpected Mojang 1.20.1 server.jar digest'}
 java "-DbundlerMainClass=net.minecraft.data.Main" -jar server.jar --help | Out-Null
 if ($LASTEXITCODE) {throw 'Official data generator initialization failed'}
 $runs=if($Mode -eq 'all'){@('parse','solo','duo')}else{@($Mode)}
 foreach($kind in $runs) {
  $copy="run-$kind-$([guid]::NewGuid().ToString('N').Substring(0,8))"
  New-Item -ItemType Directory -Path $copy | Out-Null
  foreach($entry in 'level.dat','region','datapacks','data'){
   $p=Join-Path $source $entry
   if(Test-Path -LiteralPath $p){Copy-Item -LiteralPath $p -Destination $copy -Recurse}
  }
  if($kind -eq 'parse'){& ./parse.ps1 $copy *> "$copy.txt"}
  else {& ./smoke.ps1 $copy $kind *> "$copy.txt"}
  $rc=$LASTEXITCODE
  Write-Output "Report $copy.txt"
  Get-Content "$copy.txt" | Select-String 'PASS|Parsed functions|RegionFile|WorldLoader|MapItem|ERROR|AssertionError'
  if($rc -or (Select-String -Path "$copy.txt" -Pattern '/ERROR\]')){throw "Validation failed for $kind"}
 }
} finally { Pop-Location }
