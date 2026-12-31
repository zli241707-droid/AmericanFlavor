// Late game and new journeys. Party scores are world-owned. Votes belong to players.
module.exports=({F,live,pick,fn,cmd,menu,say,go,at,iff,set,inc,title,sound,dist,txt,J})=>{
const condition=(q,c)=>'execute '+q+' run '+c
const post='if score #finished af matches 1 if score #night af matches 0'
const north=c=>iff('#night',9,c),leg=(n,c)=>iff('#leg',n,c),party=c=>condition(post,c)
const opt=(id,g,...a)=>{fn('again/'+id,a);pick.push(condition('if score @s af_pick matches '+id+' '+g,cmd('again/'+id)))}
const dec=(k,n=1)=>'scoreboard players remove #'+k+' af '+n
const count=k=>({score:{name:'#'+k,objective:'af'}})
const bar=(...a)=>'title @a actionbar '+J(['',...a.map(t=>typeof t==='string'?txt(t,'yellow'):t)])
const town='tp @a 62.5 9 15.5 -90 0',station='tp @a 3.5 9 11.5 180 5'
const props=[]
function obj(key,x,z,label,...c){
 const tag='af_'+key
 props.push('summon interaction '+(x+.5)+' 9 '+(z+.5)+' {Tags:["af_prop","'+tag+'"],width:1.35f,height:1.65f,response:1b}',
 'summon text_display '+(x+.5)+' 10.95 '+(z+.5)+' {Tags:["af_prop"],alignment:"center",billboard:"center",text:'+J(J(txt(label,'yellow')))+'}')
 fn('branch/'+key,c)
 F.interact.unshift(north('execute if entity @s[tag='+tag+'] on target at @s run function af:branch/'+key))
}
const open=menu('散场以后 · 保留当前世界',[['北环末班车',600],['回忆相册',601],['另一个周四',602],['再走一遍',603]])
F['last/396'].push(say('天亮了。手机新增「散场以后」。去站台找一趟不存在的车。'),'time set 1000','gamerule doDaylightCycle true')
F.phone.push(party(open))
F['nav/27'].push(party(iff('#t','460..590',bar('手机 → 散场以后   /   右键站牌也可乘车'))))
F['click/stop'].push(party(menu('末班车只等还没走的人。',[['下到北环站',600]])))
F['click/wan'].push(party(iff('#wan',1,say('万学斌   失物招领台的字，是我写的。三盏灯全亮才能发车。','@s'))),party(iff('#wan',-1,say('万学斌   你也没走？车票在站台。','@s'))))
F['click/cook'].push(party(iff('#winter',1,say('曹子   门口那双手套留给你了。北边冷。','@s'))),party(iff('#winter',0,say('曹子   北环尽头有家砂锅店，报我名字。','@s'))))
F['click/pc'].push(party(open))
F['use/27']=[]
F.init.push(...['leg','northern','flame','flipA','flipB','flipC','duel','meter','propose','touring','winter','level','work'].map(k=>set('#'+k,0)))
F.load.unshift('scoreboard objectives add af_ok dummy')
F.init.push('scoreboard players add #cycle af 0')
F.load.push('execute if score #propose af matches 1.. run function af:withdraw')
F.join.push('scoreboard players set @s af_vote 0','scoreboard players set @s af_ok 0',iff('#propose','1..',cmd('withdraw')))
F.safe.push(north(leg('0..1',station.replace('@a','@s'))),north(leg(2,town.replace('@a','@s'))))
F['tap/410'].push(north(leg(0,station)),north(leg(2,town)))
F.backstreet.unshift(north(cmd('offtrain')))
fn('offtrain','kill @e[tag=ntrain]',set('#duel',0),set('#meter',0),leg(1,set('#leg',0)),cmd('dimstage'))
fn('branch/enter',set('#night',9),cmd('withdraw'),leg(0,station),leg(2,town),title('北环 327','这条线，七年前就停了。'))
opt(600,post,cmd('branch/enter'))
const lamps=[-2,3,8]
const setlamp=(i,b)=>'setblock '+lamps[i]+' 11 3 '+b
// Three double-pole switches: AB, BC and ABC. One pilot light starts on.
F.init.push(set('#lamp0',0),set('#lamp1',1),set('#lamp2',0))
fn('signal',lamps.flatMap((x,i)=>[iff('#lamp'+i,0,setlamp(i,'red_concrete')),iff('#lamp'+i,1,setlamp(i,'sea_lantern'))]))
for(let i=0;i<3;i++){
 const a=[]
 for(let k of [[0,1],[1,2],[0,1,2]][i]){
  let s='#lamp'+k
  a.push('scoreboard players operation #before af = '+s+' af',iff('#before',0,set(s,1)),iff('#before',1,set(s,0)))
 }
 fn('switch/'+i,a,cmd('signal'),sound('block.lever.click'))
 obj('toggle'+i,lamps[i],7,['甲＋乙','乙＋丙','全部反相'][i],leg(0,cmd('switch/'+i)))
}
const all='if score #lamp0 af matches 1 if score #lamp1 af matches 1 if score #lamp2 af matches 1'
obj('turnstile',11,12,'检票 · 北环 327',leg(0,condition(all,cmd('depart'))),leg(0,say('每台开关都把标出的灯反转一次。三盏白灯才能走。','@s')))
fn('depart',set('#leg',1),set('#journey',0),'tag @a remove seated','kill @e[tag=ntrain]',
 ...Array.from({length:8},(_,i)=>['tag @a[tag=!seated,limit=1] add passenger','tp @a[tag=passenger] 18.5 9 '+(12.5+i)+' -90 0','execute as @a[tag=passenger] at @s run function af:mountline','tag @a[tag=passenger] add seated','tag @a remove passenger']),sound('entity.minecart.riding'),title('末班车','终点站：东北理想乡'))
fn('mountline','summon minecart ~ ~ ~ {Tags:["ntrain","unusedseat"],Invulnerable:1b,Motion:[0.35d,0d,0d]}','ride @s mount @e[tag=unusedseat,limit=1,sort=nearest]','tag @e[tag=unusedseat] remove unusedseat')
fn('arrive',set('#leg',2),'kill @e[tag=ntrain]',town,sound('block.bell.use'),title('东北理想乡','先过街借火，再到寄存处取件。'))
fn('concourse',leg(0,bar('把三盏灯都变白，去右侧检票。')),leg(1,inc('#journey')),leg(1,'execute if entity @e[tag=ntrain,x=54,y=8,z=10,dx=6,dy=4,dz=12] run function af:trainok'),leg(1,iff('#journey','160..',cmd('arrive'))),leg(2,cmd('village')))
fn('trainok',set('#railPassed',1),cmd('arrive'))
live.push(north(cmd('concourse')))
obj('hearth',67,2,'老曹砂锅 · 借火',iff('#flame',0,cmd('takefire')),iff('#flame',2,say('掌柜   锅里有两份酸菜，替你朋友多留了一份。','@s')))
fn('takefire',set('#flame',1),set('#ember',350),'setblock 67 9 2 campfire[lit=true]',sound('item.firecharge.use'),say('风会吹灭火。赶到另一间木屋的柜台，路边暖灯能续火。'))
obj('parcelnorth',83,3,'寄存处 · 结冰的锁',iff('#flame',0,say('锁冻住了，去街对面借火。','@s')),iff('#flame',1,cmd('parcel/open')))
fn('parcel/open',set('#flame',2),'setblock 83 9 3 stripped_birch_log','setblock 67 9 2 campfire[lit=false]',sound('block.glass.break'),say('包裹里是两只左手手套。一张纸条写着「你玩二号手柄，我给你挡子弹。」'),iff('#pad',1,say('你认出那个字迹。是网吧里的第二个玩家。')),title('冰河对岸传来三声鼓响','向南过桥，右键音符盒。'))
obj('drum',73,25,'年兽 · 借一场雪',iff('#flame','..1',say('先解开寄存处的冰锁。','@s')),iff('#flame',2,iff('#duel',0,cmd('ring'))))
fn('village','particle snowflake 73 18 18 9 1 12 0.015 10 force',iff('#flame',0,bar('朝东看，左侧两座木屋 · 先去靠近车站的砂锅店')),
 iff('#flame',1,dec('ember')),iff('#flame',1,'execute if entity @a[x=70.5,y=9,z=12.5,distance=..2.5] run scoreboard players set #ember af 350'),
 iff('#flame',1,bar('另一间木屋 → 右键冰锁    火种 ',count('ember'))),iff('#flame',1,iff('#ember',0,cmd('extinguish'))),
 iff('#flame',2,iff('#duel',0,bar('过桥找音符盒 · 手机可随时回城'))),iff('#duel',1,cmd('roundbeat')))
fn('extinguish',set('#flame',0),'setblock 67 9 2 campfire[lit=false]',say('风吹灭了火种。回去再借一次。'))
const pads=[69,73,77], colors=['blue','yellow','red'], seq=[0,2,1,2,0,1]
const light=(i,b)=>'fill '+(pads[i]-1)+' 8 30 '+(pads[i]+1)+' 8 32 '+b
fn('dimstage',pads.map((x,i)=>light(i,'polished_deepslate')))
fn('ring',say('记下三次亮灯。听完再踩，绕开中间不想触发的砖。全队共用顺序。'),set('#duel',1),set('#meter',0),set('#faults',0),set('#hit',0),'tp @a 73.5 9 27.5 0 14',title('年兽 · 借一场雪','先看三次灯。提示复奏后依次踩亮同色地砖。'),cmd('scoreboardstage'))
fn('scoreboardstage',pads.map((x,i)=>light(i,colors[i]+'_concrete')))
const timeline=[]
for(let j=0;j<2;j++){
 const start=80+j*250
 for(let i=0;i<3;i++){
  const k=seq[3*j+i],t=start+i*24
  fn('cue/'+(3*j+i),light(k,'sea_lantern'),sound('block.note_block.bell',[0.6,1,1.5][k]),bar('记住   '+['蓝 · 低','黄 · 中','红 · 高'][k]))
  timeline.push(iff('#meter',t,cmd('cue/'+(3*j+i))),iff('#meter',t+16,cmd('scoreboardstage')))
 }
 timeline.push(iff('#meter',start+74,'title @a title '+J(txt('复奏','gold'))))
 const window=(start+75)+'..'+(start+213)
 for(let i=0;i<3;i++){
   let idx=3*j+i
   fn('stepbeat/'+idx,inc('#hit'),sound('block.note_block.pling',0.8+i*.3),light(seq[idx],'emerald_block'),idx===2?[set('#meter',305),title('再听一次','第二段比第一段更靠右。')]:null,idx===5?cmd('yearwin'):null)
 }
 timeline.push(iff('#meter',window,cmd('dance')),iff('#meter',start+214,cmd('yearloss')))
}
const steps=[]
for(let [i,x] of pads.entries()){
 const loc='x='+(x-1)+',y=9,z=30,dx=2,dy=2,dz=2'
 steps.push('execute as @a[tag=stepon'+i+'] unless entity @s['+loc+'] run tag @s remove stepon'+i,
 'execute if score #duel af matches 1 if entity @a[tag=!stepon'+i+','+loc+'] run function af:feet/'+i,'tag @a['+loc+'] add stepon'+i)
 fn('feet/'+i,'scoreboard players operation #foot af = #hit af',seq.map((v,n)=>iff('#foot',n,v===i?cmd('stepbeat/'+n):cmd('wrongfoot'))))
}
fn('wrongfoot',inc('#faults'),sound('block.note_block.bass'),iff('#faults','2..',cmd('yearloss')))
fn('dance',steps)
fn('roundbeat',inc('#meter'),timeline)
fn('yearloss',set('#duel',0),set('#meter',0),cmd('dimstage'),title('鼓声停了','回桥头右键音符盒重试。第二次踩错或超时会结束。'))
fn('yearwin',set('#duel',0),set('#meter',0),cmd('dimstage'),title('有人替你留了一盏灯','获得红围巾 · 下一轮依旧能佩戴'),iff('#northern',0,inc('#cash',180)),set('#northern',1),set('#scarf',1),cmd('wear'))
fn('wear','item replace entity @a armor.chest with leather_chestplate{display:{color:12855344,Name:\'{"text":"北环 · 红围巾","italic":false}\'},Unbreakable:1b}')
F.ring.push(...pads.map((x,i)=>'tag @a remove stepon'+i))
F.props.push(props,cmd('signal'))
// Four ending stamps survive a replay. The debt and friendship snapshot was taken at the computer.
const stamps=['转账框','重装游戏','门口的灯','他在楼下']
const stampConditions=['if score #owed af matches 1..','if score #owed af matches 0 if score #votes af matches 1..','if score #owed af matches 0 if score #votes af matches ..-1 if score #bond af matches ..3','if score #owed af matches 0 if score #votes af matches ..-1 if score #bond af matches 4..']
F['last/396'].push(...stampConditions.map((g,i)=>condition(g,set('#stamp'+i,1))))
opt(601,post,'tellraw @s '+J(['',txt('已完成的周四   '),count('cycle'),txt('   /   再走一次，画面会有变化。')]),stamps.map((t,i)=>iff('#stamp'+i,1,say('◆ '+t,'@s','gold'))),iff('#scarf',1,say('◆ 北环的红围巾','@s')))
F['last/396'].push(inc('#cycle'))
opt(602,post,menu('还有未完的事吗？',[['曹记夜班',606],['爵士返场',607],['翻看留言',3]]))
opt(606,post,'tp @s 23.5 64 38.5 0 0',say('右键曹子。晚班可以赚回还款的钱。','@s'))
opt(607,post,'tp @s 42.5 64 17.5 180 0',say('找陈晓生演出，灯灭后按顺序踩地砖。','@s'))
const postAt=(k)=>post+' if entity '+dist(k,6)
F['click/cook'].push(party(menu('末班订单 · 先烤后送，按响铃出炉',[['接单',608],['出炉',609]])))
opt(608,postAt('cook'),iff('#work',0,cmd('overtime')))
fn('overtime',set('#work',1),set('#timer',300),'setblock 28 64 40 smoker[facing=west,lit=true]',say('这桌要焦香。响两次铃之后，右键曹子出炉。'))
opt(609,postAt('cook'),iff('#work',1,iff('#timer','201..',say('等第二声铃。','@s'))),iff('#work',1,iff('#timer','1..200',cmd('pickuporder'))))
fn('pickuporder',set('#work',2),'setblock 28 64 40 smoker[facing=west]',say('六号桌等着呢。右键空碗送上。'))
F['click/table'].push(party(iff('#work',2,cmd('overtimepay'))))
fn('overtimepay',set('#work',0),inc('#cash',120),sound('entity.experience_orb.pickup'),say('夜班  +120   ·   这一桌没人迟到。'))
fn('kitchen',dec('timer'),iff('#timer',250,sound('block.note_block.bell')),iff('#timer',200,sound('block.note_block.bell',1.4)),iff('#timer','1..200',bar('第二声铃 · 右键曹子，出炉')),iff('#timer',0,cmd('burnt')))
fn('burnt',set('#work',0),'setblock 28 64 40 smoker[facing=west]',say('焦过头了。找曹子重接。'))
live.push(party(iff('#work',1,cmd('kitchen'))),party(iff('#work',2,bar('右键六号桌 · 送餐'))))
F['click/club'].push(party(menu('陈晓生   返场要不要来一首？',[['开始',610],['放下琴',611]])))
opt(610,postAt('club'),iff('#touring',0,cmd('encore')))
opt(611,postAt('club'),cmd('endshow'))
fn('encore',set('#touring',1),set('#songtick',0),set('#note',0),set('#level',0),'execute store result score #level af run time query daytime',set('#two',2),'scoreboard players operation #level af %= #two af',...['en0','en1','en2'].map(t=>'tag @a remove '+t),'execute as @a[tag=!af_quiet] at @s run function af:music/stage',title('返场 · 四拍','先听完，再踩彩砖。可以分工。'))
const locs=[[40,14],[42,16],[44,14]]
const lamps2=['blue','red','yellow'].map((color,i)=>'setblock '+(39+i*3)+' 68 9 '+color+'_stained_glass')
fn('endshow',set('#touring',0),lamps2,'execute as @a[tag=af_stage_visit] run function af:music/exit')
fn('wrongnote',cmd('endshow'),say('陈晓生  倒是首新曲子。要不要重来？'))
fn('paidshow',cmd('endshow'),inc('#cash',180),say('返场  +180   ·   陈晓生给你留了下次的麦。'))
const sets=[[1,0,2,1],[2,1,2,0]]
const play=[inc('#songtick')]
for(const [id,tune] of sets.entries()){
 for(const [i,key] of tune.entries()){
  const time=60+i*22
  fn('show/'+id+'_'+i,'setblock '+(39+key*3)+' 68 9 shroomlight',sound('block.note_block.harp',.65+key*.35),bar(['蓝','红','黄'][key]))
  play.push(iff('#level',id,iff('#songtick',time,cmd('show/'+id+'_'+i))),iff('#songtick',time+13,cmd('unlit')))
 }
}
fn('unlit',lamps2)
for(const [i,[x,z]] of locs.entries()){
 let loc='x='+(x+.5)+',y=64,z='+(z+.5)+',distance=..0.85'
 play.push('execute as @a[tag=en'+i+'] unless entity @s['+loc+'] run tag @s remove en'+i,
 'execute if score #songtick af matches 150.. if score #touring af matches 1 if entity @a[tag=!en'+i+','+loc+'] run function af:record/'+i,'tag @a['+loc+'] add en'+i)
 fn('record/'+i,'scoreboard players operation #prior af = #note af',sets.map((seq,j)=>seq.map((v,n)=>iff('#level',j,iff('#prior',n,v===i?inc('#note'):cmd('wrongnote'))))),iff('#note',4,cmd('paidshow')))
}
fn('playagain',play,iff('#songtick','150..',iff('#touring',1,bar('复奏    ',count('note'),' / 4   ·   错音可重新挑战'))),iff('#songtick',600,cmd('wrongnote')))
live.push(party(iff('#touring',1,cmd('playagain'))))
// No auto-start on disconnect, no stale confirmations from an earlier ballot.
const choice=menu('全队重开本周四？将清除当前任务和账单，保留成就、围巾和结局图章。',[['同意重开',604],['取消',605]],'@a')
opt(603,post+' if score #propose af matches 0',set('#propose',600),'execute store result score #present af if entity @a','scoreboard players set @a af_ok 0',choice)
opt(604,post+' if score #propose af matches 1..','scoreboard players set @s af_ok 1',say('已同意。所有人确认才会重开。','@s'),'execute unless entity @a[scores={af_ok=0}] run function af:nextweek')
opt(605,post+' if score #propose af matches 1..',cmd('withdraw'),say('继续留在这个周四。'))
fn('withdraw',set('#propose',0),'scoreboard players set @a af_ok 0')
live.unshift(iff('#propose','1..','execute store result score #now af if entity @a'),'execute if score #propose af matches 1.. unless score #now af = #present af run function af:withdraw',iff('#propose','1..',dec('propose')),'execute if score #propose af matches 1.. if entity @a[scores={af_leave=1..}] run function af:withdraw')
live.push('execute if score #night af matches 1.. if score #propose af matches 1.. run function af:withdraw')
F['time/1_171'].push(iff('#cycle','1..',say('陈嘉乐   这一次，你真的会来吗？','@a','gold')))
F['time/0_56'].push(iff('#stamp0',1,say('曹子把一张没写完的转账单压在碗下。')),iff('#stamp3',1,say('桌上多了一把钥匙，背面刻着「楼下」。')))
F.join.push(iff('#scarf',1,'item replace entity @s armor.chest with leather_chestplate{display:{color:12855344},Unbreakable:1b}'))
require('./wreck.cjs').events({F,live,fn,cmd,menu,say,iff,at,set,inc,sound,title,J,txt,dist,opt,bar,count,dec})
require('./memory.cjs').events({F,fn,live,cmd,opt,dist,at,iff,set,inc,say,menu,title,sound,bar})
require('./tomorrow.cjs').events({F,live,pick,fn,cmd,menu,say,at,iff,set,inc,title,sound,txt,J,dist,bar,count,dec,opt})
require('./east.cjs').events({F,live,pick,fn,cmd,menu,say,at,iff,set,inc,title,sound,txt,J,dist,bar,count,dec,opt})
require('./promises.cjs').events({F,fn,cmd,live,iff,at,inc,set,bar,sound,say,title,J,txt,opt,menu})
const preserved=new Set(['#cycle','#scarf','#stamp0','#stamp1','#stamp2','#stamp3','#stamp4'])
for(let [n,arr] of Object.entries(F))if(n.startsWith('award/'))for(let c of arr.flat(Infinity)){let m=String(c).match(/players set (#\w+)/);if(m)preserved.add(m[1])}
const reset=new Set()
for(let c of [...Object.values(F),pick,live].flat(Infinity))for(let [_,k] of String(c).matchAll(/(#[a-zA-Z0-9_]+) af\b/g))if(!preserved.has(k))reset.add(k)
fn('nextweek','execute as @a run function af:music/clear','effect clear @a','title @a clear','weather clear','scoreboard players set @a af_vote 0','scoreboard players set @a af_help 0',
 [...reset].map(k=>'scoreboard players reset '+k+' af'),['af_loss','af_table_label','af_screen','af_switch','macwin','af_echo','nightprop','runway','ntrain','af_prop'].map(k=>'kill @e[tag='+k+']'),
 ['af_stage_visit','af_at327','movingmac','pilot','passenger','seated','af_stepped0','af_stepped1','af_stepped2'].map(k=>'tag @a remove '+k),
 'setblock 66 64 18 iron_door[facing=north,half=lower,open=false]','setblock 66 65 18 iron_door[facing=north,half=upper,open=false]','setblock 67 9 2 campfire[lit=false]','setblock 83 9 3 barrel','setblock 28 64 40 smoker[facing=west]',cmd('dimstage'),cmd('unlit'),cmd('restore'),
 cmd('init'),'tp @a 22.5 65 36.5 21 19','effect give @a blindness 2 0 true',iff('#scarf',1,cmd('wear')))
}


