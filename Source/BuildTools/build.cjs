const fs=require('fs'),path=require('path'),{places:P,quests:Q}=require('./story.cjs')
process.chdir(__dirname)
const dir='build/AmericanFlavor',root=dir+'/datapacks/af/',data=root+'data/',J=JSON.stringify
if(fs.existsSync(dir+'/session.lock'))throw Error('Build to a fresh folder, never use a played save')
function write(p,t){fs.mkdirSync(path.dirname(p),{recursive:true});fs.writeFileSync(p,typeof t=='string'?t:J(t))}
let functions={},fn=(n,...a)=>functions[n]=a.flat(Infinity).filter(Boolean),cmd=n=>'function af:'+n
const txt=(text,color='aqua')=>({text,color}),say=(s,p='@a',c='aqua')=>'tellraw '+p+' '+J(txt(s,c)),sound=(id,pitch=1)=>'execute as @a at @s run playsound '+id+' master @s ~ ~ ~ 1 '+pitch,
 title=(s,t='')=>['title @a times 5 55 12','title @a subtitle '+J(txt(t,'white')),'title @a title '+J(txt(s,'gold'))],
 set=(n,v)=>'scoreboard players set '+n+' af '+v,inc=(n,v=1)=>'scoreboard players add '+n+' af '+v,
 iff=(n,v,c)=>'execute if score '+n+' af matches '+v+' run '+c,at=(i,c)=>iff('#q',i,c),go=i=>cmd('step/'+i),
 button=(s,n)=>({...txt('  [ '+s+' ] ','yellow'),clickEvent:{action:'run_command',value:'/trigger af_pick set '+n}}),
 menu=(s,a,p='@s')=>'tellraw '+p+' '+J(['',txt(s+'\n'),...a.map(([s,n])=>button(s,n))]),
 xyz=k=>{let[x,z]=P[k];return (x+.5)+' 64 '+(z+.5)},dist=(k,r)=>{let[x,z]=P[k];return '@s[x='+(x+.5)+',y=64,z='+(z+.5)+',distance=..'+r+']'},
