const fs=require('fs'),path=require('path'),crypto=require('crypto'),assert=require('assert/strict')
const base=path.resolve(process.argv[2]),repo=path.resolve(__dirname,'../GitHubR3')
const git=(...args)=>require('child_process').execFileSync('git',args,{cwd:repo,encoding:'utf8',stdio:['ignore','pipe','inherit']}).trim()
const read=f=>fs.readFileSync(path.join(base,f))
const sum=b=>crypto.createHash('sha256').update(b).digest('hex')
const waived=process.argv.includes('--skip-tests') && JSON.parse(read('BUILD_STATUS.json')).tests==='skipped by request'
const tag='v'+JSON.parse(read('BUILD_STATUS.json')).version
assert(/^v[0-9][a-zA-Z0-9.-]+$/.test(tag))
assert.equal(git('remote','get-url','--push','origin'),'https://github.com/zli241707-droid/AmericanFlavor.git')
assert.equal(git('branch','--show-current'),'main')
assert.equal(git('status','--porcelain'),'')
const files=new Map()
for(const row of read('SHA256.txt').toString().trim().split(/\r?\n/)){
 const f=row.slice(66)
 assert(/^(Client|Documentation|Server|Source|Tests|World)\/|^[A-Z_0-9]+\.(md|json)$/.test(f))
 assert(!f.includes('..')&&!f.includes('\\')&&!/session.lock|playerdata|\.env|\.git|\.jar|accounts/i.test(f))
 const b=read(f)
 assert.equal(sum(b),row.slice(0,64),f)
 files.set(f,b)
}
assert(files.has('Client/AmericanFlavor-PCL.zip'))
for(const n of ['solo','duo','official']){
 const log=files.get('Tests/'+n+'.txt')
 if(waived)assert(log.includes('未运行'))
 else assert(log.includes(n==='official'?'errors=0':'Integration path PASS'))
 files.set('Source/BuildTools/qa/'+n+'.txt',log)
}
const name='Source/BuildTools/pack.cjs'
files.set(name,Buffer.from(files.get(name).toString().replace(/\.replaceAll\('\d+','user'\)/g,'')))
files.set('README.md',Buffer.from('# American Flavor · 美国风味：回声放映室\n\n![潮汐港](World/WorldMap.png)\n\n[下载 PCL 整合包](Client/AmericanFlavor-PCL.zip) · [玩家手册](Documentation/玩家手册.md) · [测试记录](TEST_REPORT.md)\n\n'+files.get('README.md').toString().replace('# README','## 安装')))
files.set('SHA256.txt',Buffer.from([...files].map(([f,b])=>sum(b)+'  '+f).join('\n')+'\n'))
function verify(){
 const remote=git('ls-remote','origin','refs/heads/main','refs/tags/'+tag).split('\n')
 assert(remote.length===2&&remote.every(s=>s.startsWith(git('rev-parse','HEAD')+'\t')))
 console.log(remote)
}
if(git('tag','-l',tag)){
 assert.equal(git('rev-parse',tag),git('rev-parse','HEAD'))
 for(const [f,b] of files)assert.equal(sum(fs.readFileSync(path.join(repo,f))),sum(b),f+' changed; bump version')
}else{
 assert.equal(git('rev-parse','HEAD'),git('rev-parse','origin/main'))
 for(const [f,b] of files){
  const dest=path.join(repo,f)
  fs.mkdirSync(path.dirname(dest),{recursive:true})
  fs.writeFileSync(dest,b)
 }
 git('add','--',...files.keys())
 git('-c','user.name=American Flavor','-c','user.email=zli241707-droid@users.noreply.github.com','commit','-m','American Flavor '+tag)
 git('tag',tag)
}
console.log(tag,git('rev-parse','HEAD'))
if(!process.argv.includes('--prepare')){
 git('push','--atomic','origin','main','refs/tags/'+tag)
 verify()
}
