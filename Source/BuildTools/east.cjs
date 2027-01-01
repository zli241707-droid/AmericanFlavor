// East pier · the other signature
exports.locations={archive:[100,14,'东岸档案馆'],duet:[113,14,'双人合奏厅'],quay:[100,36,'旧货运站'],line:[114,36,'地铁零号线'],east:[107,23,'东岸站']}
exports.build=(s,f,sign)=>{
 const pave=(x,z,X,Z,b,h=63)=>f(x,h,z,X,h,Z,b)
 const post=(x,z,h,b,y=64)=>f(x,y,z,x,h,z,b)
 const lamp=(x,z)=>{post(x,z,67,'dark_oak_fence');s(x,68,z,'sea_lantern');s(x,69,z,'dark_prismarine_slab')}
 f(91,59,-13,120,62,49,'stone_bricks');pave(91,-13,120,49,'polished_andesite')
 for(const x of [92,119])for(let z=-10;z<=46;z+=8)if(z<20||z>31)lamp(x,z)
 pave(91,23,120,30,'gray_concrete')
 for(let x=91;x<119;x+=5)pave(x,27,x+1,27,'yellow_concrete')
 for(let z=23;z<31;z+=2)pave(105,z,109,z,'white_concrete')
 for(const z of [-13,49])pave(91,z,120,z,'stone_brick_wall',64)
 f(120,64,-13,120,64,49,'stone_brick_wall')
 for(const x of [94,103,110,117]){lamp(x,21);lamp(x,32)}
 sign(107,64,21,0,['东岸站','← 档案馆 · 合奏厅 →','南侧 · 货场与地铁','手机叫车回城'])
 // Archival stacks under an arched green roof
 f(94,64,-10,105,71,18,'bricks');f(95,64,-9,104,70,17,'air')
 pave(95,-9,104,17,'birch_planks')
 for(let x=94;x<=105;x++){
  const h=Math.min(x-94,105-x)
  pave(x,-11,x,19,'dark_prismarine',72+h)
  f(x,72,18,x,72+h,18,'bricks');f(x,72,-10,x,72+h,-10,'bricks')
  if(h>=4)pave(x,-8,x,16,'ochre_froglight',71)
 }
 for(const z of [-6,0,6,12]){for(const x of [94,105])f(x,65,z,x,69,z+2,'orange_stained_glass')
  for(const x of [96,103]){post(x,z,69,'stripped_spruce_log',x===103&&z===0?68:64);s(x,70,z,'sea_lantern')}
 }
 for(const z of [-3,3,9])for(const x of [95,101])f(x,64,z,x+3,67,z,'bookshelf')
 f(98,64,18,101,68,18,'air');f(97,69,18,102,69,18,'ochre_froglight')
 for(const x of [96,103]){post(x,19,70,'quartz_pillar');s(x,71,19,'chiseled_quartz_block')}
 pave(99,-8,100,17,'red_wool')
 f(95,64,-5,104,68,-5,'dark_oak_planks');f(99,64,-5,100,66,-5,'waxed_copper_block')
 sign(99,64,19,0,['夜间档案馆','代签记录','请用铅笔','原件不能修改'])
 // Rehearsal theatre, footlights, paired keyboards
 f(108,64,-9,117,71,18,'black_concrete');f(109,64,-8,116,70,17,'air')
 pave(109,-8,116,17,'dark_oak_planks')
 for(const x of [108,117])for(let z=-7;z<18;z+=4){f(x,65,z,x,69,z+1,'magenta_stained_glass');s(x,70,z,'pearlescent_froglight')}
 for(const x of [109,116])for(let z=-8;z<18;z+=5){s(x,70,z,'sea_lantern');s(x,64,z,'note_block')}
 for(let x=108;x<=117;x++)pave(x,-9,x,18,x%2?'purple_concrete':'purpur_block',72)
 for(let z of [8,11,14])for(let x of [110,115])s(x,64,z,'dark_oak_stairs[facing=south]')
 for(let z of [-6,-2,2])for(let x of [110,114])pave(x,z,x+1,z+1,'quartz_block')
 f(111,64,18,114,68,18,'air')
 f(109,69,18,116,69,18,'purple_stained_glass');for(const x of [109,112,115])s(x,69,18,'sea_lantern')
 sign(112,64,19,0,['左耳  /  右耳','演奏中请勿挂机','双人厅','单人可用录音替身'])
 // Exterior stairs to the transmitter
 for(let i=0;i<9;i++){post(118,18-i,64+i,'cut_sandstone');s(118,64+i,18-i,'sandstone_stairs[facing=north]')}
 sign(118,64,19,0,['高架电台','↑ 屋顶','在深夜','收听昨天'])
 for(const z of [-9,18])pave(108,z,117,z,'polished_blackstone_wall',73)
 for(const x of [108,117])for(let z=-9;z<18;z++)if(x===108||z<9||z>11)s(x,73,z,'iron_bars')
 for(const [x,n,b] of [[110,2,'red'],[113,3,'blue'],[116,1,'yellow']]){
  post(x,-6,77,'iron_bars',73);post(x,-6,77+n,'sea_lantern',78);s(x,78+n,-6,b+'_concrete');s(x,73,-6,b+'_concrete')
 }
 for(const x of [110,116])for(const z of [4,10,15])s(x,73,z,'lantern')
 // Containers and cargo winch
 pave(93,33,106,47,'smooth_stone')
 for(let x of [94,105])for(let z of [34,46])post(x,z,73,'yellow_concrete')
 for(let z of [34,46])f(94,73,z,105,74,z,'orange_concrete')
 for(const x of [94,105])f(x,73,34,x,73,46,'yellow_concrete')
 for(let i=0;i<3;i++){
  const x=96+i*3
  f(x,64,44,x+1,66,47,['cyan_terracotta','red_terracotta','blue_terracotta'][i])
  s(x,67,44,'sea_lantern');pave(x,37,x+1,40,'black_concrete')
 }
 for(const z of [37,40])pave(96,z,103,z,'yellow_concrete')
 // Metro headhouse and underground platforms
 f(109,64,34,117,69,46,'cut_sandstone');f(110,64,35,116,68,45,'air')
 f(112,64,34,114,67,34,'air');pave(108,33,118,47,'dark_prismarine',70)
 for(let z of [36,40,44]){f(109,65,z,109,67,z+1,'glass');f(117,65,z,117,67,z+1,'glass');s(113,69,z,'sea_lantern')}
 for(const x of [110,116])for(const z of [39,42])s(x,64,z,'birch_stairs[facing='+(x===110?'west':'east')+']')
 sign(113,64,33,8,['零号线','末班车之后','失物 · 失约','无人认领站'])
 f(94,32,-13,119,40,46,'deepslate_bricks');f(95,33,-12,118,39,45,'air')
 for(const x of [97,106,115]){
  pave(x-2,-10,x+2,43,'smooth_stone',32)
  for(let z=-9;z<44;z+=4){s(x,39,z,'sea_lantern');s(x,32,z,'yellow_concrete')}
  for(const u of [x-2,x+2])pave(u,-11,u,44,'white_concrete',32)
 }
 for(const x of [101,110])for(let z=-11;z<=44;z++){
  s(x,33,z,'rail[shape=north_south]');if(z%6===0)post(x+1,z,39,'polished_basalt',33)
 }
 for(const z of [30,17,4])f(95,33,z,118,37,z,'red_stained_glass')
 f(95,33,-11,118,38,-11,'cyan_terracotta')
 f(102,34,-11,111,36,-11,'sea_lantern')
}
exports.events=({F,live,pick,fn,cmd,menu,say,at,iff,set,inc,title,sound,txt,J,dist,bar,count,dec,opt})=>{
 const check=(g,c)=>'execute '+g+' run '+c
 const town='if score #night af matches 0 if score #q af matches 6.. unless score #q af matches 24..26'
 const free=town+' unless score #exam af matches 1.. unless score #oven af matches 1.. unless score #finish af matches 1'

 const close=(x,z,r=5,y=64)=>'if entity @s[x='+(x+.5)+',y='+y+',z='+(z+.5)+',distance=..'+r+']'
 const test=(k,v)=>'if score #'+k+' af matches '+v
 const sub=(v,c)=>iff('#sub',v,c)
 const note=t=>say(t,'@s')
 const call=(k,...args)=>{fn('east/'+k,args);return cmd('east/'+k)}
 const node=(key,x,z,name,b,...args)=>{
  const y=key==='lost'?33:(key==='radio'||key.startsWith('roof'))?73:64,tag='e54'+key
  F.props.push('setblock '+x+' '+y+' '+z+' '+b,
   'summon interaction '+(x+.5)+' '+y+' '+(z+.5)+' {Tags:["af_prop","'+tag+'"],width:1.35f,height:1.8f,response:1b}',
   'summon text_display '+(x+.5)+' '+(y+1.94)+' '+(z+.5)+' {Tags:["af_prop"],billboard:"center",text:'+J(J(txt(name,'yellow')))+'}')
  F.interact.unshift('execute if entity @s[tag='+tag+'] on target at @s run '+call(key,args))
 }
 const cache='case54 seal54 print54 forgery54 quay54 lift54 cold54 gig54 beat54 timer54 first54 second54 record54 stage54 chase54 gap54 fare54 post54 ring54 bed54 flat54 jazz54 group54'
 F.init.push(...cache.split(' ').map(k=>set('#'+k,0)))
 F['step/6'].push(say('唐叔  Okie，M → 联系人 → 我的学生证能领学生餐。'))
 const east=menu('东岸 · 只接本人',[['档案馆',800],['合奏厅',801],['货场',802],['地铁',803],['回公寓站',804],['委托',805]])
 F.phone.push(check(free,east),iff('#finished',1,iff('#finish',1,east)))
 const move=(id,g,...args)=>opt(id,town+' unless score #exam af matches 1.. unless score #oven af matches 1.. '+g,args)
 for(let [i,pos] of ['100.5 64 21.5 180 5','113.5 64 21.5 180 5','100.5 64 32.5 0 5','113.5 64 32.5 0 5','66.5 64 26.5 180 0'].entries())move(800+i,'','tp @s '+pos,sound('block.bell.use'))
 move(805,'',note('万学斌 · 课堂对决后去档案馆。小周 · 冷链选货后去货场。'),note('陈嘉乐 · 合奏厅随时开放。零号线在实验室答辩之后开放。'))
 // Recover the carbon copy. Wrong evidence never consumes a clue.
 const file=(v,c)=>iff('#case54',v,c)
 const unlock='fill 99 64 -5 100 66 -5 air'
 F.init.push('fill 99 64 -5 100 66 -5 waxed_copper_block')
 for(const n of [132,133,134])F['tap/'+n].push(set('#case54',1),iff('#clock','1..',inc('#clock',1800)),say('万学斌  等等。我的卷子也是你签的。去东岸档案馆查查。'))
 // No restaurant marker while the archive is still unresolved. The client tracks each room.
 F['nav/16']=F['nav/16'].map(c=>/#sub af matches 6(\.\.8)? /.test(c)?file(3,c):c)
 const glow=(x,z)=>'execute positioned '+(x+.5)+' 65.55 '+(z+.5)+' run particle minecraft:end_rod ~ ~ ~ 0.06 0.05 0.06 0 1 force @a[distance=4..48]'
 // Restore visibility in already-generated 6.0 test worlds as well.
 F.load.push('execute if block 103 64 0 lectern run fill 103 65 0 103 67 0 air replace stripped_spruce_log')
 fn('east/casehint',file(1,iff('#seal54',0,glow(96,5))),
  file(1,iff('#seal54',1,iff('#print54',0,glow(103,0)))),
  file(1,iff('#seal54',1,iff('#print54',1,glow(100,14)))),file(2,glow(100,-8)))
 const archiveLight=(x,z,block)=>'setblock '+x+' 63 '+z+' '+block
 F.init.push(archiveLight(97,5,'birch_planks'),archiveLight(102,0,'birch_planks'),archiveLight(99,-5,'red_wool'),archiveLight(100,-5,'red_wool'))
 F['nav/16'].push(sub(6,cmd('east/casehint')))
 F.current.push(sub(6,cmd('east/casehint')))
 F.shift=F.shift.map(c=>file(3,c))
 F.shift.unshift(file('1..2',note('曹子  先把试卷的事弄清楚。你的班我给你留着。')))
 node('pen',96,5,'试卷 · 看透光处','cartography_table',file(0,note('本学期卷宗尚未入库。')),file('1..',call('penread',set('#seal54',1),archiveLight(97,5,'ochre_froglight'),sound('item.book.page_turn'),note('原卷下的压痕只有四个字。五月七日。签到表却印着五月八日。'))))
 node('rota',103,0,'值班表 · 翻页','lectern',file('1..',call('rotaread',set('#print54',1),archiveLight(102,0,'ochre_froglight'),sound('item.book.page_turn'),note('七号晚陈嘉乐归还复写纸。八号早系统批量打印昨天的名字。'))),file(0,note('只对参加过课堂答辩的同学开放。')))
 const evidence=test('case54',1)+' '+test('seal54',1)+' '+test('print54',1)
 node('sort',100,14,'借阅机 · 哪份是假件','lodestone',file(0,note('先去钟楼上历史课。')),file(1,iff('#seal54',0,note('左边书架后查试卷。'))),file(1,iff('#seal54',1,iff('#print54',0,note('右侧最里面查值班表。')))),check(evidence,menu('5 月 7 日还纸，次日补印。哪份是机器补的？',[['七号原卷',810],['八号签到表',811]])),file(2,note('铜门开了。沿红毯进去。')),file(3,note('借阅人签名栏里，你和万学斌一人写了一半。')))
 move(810,evidence+' '+close(100,14),sound('block.note_block.bass'),note('压痕不能批量打印。再查一次借阅机。'))
 move(811,evidence+' '+close(100,14),set('#case54',2),unlock,archiveLight(99,-5,'sea_lantern'),archiveLight(100,-5,'sea_lantern'),sound('block.piston.extend'),say('铜门开了。去看原件，别再拿补印日期当上课日期。'))
 node('copy',100,-8,'原始签名 · 存档','bookshelf',file(2,menu('万学斌  我笑你的那五秒，广播也录了。',[['留原件，一起作证',812],['剪掉笑声，给他留面子',813]])),file(3,note('归档完成。')))
 for(const id of [812,813])move(id,test('case54',2)+' '+close(100,-8),set('#case54',3),set('#forgery54',id),
  'data modify storage af:phone history prepend value '+J(id===812?'万学斌  我留了那段笑声。毕业那天咱俩一起听。':'万学斌  那五秒你剪了。下次你答不上来，换我举手。'),
  'data remove storage af:phone history[24]',id===812?set('#wan',1):inc('#trust'),inc('#history'),say(id===812?'万学斌  下次我先举手。答错了你也笑我一次。':'万学斌  你倒挺会给人留面子。给自己也留点。'),say('万学斌  原卷背面有曹记的订桌单。去机场站对面问曹子。'))
 // Collect the missing order by steering a freight trolley above physical containers.
 const dock=(v,c)=>iff('#quay54',v,c)

 F['step/21'].push(set('#quay54',1),say('小周  先别去学校。东岸货场还有个蓝箱，收件人也是嘉乐。'))
 F['use/21']=[dock(3,call('enrol',F['use/21'])),dock('..2',note('先用手机去东岸货场，查清最后一份订单。'))]
 F['nav/21'].push(dock('1..2',bar('手机 → 货场 · 查看箱单，操纵吊车')))
 const trolley=(x,z)=>['fill 96 67 37 103 72 40 air','fill '+x+' 69 '+z+' '+x+' 72 '+z+' chain','setblock '+x+' 68 '+z+' sea_lantern','setblock '+x+' 67 '+z+' iron_bars']
 const draw=[]
 for(let i=0;i<6;i++)draw.push(iff('#lift54',i,call('lift'+i,trolley(96+i%3*3,i>=3?40:37))))
 fn('east/draw',draw,sound('block.piston.extend'))
 node('waybill',104,42,'货单 · 六号桌','lectern',dock(0,note('正在等待码头开出的提货单。')),dock(1,call('manifest',set('#quay54',2),cmd('east/draw'),say('收货人陈嘉乐。红箱走内陆，蓝箱出海。要找出海那箱，靠近集装箱的一排。'))),dock(2,note('背对公路看，蓝箱那列最靠东，目标在远排。')))
 for(const [i,label] of ['换列','前后移','落钩'].entries()){
  const x=97+i*3
  node('crane'+i,x,35,label,['copper_block','lodestone','gold_block'][i],dock(1,note('先去吊车东侧看货单。')),dock(2,cmd('east/hook'+i)))
 }
 fn('east/hook0','scoreboard players operation #cold54 af = #lift54 af',inc('#lift54'),iff('#cold54',2,set('#lift54',0)),iff('#cold54',5,set('#lift54',3)),cmd('east/draw'))
 fn('east/hook1','scoreboard players operation #cold54 af = #lift54 af',iff('#cold54','0..2',inc('#lift54',3)),iff('#cold54','3..5',dec('lift54',3)),cmd('east/draw'))
 fn('east/hook2',iff('#lift54','..4',say('空钩。看灯的位置，对准蓝色箱子前方的远排黄线。')),iff('#lift54',5,call('hoist',set('#quay54',3),'fill 102 64 40 103 65 41 blue_terracotta',sound('block.anvil.land'),say('箱子里没有生蚝。六个保温袋，每个都塞着一张退回的汇款单。'),say('曹子  我们六个给嘉乐凑的学费，全退回来了。拿去问刘长根。'))))
 F.init.push('fill 102 64 40 103 65 41 air','fill 96 67 37 103 72 40 air')


 // Two tracks of a recording can be performed together or recorded separately.
 const recital=(n,c)=>iff('#gig54',n,c)
 const piano='if score #gig54 af matches 0 '+close(112,6)
 node('duet',112,6,'第一个双人存档 · 排练','jukebox',recital(0,menu('陈嘉乐  第二只手柄我买了。你到哪了？',[['单人录左手',820],['双人合奏',821]])),recital('1..3',menu('排练台',[['结束排练',822]])))
 for(let id of [820,821])move(id,piano,set('#gig54',id===820?1:3),set('#beat54',0),set('#timer54',0),set('#record54',0),say(id===820?'左边三块琴键。站在亮键上录三拍，再去右边接自己的录音。':'一人站左边，一人站右边。同时踩住两盏灯。'),sound('block.note_block.hat'))
 move(822,'if score #gig54 af matches 1.. '+close(112,6),cmd('east/dim'))
 const key=(x,z,b)=>'fill '+x+' 63 '+z+' '+(x+1)+' 63 '+(z+1)+' '+b
 const pad=(x,z)=>'@a[x='+x+',y=64,z='+z+',dx=1,dy=2,dz=1]'
 const keys=[-6,-2,2]
 const dim=[110,114].flatMap(x=>keys.map(z=>key(x,z,'quartz_block')))
 fn('east/dim',dim,set('#gig54',0),set('#timer54',0))
 F.init.push(cmd('east/dim'))
 fn('east/song',recital(1,bar('录左手 · 踩青灯 ',count('beat54'),' / 3')),recital(2,bar('右手 · 踩金灯。青灯是你之前的录音。')),recital(3,bar('合奏 · 分站青灯和金灯。回排练台可取消。')),
  iff('#timer54','1..',dec('timer54')),iff('#timer54',0,cmd('east/chord')))
 const chords=[]
 for(let i=0;i<3;i++){
  const l=[2,-6,-2][i],r=[-2,2,-6][i]
  chords.push(iff('#beat54',i,call('duet'+i,dim,key(110,l,'cyan_concrete'),recital('2..3',key(114,r,'gold_block')),
    set('#first54',0),set('#second54',0),recital(2,set('#first54',1)),recital(1,set('#second54',1)),
    check('if entity '+pad(110,l),set('#first54',1)),check('if entity '+pad(114,r),set('#second54',1)),
    check(test('first54',1)+' '+test('second54',1),call('play'+i,inc('#beat54'),set('#timer54',10),sound('block.note_block.harp',[1.3,.8,1.05][i]),recital('2..3',sound('block.note_block.bass',[.7,1,.85][i])))))))
 }
 fn('east/chord',chords.reverse(),iff('#beat54',3,recital('2..3',cmd('east/duetwin'))),iff('#beat54',3,recital(1,call('dub',set('#gig54',2),set('#beat54',0),title('录音替身已就位','去右侧踩金灯')))))
 fn('east/duetwin',recital(3,inc('#group54')),cmd('east/dim'),inc('#cash',40),iff('#jazz54',0,inc('#trust')),set('#jazz54',1),say('演出费 +40。陈嘉乐  这游戏终于显示「共同游玩 1 分钟」了。'))
 const inside='@a[x=109,y=64,z=-8,dx=7,dy=4,dz=25]'
 live.push(recital('1..3',check('unless entity '+inside,cmd('east/dim'))),recital('1..3',cmd('east/song')))
 F['last/116'].push(iff('#jazz54',1,say('陈嘉乐  两个手柄都充好了。明天你挑游戏。')))
 // Platform zero. One runner or a relay. A missed switch only rewinds one platform.
 const subway=(c)=>iff('#night',18,c),segment=(n,c)=>iff('#stage54',n,c)

 F['step/23'].push(say('站牌上多了一站。手机选地铁，到东岸追上那列车。'))
 F['nav/23'].push(iff('#fare54',0,bar('手机 → 地铁 · 到站厅右键检票机')))
 F['use/23']=[iff('#fare54',0,note('站牌熄灭了。先去东岸的零号线取回被退回的消息。')),iff('#fare54',1,call('fight',F['use/23']))]
 node('metro',113,39,'零号线 · 检票','lodestone',iff('#q','..22',note('有人交来一封没有寄出的信。先完成学院答辩。')),at(23,cmd('east/depart')),iff('#finished',1,cmd('east/depart')))
 fn('east/depart',set('#night',18),cmd('east/station'),title('没有这班车','亮灯为出口 · 穿过玻璃门，在列车前抵达'))
 const areas=[42,28,15,2],paths=[106,97,115],colors=['中央','左侧','右侧']
 const warp=(n,p='@a')=>'tp '+p+' 106.5 33 '+(areas[n]+.5)+' 180 5'
 const reset=areas.map((_,i)=>segment(i,warp(i)))
 fn('east/station',reset,set('#chase54',180),iff('#wan',1,inc('#chase54',60)),iff('#gap54','2..',inc('#chase54',140)),iff('#fare54',1,set('#chase54',116)))
 F.safe.push(...areas.map((_,i)=>subway(segment(i,warp(i,'@s')))))
 F['tap/410'].push(subway(cmd('east/station')))
 F['tap/411']=[subway(call('exitmetro',set('#night',0),'tp @a 113.5 64 36.5 0 2')), ...F['tap/411']]
 // A zero night score at the tail of this action must never trigger an older exit.
 F['tap/411']=F['tap/411'].map((c,i)=>i===0?c:check('unless score #night af matches 0',c))
 const game=[segment('0..2',dec('chase54')),segment('0..2',iff('#chase54','..0',call('miss',inc('#gap54'),sound('entity.minecart.riding'),say('错过末班车。就在这站重来。'),cmd('east/station'))))]
 for(let i=2;i>=0;i--){
  const z=[30,17,4][i],x=paths[i]
  const gate='fill 95 33 '+z+' 118 37 '+z+' red_stained_glass'
  const portal='fill '+(x-1)+' 33 '+z+' '+(x+1)+' 36 '+z+' air'
  const light='fill '+(x-1)+' 37 '+z+' '+(x+1)+' 37 '+z+' sea_lantern'
  F['east/station'].push(segment(i,gate),segment(i,portal),segment(i,light))
  game.push(segment(i,call('track'+i,bar('零号线 · '+colors[i]+'白灯 / 剩余 ',count('chase54'),' 刻 · 一人通过即可换站'),
   'particle electric_spark '+(x+.5)+' 34 '+(z+.5)+' 0.45 0.5 0.4 0 3',
   check('if entity @a[x=95,y=33,z='+(z-5)+',dx=23,dy=5,dz=4]',call('pass'+i,inc('#stage54'),sound('block.bell.use'),cmd('east/station'),say(['广州站。你说爬也会回来。','杭州站。那晚他把礼物交给了最后一班车。','终点站。请带走所有随身物品，包括你的借口。'][i]))))))
 }
 game.push(segment(3,bar('向前 · 在失物台取信')))
 fn('east/chase',game)
 live.push(subway(cmd('east/chase')))
 node('lost',106,-8,'无人认领 · 七年前的信','barrel',subway(segment(3,menu('寄件人写着「未来的我」。',[['拆开信封',824],['原封带回',825]]))))
 for(let id of [824,825])opt(id,test('night',18)+' '+test('stage54',3)+' '+close(106,-8,5,33),iff('#fare54',0,set('#post54',id)),iff('#fare54',1,inc('#cash',65)),set('#stage54',0),set('#fare54',1),set('#night',0),'tp @a 66.5 64 26.5 180 0',say(id===824?'退学申请，陈嘉乐。紧急联系人是你。那天的来电，你没接。':'信封没拆。你决定等他自己说。'),at(23,say('再右键公寓站牌，接入延迟禁区。')))
 F['last/198'].push(iff('#post54',825,say('陈嘉乐  你今天倒没替我把话说完。那我从头讲。')))
 F['east/fight'].push(iff('#post54',824,inc('#life')),iff('#group54','1..',inc('#life')),'execute store result bossbar af:signal max run scoreboard players get #life af')
 F.ending.unshift(iff('#post54',825,inc('#trust')))
 // Apartment lease, furnishings and a spare key. All purchases use the shared wallet.
 const flat=close(69,16,4)
 node('tenant',70,16,'325 · 床头柜','barrel',iff('#q','..15',note('入住手续需要先恢复供电。')),iff('#q','16..',menu('家 · 更换家具不重复收费',[['睡到早晨',830],['买下公寓 240',831],['暖木地板',832],['海蓝地毯',833],['留一把钥匙',834]])))
 const resident=flat+' if score #q af matches 16..'
 move(830,resident,check('if score #clock af matches 1..',note('今晚有约。先赴约或在手机上取消。')),check('unless score #clock af matches 1..',call('sleep','time set 1000','weather clear','effect give @s blindness 2 0 true',inc('#bed54'),say('早安。门外的牛奶今天没被人拿走。'))))
 move(831,resident+' '+test('flat54',0),iff('#cash','..239',note('余额不足。合奏厅、夜市和曹记都能挣钱。')),iff('#cash','240..',call('buy',dec('cash',240),set('#flat54',1),say('325 室归你了。钥匙一共两把。'))))
 for(let id of [832,833])move(id,resident,iff('#flat54',0,note('房东  你先把房买下来。')),iff('#flat54',1,'fill 64 64 13 68 64 16 '+(id===832?'air':'cyan_carpet')),iff('#flat54',1,'fill 64 63 13 68 63 16 '+(id===832?'spruce_planks':'polished_andesite')))
 move(834,resident+' '+test('ring54',0),iff('#flat54',0,note('买下公寓才能留钥匙。')),iff('#flat54',1,call('spare',set('#ring54',1),inc('#trust'),say('陈嘉乐  备用钥匙？那我下次就不在楼道里等了。'))))
 F['last/396'].push(iff('#ring54',1,say('门外传来钥匙碰撞的声音。')))
 F.init.push('fill 64 64 13 68 64 16 cyan_carpet','fill 64 63 13 68 63 16 polished_andesite')

 // The last undelivered call. A record label stamped into three rooftop beacons.
 for(const k of ['radio54','tune54','red54','blue54','gold54','letter54','cafe54','drum54','rice54','present54','bday54','store54','cashbox54','stock54','dish54','cook54','night54','served54','stall54'])F.init.push(set('#'+k,0))
 F.init.push('setblock 63 65 17 air','kill @e[tag=af_hire54]','tag @a remove owner54')
 const home=town+' if entity '+dist('pc',5)
 const dockMenu=menu('macOS · 325 室',[['邮件',840],['备忘录',841],['广播浏览器',842],['相册',843],['付款记录',844],['航班与签证',845]])
 F['click/pc'].push(iff('#night',0,at('8..23',dockMenu)),iff('#finished',1,dockMenu))
 opt(840,home,iff('#radio54',0,note('未读 · 东岸合奏厅外墙有一条通往屋顶的楼梯。那里还在接收旧电台。')),iff('#radio54',1,menu('退回邮件 · 嘉乐生日当天的双人存档',[['下载未寄出的邀请',846]])),iff('#radio54',2,note('嘉乐  再打一局？开局以后别替我操作。')))
 opt(841,home,note('接收机故障。三根天线从左到右，旋钮数字要和各自灯柱的亮灯数一致。'))
 opt(842,home,menu('港城论坛 · 七年前的广播存档',[['抵达',847],['舞台',848],['关闭',849]]))
 opt(843,home,cmd('again/741'))
 opt(844,home,cmd('account'))
 opt(845,home,note('北海道 · 12 月 29 日。返程未选。出发前请在手机「北海道没有回程票」办理旅行手续。'))
 opt(846,home+' '+test('radio54',1),set('#radio54',2),say('你下载了嘉乐的生日邀请。去东岸合奏厅找左手边的旧手柄。'))
 for(const [i,k] of ['arrival','corona','clear'].entries())opt(847+i,home,cmd('music/'+k))
 for(let [i,k] of ['red54','blue54','gold54'].entries()){
  const x=110+i*3,label=['红','蓝','黄'][i]
  node('roof'+i,x,-1,label+' · 调谐','note_block','scoreboard players add #'+k+' af 1',iff('#'+k,4,set('#'+k,0)),sound('block.note_block.hat'),'tellraw @s '+J(['',txt(label+'频段  '),count(k)]))
 }
 node('radio',113,6,'失物电台 · 搜台','jukebox',iff('#radio54',0,call('dial',note('从这里朝北看，数三根天线的亮灯。分别调到对应数字后再搜台。'),check(test('red54',2)+' '+test('blue54',3)+' '+test('gold54',1),cmd('east/onair')))),iff('#radio54','1..',note('放送已结束。电脑邮件里留下了一份附件。')))
 fn('east/onair',set('#radio54',1),sound('block.beacon.activate'),'weather rain 45',title('第 327 次点播','收件箱出现一封七年前的邮件。'),say('陈嘉乐  蛋糕等不了。游戏等得了。这个存档先不删。'))
 node('game',110,5,'旧手柄 · 继续游戏','observer[facing=south]',iff('#radio54','..1',note('找不到存档。去合奏厅屋顶调好天线，再回公寓收邮件。')),iff('#radio54',2,iff('#bday54',0,call('arc',set('#bday54',1),say('嘉乐  我把倒带键拆了。去排练台，咱们把那首曲子弹完。')))),iff('#bday54',2,note('上次保存：刚刚。第二位玩家没有掉线。')))
 F['east/duetwin'].push(iff('#bday54',1,call('cake',set('#bday54',2),inc('#trust'),sound('entity.firework_rocket.twinkle'),'setblock 111 64 4 cake',say('嘉乐  我许了两个愿望。第二个是你别再把第一个说出去。'))))
 F['last/155'].push(iff('#bday54',2,say('桌上留了一小块蛋糕。上面插着两根用过的蜡烛。')))
 F.init.push('setblock 111 64 4 air')
 // Per-player transport and invitations. No mount can be claimed without being at the stand.
 node('hire',107,22,'东岸马场 · 小瑶绪','hay_block',menu('沿港骑行 · 空格跳跃，潜行下马',[['骑小瑶绪',850],['归还空鞍',851]]))
 move(850,close(107,22)+' unless entity @s[tag=owner54]','summon horse 106.5 64 25.5 {Tags:["af_hire54","ready54"],CustomName:\'{"text":"小瑶绪","color":"light_purple","italic":false}\',CustomNameVisible:1b,Tame:1b,SaddleItem:{id:"minecraft:saddle",Count:1b},Invulnerable:1b,PersistenceRequired:1b,Attributes:[{Name:"minecraft:generic.movement_speed",Base:0.245d}]}','ride @s mount @e[tag=ready54,sort=nearest,limit=1]','tag @e[tag=ready54] remove ready54','tag @s add owner54')
 move(851,close(107,22),'execute as @e[tag=af_hire54] unless data entity @s Passengers run kill @s','tag @s remove owner54',note('空鞍已归还。'))
 F.join.push('tag @s remove owner54')
 // Counter at the old loading bay. Choose the size of the order and respond to changes in demand.

 const market=menu('曹记东岸分店 · 船班决定客流',[['看潮位',860],['小箱 15',861],['包船 45',862],['上火 / 起锅',863],['分剩菜',864]])
 node('stall',94,39,'曹记东岸 · 承包柜台','smoker',iff('#quay54','..2',note('货场恢复运营后开张。')),dock(3,market))
 const op=(id,g,...a)=>move(id,test('quay54',3)+' '+close(94,39)+' '+g,a)
 const line='tellraw @s '+J(['',txt('今日客人 '),count('night54'),txt('  余货 '),count('stock54'),txt('  现金 '),count('cash')])
 op(860,'',iff('#night54',0,cmd('east/demand')),line,note('小箱供一桌，包船供三桌。看见白烟再起锅。'))
 fn('east/demand','execute store result score #night54 af run time query gametime',set('#stall54',3),'scoreboard players operation #night54 af %= #stall54 af',inc('#night54'))
 for(const [id,size] of [[861,1],[862,3]])op(id,test('stock54',0),iff('#night54',0,cmd('east/demand')),iff('#cash','..'+(size*15-1),note('手头不够。合奏厅有演出费。')),iff('#cash',size*15+'..',call('order'+size,dec('cash',size*15),set('#stock54',size),line)))
 op(863,'','scoreboard players operation #dish54 af = #cook54 af',iff('#stock54',0,note('先从菜单订货。')),iff('#night54',-1,note('剩下的是熟食。先分剩菜。')),iff('#stock54','1..',iff('#night54','1..',iff('#dish54',0,call('fire',set('#cook54',110),'setblock 94 64 39 smoker[facing=east,lit=true]',say('等白烟冒出来，再点起锅。'))))),iff('#dish54','61..',note('还没熟。')),iff('#dish54','1..60',cmd('east/plate')))
 const off=['setblock 94 64 39 smoker[facing=east]',set('#cook54',0)]
 fn('east/plate',off,'scoreboard players operation #served54 af = #night54 af','scoreboard players operation #served54 af < #stock54 af','scoreboard players operation #stock54 af -= #served54 af',set('#cashbox54',38),'scoreboard players operation #cashbox54 af *= #served54 af','scoreboard players operation #cash af += #cashbox54 af',inc('#store54'),set('#night54',0),line,'tellraw @a '+J(['',txt('营业额 +'),count('cashbox54'),txt(' · 剩菜可分给码头夜班。')]),iff('#store54',2,cmd('east/ad')))
 fn('east/ad','summon text_display 98.5 71.5 33.8 {Tags:["af_prop","ad54"],billboard:"center",background:-10993784,text:'+J(J(txt('曹记东岸  /  海风免费','gold')))+'}',say('曹子  你知道最难的是什么吗？第二天还愿意开门。'))
 op(864,test('cook54',0)+' '+test('night54',-1)+' '+test('stock54','1..'),set('#stock54',0),set('#night54',0),inc('#credit'),say('走夜班的工人把空碗送了回来。'))
 F['east/plate'].push(iff('#stock54','1..',set('#night54',-1)))
 live.push(iff('#cook54',1,call('burn',off,say('糊了。原料还在，重新开火。'))),iff('#cook54','2..',dec('cook54')),iff('#cook54','1..60','particle campfire_cosy_smoke 94.5 65.2 39.5 0.1 0.2 0.1 0.01 4'))
 F['last/396'].push(iff('#store54','2..',say('曹子  明天开始周四休息。我也想按时吃顿饭。')))
 // The three witnesses meet on the roof after the original endings. No debt threshold.
 F['last/396'].push(say('片尾之后 · 手机委托里可以追查最后一封信。'))
 F['again/805'].push(iff('#finished',1,note('去屋顶收听电台、下载生日邀请并完成合奏。让曹记东岸营业两次，然后再上屋顶。')))
 const roof='if score #finished af matches 1 if score #night af matches 0 '+close(113,6,5,73)
 F['east/radio'].push(check(roof+' '+test('bday54',2)+' '+test('store54','2..')+' '+test('present54',0),menu('三个人在等你。今晚还要替他们决定吗？',[['把麦克风递出去',870],['自己先认错',871]])))
 for(let id of [870,871])opt(id,roof+' '+test('bday54',2)+' '+test('store54','2..')+' '+test('present54',0),set('#present54',id),set('#letter54',1),'weather clear','time set 12500',title('周四不营业','东岸 · 七年零一天'),say(id===870?'万学斌  那份试卷是我帮他复印的。他怕你缺考。':'风味人  那天我没迟到。我压根没出门。'))
 live.push(iff('#letter54','1..179',inc('#letter54')),iff('#letter54',60,say('曹子  你看。说实话都没凉一盘菜。')),iff('#letter54',118,say('陈嘉乐  以后别发马上到。发个门牌号。')),iff('#letter54',180,call('airend',set('#letter54',0),title('325 室','这一次，换我们来。'),sound('block.wooden_door.open'),'setblock 63 65 17 flower_pot')))


}