tele=(k,p='@a')=>{let[x,z]=P[k];return 'tp '+p+' '+(k=="seat"?-1.5:x+.5)+' 64 '+(z+(k=='seat'?0.5:k=='customs'?-2.5:k=='pc'?3.5:2.5))+' '+(k==='seat'?-45:k==='customs'?0:180)+' 0'}
write(root+'pack.mcmeta',{pack:{pack_format:15,description:'American Flavor • 港湾 327'}})
write(data+'af/predicates/sneaking.json',{condition:'minecraft:entity_properties',entity:'this',predicate:{flags:{is_sneaking:true}}})
for(let n of ['tick','load'])write(data+'minecraft/tags/functions/'+n+'.json',{values:['af:'+n]})
const cast=require('./cast.cjs')
const keys=Object.keys(P), spawn=['kill @e[tag=af_prop]']
for(let [k,[x,z,name,skin]] of Object.entries(P)){
 let pos=xyz(k),npc=['librarian','cartographer','leatherworker','cleric','fisherman','toolsmith'].includes(skin)
 spawn.push('summon interaction '+pos+' {Tags:["af_prop","af_'+k+'"],width:1.5f,height:2.0f,response:1b}')
 if(k!=='seat')spawn.push('summon text_display '+pos.replace(' 64 ',' 66.15 ')+` {Tags:["af_prop"],billboard:"center",alignment:"center",background:1610612736,text:'${J(txt("◇ "+name,"yellow"))}'}`)
 // The seat is a cinematic anchor. No hovering label or feather over the title.
 if(npc)spawn.push('summon villager '+pos+' {'+cast.hand(k==='wan'?'万学斌':k==='club'?'陈晓生':'')+'Tags:["af_prop","af_host"],Rotation:['+(k==='customs'?180:k==='fare'?90:0)+'f,0f],NoAI:1b,Silent:1b,Invulnerable:1b,PersistenceRequired:1b,VillagerData:{type:"minecraft:'+(['plains','taiga','snow','savanna','desert','jungle'][keys.indexOf(k)%6])+'",profession:"minecraft:'+skin+'",level:3}}')
 else if(k!=='seat')spawn.push('summon item_display '+pos.replace(' 64 ',' 65.25 ')+' {Tags:["af_prop"],billboard:"center",item_display:"fixed",item:{id:"minecraft:'+skin+'",Count:1b,tag:{CustomModelData:327}}}')

 fn('click/'+k,'scoreboard players operation #old af = #q af',Q.map(([key],i)=>key==k?iff('#old',i,cmd('use/'+i)):null),'execute unless score #old af matches '+Q.findIndex(q=>q[0]==k)+' run particle minecraft:happy_villager ~ ~1 ~ 0.3 0.3 0.3 0 3')
}
fn('props',spawn.filter(l=>!l.includes('21.5 65.25 39.5')&&!l.includes('21.5 66.15 39.5')))
fn('load','scoreboard objectives add af dummy','scoreboard objectives add af_pick trigger','scoreboard objectives add af_tel minecraft.used:minecraft.carrot_on_a_stick','scoreboard objectives add af_vote dummy','scoreboard objectives add af_help dummy','scoreboard objectives add af_death deathCount','scoreboard objectives add af_leave minecraft.custom:minecraft.leave_game','forceload add -16 -16 127 47','execute unless score #q af matches 0.. run function af:init')
fn('init','gamerule doMobSpawning false','gamerule doDaylightCycle false','gamerule doWeatherCycle false','gamerule keepInventory true','gamerule doFireTick false','gamerule sendCommandFeedback false','gamerule spawnRadius 0','time set 9000','setworldspawn 0 64 0','difficulty peaceful',set('#t',0),set('#q',0),set('#trust',0),set('#ready',0),set('#spawn',0),'team add af_party','team modify af_party collisionRule never')
const phone=`item replace entity @s hotbar.0 with carrot_on_a_stick{Unbreakable:1b,CustomModelData:327,display:{Name:'{"text":"潮汐 • 手机  |  右键","color":"aqua","italic":false}'}}`
fn('join','tag @s add af_here','team join af_party @s','gamemode adventure @s',phone,'item replace entity @s hotbar.8 with filled_map{map:327}',say('按 9 手持港城导览，副手留空可放大地图。','@s'),'scoreboard players add @s af_vote 0','scoreboard players add @s af_help 0','scoreboard players set @s af_leave 0','scoreboard players set @s af_death 0',cmd('safe'),at(0,'effect give @s blindness 5 0 true'),say('右键浮标互动  ·  按 T 点击选项  ·  1 号位手机对空气右键','@s'),cmd('hint'))
const tick=['execute unless entity @a run scoreboard players set #empty af 1','execute if entity @a run function af:live']
fn('tick',tick)
let live=[inc('#t'),inc('#spawn'),iff('#spawn',15,cmd('props')),iff('#spawn',85,'execute unless entity @e[tag=af_customs] run function af:props'),'execute as @a[tag=!af_here] run function af:join','execute as @a[scores={af_death=1..}] run function af:join','execute as @a[scores={af_leave=1..}] run function af:join','execute as @a at @s if entity @s[y=-64,dy=116] run function af:safe','scoreboard players enable @a af_pick','execute as @a[scores={af_tel=1..}] at @s run function af:phone','execute as @a[scores={af_pick=1..}] at @s run function af:pick','scoreboard players set @a af_tel 0','scoreboard players set @a af_pick 0',inc('#hud'),iff('#hud','10..',cmd('hud'))]
let hud=[set('#hud',0),'execute as @a unless data entity @s Inventory[{Slot:0b,tag:{CustomModelData:327}}] run '+phone,'kill @e[type=item,nbt={Item:{tag:{CustomModelData:327}}}]']
let safe=[],hint=[],pick=['scoreboard players operation #old af = #q af'],tel=['scoreboard players operation #old af = #q af',sound('block.note_block.bit',1.6)]
for(let [i,[k,label,help,event,reward]] of Q.entries()){
 fn('step/'+i,set('#q',i),set('#t',0),set('#code',0),sound('entity.experience_orb.pickup'),say('◆ '+label+(reward?'   ＋ '+reward:''),'@a','gold'),reward?set('#item'+i,1):null)
 fn('use/'+i,cmd('hint'))
 safe.push(at(i,tele(i>=7&&i<=15||i>=25?'pc':i>=16&&i<=17?'club':i>=21&&i<=22?'school':i>=6?'stop':i>=2?'bus':k,'@s')))
 hint.push(at(i,say('◇ '+label+'\n'+help,'@s')))
 let [x,z]=P[k],ranges=[3,6,12,24,48,96,192],nav='execute as @a at @s '
 hud.push(at(i,cmd('nav/'+i)))
 fn('nav/'+i,'scoreboard players set @a af 256',ranges.reverse().map(r=>nav+'if entity '+dist(k,r)+' run scoreboard players set @s af '+r),
 'execute as @a run title @s actionbar '+J(['',txt(label+'  ','gold'),txt('◇ ≤'),{score:{name:'@s',objective:'af'}},txt('m · 手机求助','gray')]),
 'execute positioned '+(x+.5)+' 64 '+(z+.5)+' run particle minecraft:end_rod ~ ~2.7 ~ 0.15 0.22 0.15 0.01 3 force @a[distance=4.5..]',
 )
}
fn('safe',safe)
fn('hint',hint)
fn('hud',hud)
const choice=(i,n,...a)=>{fn('option/'+n,a);pick.push('execute if score #old af matches '+i+' if score @s af_pick matches '+n+' if entity '+dist(Q[i][0],6)+' run function af:option/'+n)}
const use=(i,...a)=>fn('use/'+i,a)
const when=(i,t,...a)=>{fn('time/'+i+'_'+t,a);live.push(at(i,iff('#t',t,cmd('time/'+i+'_'+t))))}

