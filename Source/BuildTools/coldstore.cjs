// Pier 0. A sealed PvE room below the memory bridge, inside the forced chunks.
exports.build=(s,f)=>{
 f(94,-54,-10,120,-41,16,'deepslate_tiles')
 f(95,-52,-9,119,-42,15,'air')
 f(96,-53,-8,118,-53,14,'polished_deepslate')
 for(let x of [96,101,107,113,118]){
  f(x,-52,-9,x,-42,-9,'waxed_cut_copper')
  f(x,-52,15,x,-42,15,'waxed_cut_copper')
  f(x,-42,-9,x,-42,15,'polished_blackstone_bricks')
  for(let z=-7;z<=14;z+=5)s(x,-42,z,'sea_lantern')
 }
 for(let z of [-8,-3,3,9,14]){
  for(let x of [95,119]){
   f(x,-52,z,x,-42,z,'polished_basalt')
   s(x,-49,z,'shroomlight')
  }
 }
 for(let x of [99,112])for(let z of [-3,7]){
  f(x,-52,z,x+3,-50,z+1,'dark_prismarine')
  f(x,-51,z,x+3,-51,z+1,'oxidized_copper')
  for(const i of [x,x+3]){s(i,-50,z,'ochre_froglight');s(i,-50,z+1,'iron_bars')}
 }
 for(let x of [97,117])for(let z=-7;z<14;z+=2)s(x,-53,z,'yellow_concrete')
 for(let x of [104,110])f(x,-53,-8,x,-53,14,'smooth_quartz')
 f(106,-53,11,108,-53,13,'diamond_block')
 s(107,-53,12,'sea_lantern')
 for(let x of [98,116])f(x-1,-53,-7,x+1,-53,-5,'amethyst_block')
 for(let x=103;x<=111;x++)for(let y=-50;y<=-45;y++)
  s(x,y,-9,(x===103||x===111||y===-50||y===-45)?'pearlescent_froglight':'black_concrete')
}
exports.events=({F,fn,set,inc,iff,cmd,menu,say,title,sound,live,pick,J,txt})=>{
 const active=c=>iff('#night',21,c)
 const gate='if score #night af matches 0 unless score #exam af matches 1..'
 const teleport='tp @s 107.5 -52 12.5 180 0'
 const all=c=>'execute as @a at @s run '+c
 const wall='x=94,y=-54,z=-10,dx=26,dy=13,dz=26'
 const label=n=>J(J(txt(n,'gold')))
 const gear=[['diamond_sword','拆箱刀'],['bow','冷链弓','Enchantments:[{id:"minecraft:infinity",lvl:1s}],'],['arrow','封签箭'],['shield','舱门盾']]
 const cleanGear=gear.map(([item])=>'clear @s minecraft:'+item+'{Pier60:1b}')
 const clearMobs=['kill @e[tag=pierMob]','kill @e[type=arrow,'+wall+']','kill @e[type=item,'+wall+',nbt={Item:{tag:{Pier60:1b}}}]']
 const spawn=(type,x,z,name,tag='raider',extra='')=>'summon '+type+' '+(x+.5)+' -52 '+(z+.5)+' {Tags:["pierMob","'+tag+'"],Team:"pierCrew",PersistenceRequired:1b,CanPickUpLoot:0b,DeathLootTable:"minecraft:empty",CustomName:'+label(name)+',CustomNameVisible:1b,HandDropChances:[0f,0f],ArmorDropChances:[0f,0f,0f,0f]'+extra+'}'
 const arch=(x,z)=>spawn('skeleton',x,z,'失约的弓手','raider',',HandItems:[{id:"minecraft:bow",Count:1b},{}]')
 const scaled=(n,c)=>iff('#coldSize',n+'..',c)
 const hud=s=>'bossbar set af:pier name '+J(txt(s,'aqua'))
 const invite=menu('曹子  冷库里有人在敲门。今晚谁值班？',[['零号冷库 · PvE',1090]])
 F.init.push(set('#pierWon',0),set('#accept60',0),'team add pierCrew','team modify pierCrew friendlyFire false','team add pierPlayers','team modify pierPlayers friendlyFire false','team modify pierPlayers collisionRule never')
 F.load.unshift('scoreboard objectives add af_vitals dummy','scoreboard objectives add af_med dummy','scoreboard objectives add af_pier dummy')
 F['leave/12'].push(say('曹子  手机夜班页有张冷库工单。带朋友来，别带外卖。'))
 for(const g of ['if score #q af matches 16','if score #finished af matches 1']){
  F.phone.push('execute '+gate+' '+g+' run '+invite)
 }
 for(const [id,path] of [[1090,'brief'],[1091,'ready']]){
  pick.push('execute if score @s af_pick matches '+id+' '+gate+' run function af:pier/gate'+id)
  fn('pier/gate'+id,iff('#q',16,cmd('pier/'+path)), 'execute unless score #q af matches 16 if score #finished af matches 1 run function af:pier/'+path)
 }
 fn('pier/brief','execute unless score #accept60 af matches 1.. run function af:pier/offer')
 fn('pier/offer',set('#accept60',500),'tag @a remove pierOK',menu('曹子：嘉乐的包裹被扣了。帮我把它取回来。↵25 秒内全员确认。简单难度，进场领装备，蓝灯回血，手机可撤离。',[['准备好了',1091],['暂不接单',1092]],'@a'))
 fn('pier/ready',iff('#accept60','1..','tag @s add pierOK'),
   'execute if score #accept60 af matches 1.. unless entity @a[tag=!pierOK] run function af:pier/start',
   iff('#accept60','1..',say('正在等队友确认。','@s')))
 fn('pier/cancel',set('#accept60',0),'tag @a remove pierOK',say('冷库工单已搁置。'))
 live.push(iff('#accept60','1..','scoreboard players remove #accept60 af 1'),
   iff('#accept60',1,cmd('pier/cancel')),
   'execute if score #accept60 af matches 1.. unless score #night af matches 0 run function af:pier/cancel',
   'execute if score #accept60 af matches 1.. unless score #q af matches 16 unless score #finished af matches 1 run function af:pier/cancel')
 F.join.push('tag @s remove pierOK')
 pick.push('execute if score @s af_pick matches 1092 if score #accept60 af matches 1.. run function af:pier/cancel')
 fn('pier/kit',cleanGear,'team join pierPlayers @s','tag @s add pierGuest','scoreboard players set @s af_med 0',teleport,
  gear.map(([id,name,ench=''])=>'give @s minecraft:'+id+'{Pier60:1b,Unbreakable:1b,'+ench+'display:{Name:'+label(name)+'}} 1'),
  'effect give @s instant_health 1 5 true','effect give @s saturation 1 5 true')
 fn('pier/disarm',cleanGear,'effect clear @s hunger','effect clear @s slowness','effect clear @s resistance','team join af_party @s','tag @s remove pierGuest','effect give @s instant_health 1 5 true')
 fn('pier/start',set('#night',21),set('#cold',1),set('#pulse',0),set('#accept60',0),'tag @a remove pierOK',
  'execute store result score #oldDiff af run difficulty','difficulty easy',clearMobs,
  'execute store result score #coldSize af if entity @a','scoreboard players operation #rescues af = #coldSize af',inc('#rescues'),
  'bossbar remove af:pier','bossbar add af:pier {"text":"零号冷库"}','bossbar set af:pier color blue','bossbar set af:pier max 3','bossbar set af:pier value 3',
  all(cmd('pier/kit')),'execute as @a[tag=!af_quiet] at @s run function af:music/boss',
  title('零号冷库','左键挥剑 · 右键拉弓 · 持盾按 F 放副手'),hud('卸货区  /  清理追兵 · 蓝灯可回血'),
  spawn('husk',99,-6,'夜班搬运工'),spawn('husk',115,-6,'迟到的领班'),spawn('husk',107,-4,'无主订单'),arch(107,-7),
  scaled(2,arch(97,1)),scaled(3,spawn('husk',117,2,'加急件')),scaled(5,arch(117,-6)),scaled(7,spawn('husk',97,-6,'退货单')))
 fn('pier/lock','effect give @a instant_health 1 1 true',set('#cold',2),'bossbar set af:pier value 2',hud('封锁  /  射掉两角紫台上的发光哨兵'),
  title('货舱封锁','先破坏两座紫台上的哨兵，再清场'),sound('block.iron_door.close'),
  [98,116].map(x=>spawn('stray',x,-6,'封条 · '+(x===98?'西':'东'),'lock60',',NoAI:1b,Glowing:1b,Health:16f')),
  spawn('husk',107,-5,'封箱员','sealed60',',Invulnerable:1b'),scaled(2,spawn('husk',97,3,'封箱员','sealed60',',Invulnerable:1b')),scaled(4,arch(117,3)))
 fn('pier/break',set('#cold',3),'execute as @e[tag=sealed60] run data merge entity @s {Invulnerable:0b}',hud('封条已断  /  击倒封箱员'),sound('block.glass.break'))
 fn('pier/final','effect give @a instant_health 1 1 true',set('#cold',4),set('#pulse',0),set('#rage60',0),
  'scoreboard players operation #hp60 af = #coldSize af','scoreboard players set #factor60 af 16','scoreboard players operation #hp60 af *= #factor60 af','scoreboard players add #hp60 af 48',
  spawn('husk',107,-6,'冷库主管 · 永不签收','chief60',',Glowing:1b,Attributes:[{Name:"minecraft:generic.max_health",Base:260d},{Name:"minecraft:generic.movement_speed",Base:0.29d},{Name:"minecraft:generic.knockback_resistance",Base:0.55d}]'),
  'execute store result entity @e[tag=chief60,limit=1] Health float 1 run scoreboard players get #hp60 af',
  'execute store result bossbar af:pier max run scoreboard players get #hp60 af',hud('永不签收  /  红线蓄力时远离主管'),title('永不签收','远离红圈 · 利用货柜绕开追兵'))
 const circle=Array.from({length:32},(_,i)=>'execute at @e[tag=chief60,limit=1] run particle dust 1 0.12 0.06 1.5 ~'+(4*Math.cos(i*Math.PI/16)).toFixed(2)+' ~0.2 ~'+(4*Math.sin(i*Math.PI/16)).toFixed(2)+' 0 0.25 0 0 3 force')
 fn('pier/ring',circle)
 fn('pier/rage',set('#rage60',1),arch(98,-6),scaled(2,arch(116,-6)),hud('催签  /  清弓手，避红圈，击倒主管'),sound('block.bell.use'))
 fn('pier/pulse',inc('#pulse'),
  'execute store result score #current60 af run data get entity @e[tag=chief60,limit=1] Health 1',
  'execute store result bossbar af:pier value run scoreboard players get #current60 af',
  'scoreboard players operation #double60 af = #current60 af','scoreboard players operation #double60 af *= #two60 af',
  'execute if score #rage60 af matches 0 if score #double60 af <= #hp60 af run function af:pier/rage',
  iff('#pulse',70,'effect give @e[tag=chief60] slowness 2 10 true'),iff('#pulse',70,sound('block.beacon.deactivate')),
  [70,75,80,85,90,95,100].map(t=>iff('#pulse',t,cmd('pier/ring'))),
  iff('#pulse',102,'execute at @e[tag=chief60] as @a[distance=..4] run damage @s 6 minecraft:magic'),
  iff('#pulse',102,sound('entity.generic.explode')),iff('#pulse',103,set('#pulse',0)))
 F.init.push(set('#two60',2))
 fn('pier/clean','execute as @a[tag=af_battle_audio] run function af:music/clear',clearMobs,'bossbar remove af:pier',all(cmd('pier/disarm')),
  ['peaceful','easy','normal','hard'].map((d,i)=>iff('#oldDiff',i,'difficulty '+d)),'execute store result score #restored60 af run difficulty',set('#cold',0),set('#night',0),'tp @a 66.5 64 26.5 180 0')
 fn('pier/win','scoreboard players add @a af_pier 0','scoreboard players add @a[scores={af_pier=0}] af_cash 120',
  'execute as @a[scores={af_pier=0}] run title @s actionbar {"text":"首次值班 +120","color":"gold"}','scoreboard players set @a af_pier 1',set('#pierWon',1),cmd('pier/clean'),
  title('收件人 · 陈嘉乐','箱里是六只纸杯。第六只上写着「他晚点来」。'))
 fn('pier/lose',cmd('pier/clean'),title('冷库断电','救援用尽 · 手机夜班页可以重新接单'))
 fn('pier/death','scoreboard players remove #rescues af 1',iff('#rescues','..-1',cmd('pier/lose')))
 // Check before combat each tick. Recheck the scene per player because one failure
 // can pull the entire party back to the city.
 fn('pier/rescue',cmd('pier/death'),active(teleport),
  active('effect give @s instant_health 1 4 true'),active('effect give @s resistance 3 3 true'),
  active('title @s subtitle {"text":"返回蓝灯 · 获得三秒保护","color":"aqua"}'),
  active('title @s title {"text":"紧急救援","color":"gold"}'))
 F.safe.push(active(teleport))
 F.join.push(active(cmd('pier/kit')),cmd('music/combat'),'execute unless score #night af matches 21 if entity @s[tag=pierGuest] run function af:pier/disarm')
 F['tap/410'].push(active(teleport))
 F['tap/411'].unshift(active(cmd('pier/clean')))
 F['last/155'].push(iff('#pierWon',1,say('曹子  第六只杯子别扔。他还欠我一顿洗碗。')))
 fn('pier/med','effect give @s instant_health 1 1 true','scoreboard players set @s af_med 260','playsound block.amethyst_block.chime player @s ~ ~ ~ 0.7 1')
 fn('pier/tick','bossbar set af:pier players @a','scoreboard players remove @a[scores={af_med=1..}] af_med 1',
  'particle happy_villager 107.5 -51 12.5 1 .25 1 0 2 force',
  'execute as @a[x=106,y=-53,z=11,dx=2,dy=3,dz=2,scores={af_med=0}] unless data entity @s {Health:20.0f} at @s run function af:pier/med',
  'execute as @a unless entity @s['+wall+'] run '+teleport,
  'execute as @a[scores={af_med=0}] run title @s actionbar '+J(['',txt('共享救援 ','aqua'),{score:{name:'#rescues',objective:'af'}},txt('   蓝灯就绪 · 手机撤离','green')]),
  'execute as @a[scores={af_med=1..}] run title @s actionbar '+J(['',txt('共享救援 ','aqua'),{score:{name:'#rescues',objective:'af'}},txt('   蓝灯充能中 · 手机撤离','gray')]),
  'execute if score #cold af matches 4 if entity @e[tag=chief60] run function af:pier/pulse',
  'execute if score #cold af matches 4 unless entity @e[tag=chief60] if entity @e[tag=pierMob] run bossbar set af:pier name {"text":"主管已倒下 · 清理残余弓手"}',
  'execute if score #cold af matches 4 unless entity @e[tag=pierMob] run function af:pier/win',
  'execute if score #cold af matches 3 unless entity @e[tag=pierMob] run function af:pier/final',
  'execute if score #cold af matches 2 unless entity @e[tag=lock60] run function af:pier/break',
  'execute if score #cold af matches 1 unless entity @e[tag=pierMob] run function af:pier/lock')
 live.unshift('execute if score #night af matches 21 as @a[scores={af_death=1..}] if score #night af matches 21 run function af:pier/death')
 live.push(active('execute as @a store result score @s af_vitals run data get entity @s Health 10'),
  'execute as @a[scores={af_vitals=1..60}] if score #night af matches 21 run function af:pier/rescue',
  active('execute store result score #battleDiff af run difficulty'),
  active(iff('#battleDiff',0,cmd('pier/abort'))),
  active(cmd('pier/tick')))
 fn('pier/abort',cmd('pier/clean'),title('冷库暂停','和平难度无法生成敌人 · 未结算工钱'))
}
