$ErrorActionPreference='Stop'
$mc=if($GameDirectory){$GameDirectory}else{((Get-Content "$HOME\Desktop\PCL\Setup.ini"|Where-Object {$_ -match '^LaunchFolderSelect:'}) -replace '^LaunchFolderSelect:','')}
$jars=Get-ChildItem "$mc\libraries" -Filter "*.jar" -Recurse|Where-Object {$_.Name -match '^client-1\.20\.1-.*-srg.jar|47\.4\.29(-universal)?\.jar|^eventbus-6\.2|^brigadier-1\.1|^guava-31|^authlib-4|datafixerupper-6|^joml-1\.10\.5|^lwjgl(-glfw)?-3\.3\.1.jar|^gson-|^netty-|^fastutil-|^mergetool-.*api|^slf4j-api|^commons-lang3'}
$cp=($jars.FullName -join ';')