when(0,1,sound('entity.minecart.riding',0.5),title('','女士们，先生们，我们即将抵达美利坚合众国。'))
when(0,56,title('15:27','当地时间下午三点二十七分。地面温度十七摄氏度。'))
when(0,122,title('327 ms','当前国服英雄联盟延迟三百二十七毫秒。'))
when(0,182,title('','对此我们深表遗憾。'),sound('block.note_block.bit'),set('#ready',1),say('陈嘉乐发来三条消息。按 1，对空气右键。'))
fn('first',say('陈嘉乐  15:27  ▸ 到了没？\n上号。\n五缺一。'),title('欢迎来到美利坚','天津 → 俄州   /   请携带好自己的时差'),go(1))
tel.push(iff('#old',0,iff('#ready',1,cmd('first'))),iff('#old',0,iff('#ready',0,say('飞行模式  ·  请等候降落提示音','@s'))),iff('#old',15,cmd('letter')),cmd('hint'),
menu('潮汐  /  通讯录    陈嘉乐 · 江西',['定位','脱困','消息','关系','地图','信件'].map((s,i)=>[s,i+1])))
fn('phone',tel)
pick.push(['hint','safe','messages','friends','map','read'].map((s,i)=>'execute if score @s af_pick matches '+(i+1)+' run function af:'+s))
fn('friends','tellraw @s '+J(['',txt('陈嘉乐 · 共同记忆  '),{score:{name:'#trust',objective:'af'}},txt('   我的协助  '),{score:{name:'@s',objective:'af_help'}}]))
fn('read',iff('#q','..14',say('尚未收件','@s')),iff('#q','15..',say('天津职业学院 · 西岸校区\n旧生档案复核通知\n你的账号在离校后仍有签到记录。请带原件找刘长根。','@s')))
fn('messages',iff('#q','1..',say('陈嘉乐  ▸ 到了没？上号，五缺一。','@s')),iff('#q','16..',say('陈嘉乐  ▸ 你怎么还没来？我已经等你七年了。','@s')),iff('#q',27,cmd('reply')))
fn('map',say('             北 ↑  潮汐港\n机场   ┃网吧   爵士吧    公寓    天津职业学院\n  ① ═══════ 07 路 ═══ ② ══\n海湾   ┃         研究所    蚝码头\n黄色菱形为交互点，绿色粒子指向目标。','@s'),iff('#q','6..',menu('已开通 · 环港快线',[['机场',7],['公寓站',8],['爵士吧',9]])))
for(let [i,k] of ['bus','stop','club'].entries())pick.push('execute if score @s af_pick matches '+(7+i)+' if score #q af matches 6.. unless score #q af matches 24 run '+tele(k,'@s'))
use(1,menu('梅  /  来俄克拉荷马州做什么？',['留学','学爵士','买生蚝','打国服 LOL','成为东北人','我和陈嘉乐是好朋友'].map((s,i)=>[s,10+i])))
;['学生签。Okie 是你给自己起的英文名？','七年制？隔壁陈晓生还没毕业。','一人限带两打。算上你自己。','建议原机返回。下一位。','铁岭转机口左拐，过白令海峡。','关系证明收好。以后很难补办。'].forEach((s,i)=>choice(1,10+i,say('梅  /  '+s),set('#visa',i),i==5?inc('#trust'):null,go(2)))
use(2,sound('block.chest.open'),say('陈嘉乐  天津职业学院录取了！报到费差的三百，我先借你。'),go(3))
use(3,say('唐叔  /  Okie，收好学生票。坐 07 路去潮汐街，住 325 室。'),go(4))
use(4,go(5),['title @a times 4 24 8','title @a subtitle '+J(txt('下一站  /  潮汐街','white')),'title @a title '+J(txt('07   环港线','gold'))],sound('entity.minecart.riding'), 'tp @a 20.5 64 26.5 145 0')
live.push(at(5,'execute as @a at @s run tp @s ~0.125 64 26.5 165 0'))
;['Okie  俄州不靠海，曹子的生蚝怎么来的？','唐叔  /  驳船进内河港，再换卡车。它们都比你准时。','陈晓生  Okie，夜校今晚排练。别又跑错州。','临港快讯  /  凭学生证去便利亭，试试 66 号洋葱堡。','唐叔  /  那间网吧关门前，嘉乐托我给你留了把钥匙。'].forEach((s,i)=>when(5,40+i*65,say(s)))
when(5,368,tele('stop'),go(6),'time set 12500')
const door=open=>open?[cmd('entry/clear')]:['lower','upper'].map((half,i)=>'setblock 66 '+(64+i)+' 18 iron_door[half='+half+',facing=north,open=false]')
use(6,door(true),sound('block.iron_door.open'),go(7))
const desk=[menu('macOS   /   15:27     ▰▰▰\nMacintosh HD   废纸篓     一张没发出的照片',[['国服登录',21]]),menu('连接失败  /  327 ms',[['重新连接',22]]),menu('连接失败  /  999 ms',[['天津职业学院校园专线',23]])]
use(7,go(8),desk[0])
desk.forEach((m,i)=>use(8+i,m))
choice(8,21,title('327 ms','连接失败'),go(9),desk[1])
choice(9,22,title('999 ms','正在尝试旧校园网'),go(10),desk[2])
// Use the generated street lights and the actual porch fixture. On an older map,
 // only switch blocks that really are lamps, never create one in empty air.
