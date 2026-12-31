const fs=require('fs'),path=require('path'),crypto=require('crypto'),art=require('./art.cjs'),zip=art.zip
process.chdir(__dirname)
const root=process.argv[2]||'../../outputs/Reel56',version='5.6.0',name='American Flavor - Reel 5.6',dest=(f,b)=>{let file=path.join(root,f);fs.mkdirSync(path.dirname(file),{recursive:true});fs.writeFileSync(file,b)}
function tree(dir,base=''){
 const files={}
 for(let rel of fs.readdirSync(dir,{recursive:true}).sort()){
  let p=path.join(dir,rel)
  if(fs.statSync(p).isFile())files[base+rel.replaceAll('\\','/')]=fs.readFileSync(p)
 }
 return files
}
const dir='build/AmericanFlavor'
if(fs.existsSync(dir+'/session.lock'))throw Error('never package played saves')
const w=tree(dir,'Reel56/'),over=tree(dir,'overrides/saves/Reel56/')
const mod='afpocket-5.6.0.jar'
over['overrides/mods/'+mod]=fs.readFileSync('build/'+mod)
dest('Client/Pocket-Forge.zip',zip({['mods/'+mod]:over['overrides/mods/'+mod]}))
dest('Client/AmericanFlavor-PCL.zip',zip({'overrides/PCL/Setup.ini':Buffer.from('VersionArgumentIndie:1\r\nVersionArgumentIndieV2:True\r\n'),'mcbbs.packmeta':{name,version,addons:[{id:'game',version:'1.20.1'},{id:'forge',version:'47.4.29'}],files:[]},'manifest.json':{minecraft:{version:'1.20.1',modLoaders:[{id:'forge-47.4.29',primary:true}]},manifestType:'minecraftModpack',manifestVersion:1,name,author:'American Flavor',version,files:[],overrides:'overrides'},...over}))
dest('Client/AmericanFlavor.mrpack',zip({'modrinth.index.json':{formatVersion:1,game:'minecraft',versionId:version,name,summary:'潮汐港 • Java Edition',files:[],dependencies:{minecraft:'1.20.1',forge:'47.4.29'}},...over}))
dest('World/AmericanFlavor-World.zip',zip(w))
for(let n of ['Locations.json','WorldMap.png'])dest('World/'+n,fs.readFileSync('build/'+n))
const bat=Buffer.from('@echo off\r\ncd /d "%~dp0"\r\nif not exist Reel56\\level.dat (echo Extract ServerPack.zip into a new folder first. & pause & exit /b 1)\r\npowershell.exe -NoProfile -File "%~dp0Bootstrap.ps1"\r\nif errorlevel 1 pause\r\n')
const boot=Buffer.from(`$ErrorActionPreference = 'Stop'
Set-Location -LiteralPath $PSScriptRoot
$expected='84194a2f286ef7c14ed7ce0090dba59902951553'
if (!(Test-Path -LiteralPath server.jar)) {
  Invoke-WebRequest -UseBasicParsing -Uri "https://piston-data.mojang.com/v1/objects/$expected/server.jar" -OutFile server.jar
}
if ((Get-FileHash server.jar -Algorithm SHA1).Hash -ne $expected) {throw "Unexpected server.jar. Use an empty folder."}
if (!(Test-Path -LiteralPath eula.txt)) {Set-Content -Encoding ASCII -LiteralPath eula.txt -Value 'eula=false'}
if (!(Select-String -Path eula.txt -Pattern '^eula=true$' -Quiet)) {
 Write-Host "Read https://aka.ms/MinecraftEULA and only if you agree, set eula=true in eula.txt, then restart."
 exit 1
}
java -Xms1G -Xmx3G -jar server.jar nogui
exit $LASTEXITCODE
`.replaceAll('\n','\r\n'))
const properties=Buffer.from('level-name=Reel56\ngamemode=adventure\nforce-gamemode=true\ndifficulty=peaceful\nonline-mode=true\nspawn-protection=0\nmax-players=8\npvp=false\nview-distance=10\nsimulation-distance=8\nmotd=American Flavor Reel 5.6\nwhite-list=true\nenforce-whitelist=true\n')
dest('Server/StartServer.bat',bat)
dest('Server/ServerPack.zip',zip({...w,'StartServer.bat':bat,'Bootstrap.ps1':boot,'server.properties':properties,'Harbor.zip':w['Reel56/resources.zip']}))
dest('Client/Harbor.zip',w['Reel56/resources.zip'])
for(let file of ['build','story4','restaurant','life','night','dinner','snow','journey','loop','north','wreck','memory','tomorrow','east','promises','pocket','theatre','score56','panels','direction','cinema','review55','publish','sync','audit','touch','music','entry','art','world','save','check','story','pack'])dest('Source/BuildTools/'+file+'.cjs',fs.readFileSync(file+'.cjs'))
for(let [k,b] of Object.entries(tree('audio')))dest('Source/BuildTools/audio/'+k,b)
dest('Source/BuildTools/score56.py',fs.readFileSync('score56.py'))
dest('Source/BuildTools/theme.py',fs.readFileSync('theme.py'))
dest('Source/Quests/route.json',JSON.stringify(require('./story.cjs').quests,null,2))
dest('Source/Assets/Harbor.zip',w['Reel56/resources.zip'])
dest('Source/Assets/Items.png',art('preview').preview())
dest('Source/Structures/world.cjs',fs.readFileSync('world.cjs'))
for(const f of ['Pocket.java','Stage.java','mods.toml','compile55.ps1','deps55.ps1','compile-mac.py'])dest('Source/BuildTools/'+f,fs.readFileSync(f))
dest('Source/Mods/Stage.java',fs.readFileSync('Stage.java'))
dest('Source/Mods/Pocket.java',fs.readFileSync('Pocket.java'))
dest('Source/Mods/README.md','客户端使用 Forge 47.4.29。进入 Source/BuildTools，使用 JDK 17 或以上运行 ./compile55.ps1 -GameDirectory <本机含 Forge SRG 依赖的游戏根目录>。再依次运行 node build.cjs --package-only、node publish.cjs、node pack.cjs。服务器使用原版数据包。')
dest('Source/Scripts/af.zip',zip(tree(dir+'/datapacks/af/')))
for(let n of ['Parse.java','Smoke.java','Dinner.java','validate.py','parse.ps1','smoke.ps1','regression.ps1'])dest('Source/BuildTools/qa/'+n,fs.readFileSync('qa/'+n))
for(let n of ['official','duo','solo','checks'])dest('Tests/'+n+'.txt','5.6.0 按要求未运行。')
const files=tree(root)
const sum=b=>crypto.createHash('sha256').update(b).digest('hex')
dest('SHA256.txt',Object.entries(files).filter(([k])=>k!=='SHA256.txt').map(([k,b])=>sum(b)+'  '+k).join('\n'))
fs.writeFileSync(path.join(path.dirname(root),'AmericanFlavor-5.6.zip'),zip(tree(root,'AmericanFlavor/')))

