// The sixth place setting. Keep the vote, the bill and the ending album separate.
module.exports=({F,fn,cmd,set,inc,iff,at,say,sound,J,txt,menu,pick,title,live})=>{
 const run=(g,c)=>'execute '+g+' run '+c
 const test=(k,v)=>'if score #'+k+' af matches '+v
 const post=[test('q',27),test('finished',1),test('night',0)].join(' ')
 const near=(x,z)=>'if entity @s[x='+x+',y=64,z='+z+',distance=..5]'
 const path=(n,c)=>iff('#curtain60',n,c)
 const step=(n,c)=>iff('#rejoin60',n,c)
 const count=k=>({score:{name:'#'+k,objective:'af'}})
 const label=(v,c='aqua')=>J(J(txt(v,c)))
 const take=(id,gate,...body)=>{
  fn('final/key'+id,body)
  pick.push(run('if score @s af_pick matches '+id+' '+post+' '+gate,cmd('final/key'+id)))
 }
 const names=['转账框','重装游戏','门口的灯','这次我到了','第三声敲门','同一把伞']
 const book=names.map((_,i)=>'stamp'+i)
 const object=(tag,item,x,y,z,scale=0.52)=>'summon item_display '+x+' '+y+' '+z+' {Tags:["lastSet","'+tag+'"],billboard:"center",transformation:{translation:[0f,0f,0f],left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f],scale:['+[scale,scale,scale].map(v=>v+'f')+']},item:{id:"minecraft:'+item+'",Count:1b}}'
 const marker=(tag,text,x,y,z)=>[
  'summon interaction '+x+' '+y+' '+z+' {Tags:["af_prop","lastSet","'+tag+'","af_'+tag+'"],width:1.1f,height:1.6f,response:1b}',
  'summon text_display '+x+' '+(y+1.68)+' '+z+' {Tags:["lastSet","'+tag+'"],billboard:"center",background:-14601907,text:'+label(text)+'}']
 const reset=['kill @e[tag=lastSet]','weather clear',set('#curtain60',-1),set('#rejoin60',0),set('#witness60',0),set('#companion60',0)]
 F.init.push(...reset,'scoreboard players add #album60 af 0',...book.map(k=>'scoreboard players add #'+k+' af 0'))
 // The album survives nextweek. Derive its count so repeated endings cannot inflate it.
 fn('final/count',set('#album60',0),book.map(k=>iff('#'+k,1,inc('#album60'))))
 F['pocket/update'].unshift(...['curtain60','rejoin60','album60','witness60',...book].map(k=>
  'execute store result storage af:feed ui.'+k+' int 1 run scoreboard players get #'+k+' af'))

 // Only payments by the actual voters between the PC and dinner change the final bill.
 // The snapshot cannot be reduced by disconnecting a debtor before a teammate sits.
 const pending=test('q',27)+' '+test('finish',0)+' if score @s af_vote matches 63..64'
 F.full.unshift(run(pending,'scoreboard players operation #owed af -= @s af_debt'))
 F.hundred.unshift(run(pending,'scoreboard players remove #owed af 100'))
 for(const key of ['full','hundred'])F[key]=F[key].map(c=>c===cmd('account')?run('unless score #q af matches 27',c):c)
 F.thanks=F.thanks.map(c=>c.includes('收到了。周四')?run('unless score #q af matches 27',c):c)
 F.thanks.push(at(27,say('转账已入账。对方账号已长期未登录。','@s')))
 F.ending.push('execute as @a[scores={af_debt=1..}] run '+say('落座前还可按 M 打开钱包。六号桌收单。','@s'))
 F['nav/27'].push(iff('#finish',0,iff('#owed','1..','title @a actionbar '+J(['',txt('曹记六号桌 · 落座前可还款   M › 钱包   全队待还 ','gold'),count('owed')]))))
 // Each witness counts once, independent of grinding a repeatable job.
 const witnesses=[['wan',1],['dinner54',1],['killshell',1],['singer',1],['answer',1],['heart53',2],['pair60',3],['post54',825]]
 fn('final/verdict',set('#witness60',0),witnesses.map(([k,v])=>iff('#'+k,v,inc('#witness60'))),
  set('#curtain60',0),iff('#owed',0,iff('#votes','1..',set('#curtain60',1))),
  iff('#owed',0,iff('#votes','..-1',set('#curtain60',2))),
  path(2,iff('#bond','4..',iff('#witness60','4..',set('#curtain60',3)))),
  path(3,iff('#proof',1,iff('#pair60',3,iff('#answer',1,set('#curtain60',4))))))
 F.return.push(cmd('final/verdict'),'weather rain 90','gamerule doWeatherCycle false')
 // Never queue multiple subtitles at a cut. Keep the props and sound cues, then
 // hand each short scene to one speaker. Other memories live in the guestbook.
 for(const i of [116,155,198,238])F['last/'+i]=F['last/'+i].filter(c=>!c.includes('tellraw ')&&!c.includes('function af:talk/'))
 F['last/116'].push(iff('#bday54',2,object('lastCake','cake',19.5,65.48,41.45)),
  iff('#wan',1,say('万学斌  你签个到吧。这次我不替你签。')),
  run('unless score #wan af matches 1',say('曹子  他在签到簿上给你空了一行。')))
 F['last/155'].push(iff('#pierWon',1,object('lastCup','flower_pot',20.55,65.4,41.4)),
  iff('#pair60',3,say('曹子  那把蓝伞，他每次走都故意忘拿。')),
  run('unless score #pair60 af matches 3',say('曹子  菜凉了。我再给你热一遍。')))
 F['last/198'].push(sound('weather.rain',.8),say('七年前  陈嘉乐　到了没？'))
 F['last/238'].push(say('七年前  风味人　马上到。'))
 live.push(at(27,iff('#finish',1,iff('#t',273,say('七年前  陈嘉乐　没事，我等你。')))))
 F['last/312']=['effect give @a blindness 4 0 true',...title('美国风味','爱只在300ms后作数'),
  run('unless score #ahere af matches 1',cmd('award/here'))]
 const notes=[
  '风味人  转账备注里，第一次没写「下次」。',
  '陈嘉乐  下载还剩四小时。你别挂，我去煮面。',
  '曹子  留盏灯吧。今天换咱们等他。',
  '风味人  我到了。你不用赶，慢慢来。',
  '门外的人  别开麦了。给我开门。']
 const props=['paper','redstone','lantern','baked_potato','tripwire_hook']
 F['last/396']=[set('#finished',1),inc('#cycle'),'time set 13500','gamerule doDaylightCycle true',
  ...[0,1,2,3].map(i=>path(i===3?'3..4':i,set('#stamp'+i,1))),
  path(4,set('#stamp4',1)),
  path('3..4',run('unless score #afriend af matches 1',cmd('award/friend'))),
  cmd('final/count'),'tp @a[tag=!af_freecam] 22.5 65 37.5 18 15',
  ...props.map((item,i)=>path(i,object('lastParcel',item,21.55,65.52,42.55))),
  ...notes.map((s,i)=>path(i,say(s))),path(4,sound('block.bell.use')),
  ...marker('lastumbrella','蓝伞 · 右键',18.5,64,37.5),object('lastumbrella','blue_banner',18.5,64.93,37.5,1.1)]
 F['nav/27'].push(run(post+' '+test('t','460..690')+' '+test('rejoin60',0),'title @a actionbar '+J(txt('曹记门边 · 右键蓝伞   /   M › 夜班 › 回声放映室','gold'))))

 // A physical coda. Walk the umbrella into the rain, then bring it back to the
 // sixth place setting. The owner of the umbrella depends on the whole journey.
 const touch=(id,x,z,gate,...body)=>{
  F.interact.unshift(run('if entity @s[tag=af_'+id+'] on target at @s '+post+' '+near(x,z)+' '+gate,cmd('final/'+id)))
  fn('final/'+id,body)
 }
 const hints=['转账框还亮着。把信送到门外吧。','把耳机摘下来。有人在雨里等车。','曹子  门廊的灯灭了。能去看看吗？','先别收桌。去门外撑开他的伞。','听，第三声。去门外找他。']
 touch('lastumbrella',18.5,37.5,test('rejoin60',0),
  hints.map((s,i)=>path(i,menu(s,[['带上伞',1040],['翻看留言簿',1041]]))))
 take(1040,near(18.5,37.5)+' '+test('rejoin60',0),set('#rejoin60',1),'kill @e[tag=lastumbrella]',
  'weather rain 75',sound('item.armor.equip_leather'),marker('lastrain','檐下 · 右键撑伞',21.5,64,32.5),
  object('lastrain','lantern',21.5,64.8,32.5),say('风味人  他以前就站在这个门口。'))
 take(1041,near(18.5,37.5)+' '+test('rejoin60',0),cmd('final/book'))
 const person=(name,profession,type)=>'summon villager 21.5 64 31.7 {'+require('./cast.cjs').hand(name)+'Tags:["lastSet","lastVisitor"],CustomName:'+label(name,'gold')+',CustomNameVisible:1b,Silent:1b,NoAI:1b,Invulnerable:1b,PersistenceRequired:1b,Rotation:[0f,0f],VillagerData:{type:"minecraft:'+type+'",profession:"minecraft:'+profession+'",level:2}}'
 touch('lastrain',21.5,32.5,test('rejoin60',1),set('#rejoin60',2),'kill @e[tag=lastrain]',
  sound('block.wooden_door.open'),object('lastRainProp','blue_banner',22.35,65.25,31.85,1.15),
  path(0,person('送信的小周','fisherman','snow')),path(0,say('小周  这封信你写了七年。自己签收吧。')),
  path(1,person('陈晓生','cartographer','jungle')),path(1,say('陈晓生  他让我带了两副耳机。你俩说好别挂。')),
  path(2,person('万学斌','librarian','taiga')),path(2,say('万学斌  有道历史题。哪年开始，你也会等人了？')),
  path(3,person('唐叔','toolsmith','savanna')),path(3,say('唐叔  他坐末班车走的。这是他给你留的车票。')),
  path(4,person('陈嘉乐','cleric','snow')),path(4,say('陈嘉乐  你看，俩人打一把伞，还是会湿一边。')),
  set('#companion60',1))
 const followup=['风味人  不找人替我签了。钱我还，信我自己送。',
  '陈嘉乐  先吃。等面坨了，你又得赖网速。',
  '万学斌  记不住哪年？行，我把今天写上。',
  '风味人  下次我坐第一班。第一班不赶人。',
  '陈嘉乐  那边椅子借我挪挪。咱俩坐一边。']
 fn('final/seat',set('#rejoin60',3),set('#companion60',0),'weather clear',
  'kill @e[tag=lastRainProp]','tp @e[tag=lastVisitor] 21.5 64.5 43.5 180 0',
  sound('block.lantern.place'),object('lastBread','bread',20.5,65.47,42.6),
  followup.map((s,i)=>path(i,say(s))),path(4,set('#stamp5',1)),cmd('final/count'),
  path(4,object('lastCoat','blue_banner',22.27,65.21,43.45,.8)))
 F['click/table'].push(run(post+' '+test('rejoin60',2)+' '+near(21.5,39.5),cmd('final/seat')))
 const route=[
  'particle end_rod 21.5 64.75 32.5 .15 .38 .15 0 2 force',
  'particle end_rod 21.5 65.5 39.5 .15 .38 .15 0 2 force']
 const trail=[[21.5,64,31.7,0],[21.5,64,33.6,0],[21.5,64,35.5,-20],[22.5,65,37.2,0],[22.5,64,38.5,45]]
 const walk=Array.from({length:32},(_,i)=>{
  const j=Math.floor(i/8),u=(i%8+1)/8
  const pos=trail[j].map((v,k)=>(v+(trail[j+1][k]-v)*u).toFixed(3))
  return iff('#companion60',i+1,'tp @e[tag=lastVisitor] '+pos.join(' ')+' 0')
 })
 fn('final/walk',walk,inc('#companion60'),iff('#companion60',33,set('#companion60',0)))
 live.push(run(post+' '+test('companion60','1..'),cmd('final/walk')),
  run(test('q',27)+' '+test('finished',1)+' '+test('t',1020),'weather clear'))
 for(const [i,s] of ['门外金灯 · 右键撑伞','带客人回曹记 · 右键六号桌'].entries()){
  F['nav/27'].push(run(post,step(i+1,route[i])),run(post,step(i+1,'title @a actionbar '+J(txt(s,'gold')))))
 }
 // A small guestbook replaces the old flood of simultaneous messages.
 fn('final/book',menu('曹记留言簿 · 哪一页？',[['万学斌',1042],['曹子',1043],['陈嘉乐',1044],['我的落款',1045]]))
 const read=(id,rows)=>{
  const checks=[]
  for(const [key,value,quote] of rows){
   checks.push(run(test('memo60',0)+' '+test(key,value),cmd('final/memo'+id+'_'+checks.length)))
   fn('final/memo'+id+'_'+(checks.length-1),set('#memo60',1),say(quote,'@s'))
  }
  take(id,'',set('#memo60',0),checks)
 }
 read(1042,[['wan',1,'万学斌  卷子上有我的名字。你不用再一个人挨骂了。'],['finished',1,'万学斌  题还是那道题。下回咱俩换个座试试。']])
 read(1043,[['winter',1,'曹子  我把那几瓶精酿喝了。空瓶子给你留着。'],['killshell',1,'曹子  冷链恢复了。六份热的，没人得先吃。'],['dinner54',1,'曹子  你来的时候我正切姜。后来我切得特别慢。'],['finished',1,'曹子  欠我的那次洗碗，可不许转账。']])
 read(1044,[['stamp5',1,'陈嘉乐  雨停了。可我想再跟你走一段。'],['bday54',2,'陈嘉乐  你终于把第二个手柄接上了。'],['heart53',2,'陈嘉乐  饭收到了。明天我来还碗。'],['finished',1,'陈嘉乐  楼道的灯三十秒熄一次。那天你跺了几次脚？']])
 read(1045,[['singer',1,'风味人  学七年爵士。最舍不得剪的，是台下那句跑调的。'],['finished',1,'风味人  我拿到精修费了。原来掌声也有标价。']])
 const albumMenu=JSON.parse(menu('',[['结局图章',1046],['人物留言',1047],['蓝伞的线索',1048]]).slice('tellraw @s '.length))
 albumMenu.splice(1,1,txt('周四  '),count('cycle'),txt('    已收录  '),count('album60'),txt(' / 6   本轮信物  '),count('witness60'),txt(' / 8\n'))
 F['again/601']=['tellraw @s '+J(albumMenu)]
 take(1046,'','tellraw @s '+J(['',txt('结局图章    1 已解锁    0 尚未解锁\n'),...names.flatMap((name,i)=>[txt((i===3?'\n':'')+name+' '),count(book[i]),txt('  ')])]))
 take(1047,'',cmd('final/book'))
 take(1048,'',say('再次醒来时，去电脑恢复录音。还清欠款，亲自回信，配好三张票据，带着四件信物提前赴约。','@s'))
 F['time/0_56'].push(iff('#stamp5',1,object('lastUmbrellaMemory','blue_banner',18.5,64.9,37.5,.9)))
 F['step/1'].push('kill @e[tag=lastUmbrellaMemory]')
}