const circuits=['62 68 10','66 68 13','70 68 16','66 67 19']
const lights=[...require('./world.cjs').roadLamps.map(x=>x+' 68 23'),...circuits]
const lightAt=(p,on)=>'execute if block '+p+' '+(on?'black_concrete':'sea_lantern')+' run setblock '+p+' '+(on?'sea_lantern':'black_concrete')
const indicator=on=>'setblock 72 65 11 '+(on?'ochre_froglight':'redstone_lamp')
choice(10,23,go(11),'tp @a 66.5 64 13.5 180 0',title('9999 ms','天津职业学院旧账号异常，已切断专线。'),sound('entity.lightning_bolt.thunder'),door(false),'time set 18000','effect give @a darkness 4 0 true')
lights.forEach((p,i)=>when(11,i*4+1,lightAt(p,false)))
when(11,1,indicator(false))
use(11,lights.map(p=>lightAt(p,false)),indicator(false),go(12),say('手电照出一条铅笔线，从插座一直爬到了冰箱。'))
live.push(at('12..13','effect give @a night_vision 12 0 true'))
use(12,say('风味人  七年前，嘉乐给空椅子也泡了面。'),inc('#trust'),go(13))
const breaker=caption=>menu(caption,[['玄关',30],['厨房',31],['书桌',32]])
const panel=breaker('三路保险  /  先烧水，再开电脑，最后留门灯')
use(13,panel)
for(let [i,n] of [31,32,30].entries())choice(13,n,'scoreboard players operation #prev af = #code af','execute unless score #prev af matches '+i+' run function af:trip',iff('#prev',i,cmd('wire/'+i)))
fn('trip',set('#code',0),circuits.slice(0,2).map(p=>lightAt(p,false)),sound('block.fire.extinguish'),breaker('跳闸 · 全部复位。先想想烧水要去哪里。'))
for(let i of [0,1])fn('wire/'+i,inc('#code'),lightAt(circuits[i],true),sound('block.lever.click'),breaker(['厨房已通电 · 电脑还没开。','电脑风扇转起来了 · 给晚归的人留盏灯。'][i]))
fn('wire/2',lights.map(p=>lightAt(p,true)),indicator(true),'effect clear @a night_vision',sound('entity.zombie.attack_wooden_door'),go(14),say('笃。笃笃。是嘉乐以前敲宿舍门的暗号。'))
use(14,door(true),sound('block.iron_door.open'),go(15),['nautilus_shell','name_tag','paper'].map((id,i)=>'summon item_display '+(66.1+.4*i)+' 64.25 18.7 {Tags:["af_mail"],billboard:"center",item_display:"fixed",item:{id:"minecraft:'+id+'",Count:1b,tag:{CustomModelData:327}}}'),say('门外没人。一只生蚝压着爵士吧的名片，下面是泡皱的录取通知书。'),sound('block.note_block.bit'))
fn('letter',go(16),say('陈嘉乐  ▸ 你怎么还没来？\n陈嘉乐  ▸ 我已经等你七年了。'),'effect give @a blindness 4 0 true')
when(16,65,title('AMERICAN FLAVOR','爱只在 300ms 后作数'),'kill @e[tag=af_mail]')

use(16,say('陈晓生  /  我练七年爵士就为泡妞。她去年结婚，我吹的进行曲。\n她问我以后还吹吗？我想了半天，说周四还得排练。\n你朋友也有个周四。来，替他接下半句。'),go(17),cmd('play'))
// Replay the shared demonstration without erasing another musician's hits.
// Ignore a second request while the first demonstration is still running.
use(17,'execute if score #night af matches 0 unless score #jamFrame af matches 1.. run function af:jam/replay')
choice(17,1173,cmd('use/17'))
fn('jam/replay',set('#keptCode',0),set('#keptNotes',0),
 'scoreboard players operation #keptCode af = #code af',
 'scoreboard players operation #keptNotes af = #note60 af',
 cmd('play'),
 'scoreboard players operation #code af = #keptCode af',
 'scoreboard players operation #note60 af = #keptNotes af')
// One cue per server beat. 0 hides the card, 1 is the count-in, 2..6 are notes.
const jamSignal=(frame,notes=[])=>[set('#jamFrame',frame),set('#jamMask',notes.reduce((m,n)=>m|(1<<(n-1)),0)),set('#sync55',5)]
const lampX=[0,39,42,45]
fn('play',set('#t',0),set('#code',0),jamSignal(1),lampX.slice(1).map(x=>'setblock '+x+' 68 9 black_concrete'),
 say('陈晓生  /  Okie，看右边的灯。等灯停了，再照着接。'))
