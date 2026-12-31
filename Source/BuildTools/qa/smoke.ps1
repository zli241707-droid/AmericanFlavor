$ErrorActionPreference='Stop'
$cp=(@('.')+@(Get-ChildItem 'libraries','versions' -Recurse -Filter '*.jar'|ForEach-Object {$_.FullName})) -join ';'
javac -d . -encoding UTF-8 -cp $cp Parse.java Smoke.java Dinner.java
if ($LASTEXITCODE) {exit $LASTEXITCODE}
java -Xmx2G -cp $cp qa.Smoke @args
exit $LASTEXITCODE