let jam=menu('照亮灯顺序接拍 · 重听保留已接的拍子',[['蓝',41],['红',42],['金',43]])
;[2,1,3].forEach((n,i)=>{
when(17,10+i*24,jamSignal(i+2,[n]),'setblock '+lampX[n]+' 68 9 '+['','blue','red','yellow'][n]+'_stained_glass',sound('block.note_block.hat',1))
when(17,28+i*24,jamSignal(i+2),'setblock '+lampX[n]+' 68 9 black_concrete')
choice(17,40+n,'scoreboard players operation #prev af = #code af',
 'execute if score #t af matches 80.. unless score #prev af matches '+i+' run function af:jam/missed',
 iff('#prev',i,iff('#t','80..',cmd('beat/'+i))))
fn('beat/'+i,'scoreboard players add @s af_help 1',inc('#code'),sound('block.note_block.snare'),i==2?[say('陈晓生  /  那年他天天在这儿等跨洋电话。拿我的夜班工牌去对街，记得说「冷链不解冻」。'),go(18)]:jam)
})
fn('jam/missed',sound('block.note_block.bass'),menu('错了一拍 · 前面算数，接着来',[['蓝',41],['红',42],['金',43]],'@a'))
when(17,80,jamSignal(0),[39,42,45].map(x=>'setblock '+x+' 68 9 shroomlight'),jam.replace('@s','@a'))
use(18,menu('夏  /  美国风味人研究所。深夜送货？口令。',[['趁热吃',45],['冷链不解冻',46],['我有学生证',47]]))
for(let n of [45,47])choice(18,n,say('夏  /  你工牌拿反了。读读背面。','@s'))
choice(18,46,say('夏  /  曹记借冷链送过一盒录音带。\n运单上写着你的学号。去码头找小周。'),go(19))
use(19,say('小周  /  你朋友最爱吃生蚝？他从没动过。每年续一次寄存费。\n账单 07   付款人 陈嘉乐   收件人 陈嘉乐   备注「别让他知道我退学了」。'),go(20),cmd('use/20'))
use(20,menu('小周  录音带跟活蚝走的。哪只还活着？',[['敲了没动静',51],['一碰就合拢',52],['已经裹了面包糠',53]]))
for(let n of [51,53])choice(20,n,say('小周  /  这是午餐。午餐没法作证。','@s'))
choice(20,52,sound('block.conduit.activate'),say('壳里传来键盘声。「我在天津办退学那天，没敢跟他们说。就说美国网不好。」'),go(21))
use(21,say('刘长根  /  你是第七个今天来报到的同一个人。\n七年前，实验允许一个人把一句话反复送到未来，直到有人回信。你拿的录取通知，是他的退学申请背面。'),go(22),cmd('use/22'))
use(22,menu('最后一道题  /  谁申请了重连？',[['我',55],['陈嘉乐',56],['招生办',57]]))
for(let n of [55,57])choice(22,n,say('刘长根  /  报修人也是那六笔汇款的收件人。','@s'))
choice(22,56,say('刘长根  /  嘉乐还寄了封信。信退到了东岸地铁站，坐零号线去取。'),go(23))
use(23,go(24),set('#life',3),set('#round',0),title('跨洋延迟','躲开五次红线，再修好四段线路'), 'tp @a 66.5 64 26.5 180 25',sound('block.beacon.activate'),'clone 60 63 24 72 63 29 60 40 24 replace')
const resetRoad='clone 60 40 24 72 40 29 60 63 24 replace'
fn('fail',resetRoad,go(23),title('连接中断','右键站牌再试，记忆已保留'))
fn('win',resetRoad,go(25),title('信号已接通','路灯下有第五把椅子。'),say('陈嘉乐  /  那天我们只有四把椅子。第五个没来的人是我。\n你到了美国，我才敢按下发送。'),inc('#trust'))
fn('hit',sound('entity.lightning_bolt.impact'),'scoreboard players remove #life af 1',say('信号受损！观察脚下，离开红色范围。','@a','red'))
for(let [r,l] of [true,false,false,true,false].entries()){
 let a=l?60:66,b=l?66:72
 fn('warn/'+r,'fill '+a+' 63 24 '+b+' 63 29 red_concrete',title(l?'→  向东':'←  向西',r<3?'延迟 2 秒':'二阶段 · 延迟 1 秒'),sound('block.beacon.power_select'))
 fn('strike/'+r,'particle minecraft:electric_spark '+((a+b)/2+.5)+' 64.4 27 2 0.2 2 0.25 140 force','execute if entity @a[x='+a+',y=62,z=24,dx=6,dy=6,dz=5] run function af:hit',resetRoad,inc('#round'),set('#t',0),iff('#life','..0',cmd('fail')))
 live.push(at(24,iff('#round',r,iff('#t',r<3?45:28,cmd('warn/'+r)))),at(24,iff('#round',r,iff('#t',r<3?85:48,cmd('strike/'+r)))))
}
live.push(at(24,'execute as @a unless entity @s[x=60,y=63,z=24,dx=12,dy=4,dz=5] run tp @s 66.5 64 26.5 180 25'))
use(25,menu('缓存只能留一张。你要记得什么？',[['赢下来的那一局',61],['输完后一起吃的泡面',62]]))
for(let n of [61,62])choice(25,n,set('#memory',n),n==62?inc('#trust'):null,say(n==61?'截图里你俩并肩站着。时间一栏空了。':'你忘了谁赢的。还记得他不吃葱。'),go(26),'scoreboard players set @a af_vote 0')
use(26,set('#voting',1),menu('陈嘉乐  /  现在有空吗？  全队过半通过，平票可改。',[['开一局',63],['先听你说',64]],'@a'))
for(let n of [63,64])choice(26,n,iff('#voting',1,'scoreboard players set @s af_vote '+n),say('已记录。大家到电脑前表决，可以改票。'))
fn('tally',set('#votes',0),'execute as @a[scores={af_vote=63}] run scoreboard players add #votes af 1','execute as @a[scores={af_vote=64}] run scoreboard players remove #votes af 1','execute unless entity @a[scores={af_vote=0}] unless score #votes af matches 0 run function af:ending')
live.push(at(26,iff('#voting',1,cmd('tally'))))
fn('ending',go(27),title('连接成功','当前延迟：30ms。'),sound('block.beacon.activate'),cmd('reply'),'time set 23200')
fn('reply',iff('#votes','1..',say('我  /  开一局？\n陈嘉乐  /  我早卸了。等我下回来。\n下载还剩四小时。这回你没挂电话。')),iff('#votes','..-1',say('我  /  不急，先说说那天吧。\n耳机那头传来撕开调料包的声音。\n陈嘉乐  /  那你等会儿，我从头讲。')),iff('#trust','3..',say('我  /  葱包别放。\n他在那头笑了好一会儿。')),say('七年前的消息终于有了已读标记。\n到了没？上号，五缺一。\n我  /  到了。你呢？'))


// The hollow below the old ferry pier
function annex(set,fill,sign){
 for(let x=60;x<=71;x++)for(let z=51;z<=60;z++){
  set(x,54,z,(x+2*z)%5?'prismarine':'dark_prismarine')
  if((x===60||x===71)&&z%3===0){fill(x,55,z,x,58,z,'prismarine_bricks');set(x,59,z,'sea_lantern')}
 }
 for(let x of [63,68]){
  fill(x,55,55,x,59,55,'cut_copper')
  set(x,57,55,'sea_lantern')
 }
 fill(63,60,55,68,60,55,'dark_prismarine')
 for(let z=51;z<=58;z++)set(65,54,z,z%2?'sea_lantern':'oxidized_copper')
 set(65,55,58,'gold_block')
 for(let x of [27,31])set(x,63,15,'light_blue_glazed_terracotta')
 sign(29,64,15,0,['双机结账','踩亮两侧蓝砖','断电后剩余 6 秒','单人可依次踩'])
}

functions.props.push('summon interaction 65.5 56 58.5 {Tags:["af_prop","af_pearl"],width:1.8f,height:1.8f,response:1b}',
 'summon item_display 65.5 56.75 58.5 {Tags:["af_prop"],billboard:"center",item_display:"fixed",item:{id:"minecraft:nautilus_shell",Count:1b,tag:{CustomModelData:327}}}')
fn('dive',say('小周  /  丢的会员卡？从栈桥末端下潜，沿海底灯穿过铜拱门，右键发光台上的蚝。氧气不够就用手机脱困。','@s'),set('#dive',1),'effect give @a night_vision 45 0 true','effect give @a water_breathing 25 0 true')
fn('pearl',set('#dive',2),sound('block.conduit.activate'),say('金台上有张会员卡。背面刻着「五缺一网吧，双机结账」。到爵士吧西边的旧网吧，六秒内踩亮两块蓝砖。'),'tp @s 65.5 64 47.5 180 0')
fn('cache',set('#dive',3),inc('#trust'),sound('block.amethyst_block.chime'),say('旧网吧的语音缓存  /  「嘉乐，你每次都说五缺一，可群里一共就咱俩啊。」\n「我说想你了，你肯来吗？」\n录音到这里断了。'),title('两人包夜','那晚的收银条只收了一台机的钱。'))
fn('pads',...[27,31].map(x=>[
'execute if score #pad'+x+' af matches 1.. run scoreboard players remove #pad'+x+' af 1',
'execute if entity @a[x='+x+',y=64,z=15,dx=0,dy=1,dz=0] run scoreboard players set #pad'+x+' af 120',
iff('#pad'+x,'1..','particle minecraft:happy_villager '+(x+.5)+' 64.4 15.5 0.2 0.1 0.2 0 2')]),
iff('#pad27','1..',iff('#pad31','1..',cmd('cache'))))
live.push(iff('#dive',2,cmd('pads')),iff('#dive',1,'particle minecraft:bubble 65.5 57 58.5 0.5 0.5 0.5 0.1 8'))
functions['click/pier'].push(iff('#old','20..',menu('小周  /  另外还有一桩小事。',[['找回会员卡',71]])))
pick.push('execute if score @s af_pick matches 71 if score #q af matches 20.. if entity '+dist('pier',6)+' unless score #dive af matches 2.. run function af:dive')
functions.messages.push(iff('#dive',1,say('支线  /  从栈桥尽头潜入海底，沿灯带穿过拱门，取回会员卡。','@s')),iff('#dive',2,say('支线  /  旧网吧两块蓝砖，六秒内同时点亮。','@s')),iff('#dive',3,say('旧语音  /  我说想你了，你肯来吗？','@s')))
functions.reply.push(iff('#dive',3,say('我  /  嘉乐，刚才那个问题，我肯。')))
functions['use/19'].push(menu('看过桥头的寻物启事吗？',[['潜水寻找会员卡',71]]))
functions['use/0']=[iff('#ready',1,cmd('first'))]
functions['use/15']=[say('按 1，对空气右键查看嘉乐的消息。','@s')]
functions['step/17'].push('kill @e[tag=af_mail]')
functions['step/24'].push('bossbar remove af:signal','bossbar add af:signal {"text":"跨洋延迟  /  剩余信号"}','bossbar set af:signal max 3','bossbar set af:signal color blue','bossbar set af:signal style notched_6')
live.push(at(24,'bossbar set af:signal players @a'),at(24,'execute store result bossbar af:signal value run scoreboard players get #life af'))
for(let k of ['fail','win'])functions[k].push('bossbar remove af:signal')
for(let [i,label] of ['▣ 国服登录','327 ms  ▸ 重新连接','999 ms  ▸ 校园专线','9999 ms  × 已拒绝'].entries()){
 let id=8+i
 functions['step/'+id].push('kill @e[tag=af_screen]',`summon text_display 66.5 65.1 10.78 {Tags:["af_screen"],transformation:{scale:[0.38f,0.38f,0.38f],translation:[0f,0f,0f],left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f]},alignment:"center",billboard:"fixed",background:-14601907,text:'${J(txt("macOS     15:27\\n"+label,i===3?'red':'aqua'))}'}`)
 if(i<3)functions['use/'+id].push('execute if predicate af:sneaking run function af:option/'+(21+i))
}
functions['step/12'].push('kill @e[tag=af_screen]')
functions['step/8'].push(say('按 T 点击选项，或潜行右键电脑确认当前操作。'))
functions['step/27'].push(`summon text_display 66.5 65.5 10.01 {Tags:["af_screen"],alignment:"center",background:-14601907,text:'${J(txt("连接成功。\\n当前延迟：30ms。"))}'}`)

// Floating broken packet above the waterfront, two drifting halves
const half=(side,y,block)=>'summon block_display 66.5 '+y+' 23.5 {Tags:["af_loss","af_'+side+'"],block_state:{Name:"minecraft:'+block+'"},transformation:{translation:[-1.0f,0f,-1.0f],scale:[2.0f,0.8f,2.0f],left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f]}}'
functions['step/24'].push(half('low',66,'crying_obsidian'),half('high',67.4,'crying_obsidian'),half('core',66.8,'ochre_froglight'))
for(let i=0;i<5;i++){
 let x=[69,63,63,69,63][i]
 functions['warn/'+i].push('tp @e[tag=af_high] '+x+'.5 67.4 23.5','tp @e[tag=af_low] '+(132-x)+'.5 66 23.5','particle minecraft:reverse_portal 66.5 67 23.5 1 1 1 0.08 80 force')
 functions['strike/'+i].unshift('tp @e[tag=af_high] 66.5 67.4 23.5','tp @e[tag=af_low] 66.5 66 23.5')
}
for(let name of ['fail','win'])functions[name].push('kill @e[tag=af_loss]')
functions['step/25'].push('particle minecraft:portal 66.5 67 23.5 1 1 1 1 250 force')

functions.join.push('spawnpoint @s 0 64 0')
functions['use/27']=[cmd('reply')]

// Arrival has one hint. The map shortcut is already on the HUD.
fn('interact','execute if entity @s[tag=af_pearl] if score #dive af matches 1 on target at @s run function af:pearl',keys.map(k=>'execute if entity @s[tag=af_'+k+'] on target at @s run function af:click/'+k),'data remove entity @s interaction')
live.push('execute as @e[type=interaction,tag=af_prop] if data entity @s interaction run function af:interact')
require('./touch.cjs')({functions,live,fn,iff,at,cmd,set,say,J,txt})
require('./music.cjs')({button,functions,live,pick,fn,cmd,menu,say,when})
require('./entry.cjs')({functions,pick,fn,cmd,menu,say})
const dialogue=new Map()
require('./story4.cjs')({F:functions,dialogue,live,pick,fn,cmd,menu,say,when,go,at,iff,set,inc,title,sound,dist,txt,J})
require('./loop.cjs')({F:functions,live,pick,fn,cmd,menu,say,go,at,iff,set,inc,title,sound,dist,txt,J})
require('./review55.cjs')({F:functions,fn,cmd,iff,set,inc,title,sound,say,txt,J})
require('./cinema.cjs')({F:functions,fn,live,pick,cmd,iff,at,set,inc,title,sound,say,menu,J})
require('./pocket.cjs')({F:functions,fn,cmd,live,pick,at,iff,inc,set,title,say,menu,sound,txt,J,dist,write,data})
require('./theatre.cjs').events({F:functions,fn,cmd,pick,live,set,inc,iff,sound,say,title,menu,J,txt})
require('./score56.cjs')({F:functions,fn,cmd,iff,set,pick})
require('./direction.cjs')({F:functions,fn,cmd,iff,set,inc,sound,J,live,at})
require('./dinner.cjs')({F:functions,fn,cmd,iff,set,inc,sound,J,txt,live,pick,menu,say})
require('./resonance.cjs')({F:functions,fn,cmd,set,inc,iff,at,live,sound,title,resetRoad,J,txt})
require('./encore.cjs')({F:functions,fn,cmd,set,inc,iff,at,live,sound,menu,jamSignal})
require('./umbrella.cjs')({F:functions,fn,cmd,set,inc,iff,at,say,sound,J,txt})
require('./coldstore.cjs').events({F:functions,fn,set,inc,iff,cmd,menu,say,title,sound,live,pick,J,txt})
const unique=(key,...lines)=>{
 if(Object.hasOwn(functions,key))throw Error('Repeated function: '+key)
 return fn(key,...lines)
}
require('./curtain.cjs')({F:functions,fn:unique,set,inc,iff,cmd,menu,say,title,sound,live,pick,J,txt,at})
require('./continuity.cjs')({F:functions,fn:unique,set,inc,iff,cmd,menu,say,title,sound,live,pick,J,txt,at})
fn('live',live)
require('./market.cjs')({F:functions,fn:unique,cmd,set,inc,iff,say,sound,J,txt,pick})
fn('pick',pick)
// Refresh only the four scene labels and two signs owned by the story when a previous QA save joins.
const nameplates=['door','club','school'].map(k=>[xyz(k).replace(' 64 ',' 66.15 '),'◇ '+P[k][2]])
nameplates.push(['70.5 65.94 16.5','325 · 床头柜'])
fn('labels/refresh',
 nameplates.map(([pos,label])=>"execute positioned "+pos+" as @e[type=text_display,tag=af_prop,distance=..0.08,limit=1] run data modify entity @s text set value '"+J(txt(label,"yellow"))+"'"),
 [['67 64 19',0,'潮汐街 • 325'],['38 67 21',2,'红毯找陈晓生']].flatMap(([pos,row,label])=>
  ['front_text','back_text'].map(side=>"execute if block "+pos+" dark_oak_sign run data modify block "+pos+" "+side+".messages["+row+"] set value '"+J({text:label})+"'")))
functions.join.push('schedule function af:labels/refresh 3s replace')
cast.bind({F:functions,fn,cmd,iff})
require('./oklahoma.cjs')({F:functions,fn:unique,live:functions.live,pick:functions.pick,cmd,menu,say,set,J,txt})
require('./admission.cjs')({F:functions,fn:unique,pick:functions.pick,cmd,set,menu,say,sound,dist,J})
require('./panels.cjs')({F:functions,dialogue,fn,cmd,iff,set,inc,J})
// 1.20.1 logs a codec error when text_display has no explicit alignment.
function normalizeDisplay(c) {
 if (!c.includes('summon text_display ') || c.includes('alignment:')) return c
 return c.replace(/(summon text_display [^{]+)\{/, '$1{alignment:"center",')
}
for(const k in functions)functions[k]=functions[k].flat(Infinity).filter(Boolean).map(normalizeDisplay)
for(let [name,lines] of Object.entries(functions)){
 for(let l of lines)for(let [,ref] of l.matchAll(/function af:([a-z0-9_/]+)/g))if(!functions[ref])throw Error(name+' -> '+ref)
 write(data+'af/functions/'+name+'.mcfunction',lines.map(l=>l.replace(/ {2,}run /g,' run ')).join('\n')+'\n')
}
const {get}=require('./save.cjs')(dir,(set,fill,sign)=>{require('./world.cjs')(set,fill,sign);annex(set,fill,sign);require('./restaurant.cjs')(set,fill,sign);require('./north.cjs')(set,fill,sign);require('./wreck.cjs').build(set,fill);require('./memory.cjs').build(set,fill,sign);require('./tomorrow.cjs').build(set,fill,sign);require('./east.cjs').build(set,fill,sign);require('./promises.cjs').build(set,fill,sign);require('./theatre.cjs').build(set,fill,sign);require('./coldstore.cjs').build(set,fill);for(let i of [0,1])set(66,64+i,18,'iron_door[facing=north,half='+(i?'upper':'lower')+',open=false]')})
for(const p of lights){
 const actual=get(...p.split(' ').map(Number))
 if(actual!=='sea_lantern')throw Error('Blackout points at '+actual+' instead of a lamp at '+p)
}
if(get(72,65,11)!=='ochre_froglight'||get(66,66,18)!=='chiseled_stone_bricks')throw Error('325 panel or lintel displaced')
write('build/Locations.json',{...P,...require('./east.cjs').locations,okgrill:[56,18,'66 号洋葱堡 · 便利亭','smoker']})
if(!process.argv.includes('--world-only'))require('./art.cjs')(dir)
console.log('Functions',Object.keys(functions).length)

if(!process.argv.includes('--package-only'))require('./check.cjs')(P,Q,functions,get)

