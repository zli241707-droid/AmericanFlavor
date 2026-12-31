module.exports=({F,live,fn,action,cmd,set,inc,iff,at,line,menu,say,hud,score,J,txt,unlock,sound,dist,pick,title})=>{
for(let arr of [live,pick]){let a=arr.flat(Infinity).filter(Boolean);arr.length=0;arr.push(...a)}
const on=(n,c)=>iff('#night',n,c),stage=(n,c)=>iff('#phase',n,c),entry='tp @a 40.5 40 33.5 180 5'
F.init.push(set('#night',0),set('#finished',0))
const invite=menu('夜班档案 · 全队同行 / 预约暂停',[['被遗忘的网吧',401],['历史博物馆',402],['曹记地窖',403],['午夜机场',404]])
F.phone.push(at(16,invite),iff('#finished',1,invite))
F['step/16'].push(say('手机新增「夜班档案」 · 随时退出，进度保留。'))
F['last/396'].push(say('夜班仍在营业。手机可补完伙伴故事。'))
const exitMenu=menu('夜班档案',[['回入口',410],['返回城市',411]])
fn('backstreet',set('#night',0),'kill @e[tag=nightprop]','tp @a 40.5 64 26.5 180 0',sound('block.iron_door.open'))
action(410,'if score #night af matches 1..',entry)
action(411,'if score #night af matches 1..',cmd('backstreet'))
F.safe.push(on('1..','tp @s 40.5 40 33.5 180 5'))
const isNight='if score #night af matches 1..'
for(let i=0;i<live.length;i++){
 let l=live[i]
 if(typeof l!=='string')continue
 if(l.includes('af:phone')||l.includes('af:safe')||l.includes('#clock')||l.includes('#exam')||l.includes('#oven')||l.includes('af:hud'))live[i]=on(0,l)
}
live.unshift('execute as @a[scores={af_tel=1..}] '+isNight+' run '+exitMenu)
let blocks=[],keys=[],hints=[]
const fill=(x,z,X,Z,b,y=40,Y=y)=>'fill '+[x,y,z,X,Y,Z,b].join(' ')
const tile=(x,z,b,y=40)=>fill(x,z,x,z,b,y)
const gate=fill(39,23,41,23,'air',40,43)
const node=(key,x,z,label,b,...a)=>{
 blocks.push(tile(x,z,b),'summon interaction '+(x+.5)+' 40 '+(z+.5)+' {Tags:["af_prop","nightprop","af_'+key+'"],width:1.24f,height:1.7f,response:1b}',
 'summon text_display '+(x+.5)+' 41.7 '+(z+.5)+' {Tags:["nightprop"],billboard:"center",alignment:"center",text:'+JSON.stringify(J(txt(label,'yellow')))+'}')
 fn('night/'+key,a)
 F.interact.unshift('execute if entity @s[tag=af_'+key+'] on target at @s run function af:night/'+key)
}
const phase=n=>set('#phase',n),hint=(n,t)=>hints.push(stage(n,hud(t)))
const advance=(n,t)=>[phase(n),sound('block.amethyst_block.chime'),say(t)]
const setup=(i,name,wall,floor,trim)=>{
 const save='#save'+i
 F.init.push(set(save,0),set('#done'+i,0))
 action(400+i,'if score #night af matches 0',at(16,cmd('access/'+i)),iff('#finished',1,cmd('access/'+i)))
 fn('access/'+i,iff('#done'+i,1,say('档案已归还。','@s')),iff('#done'+i,0,cmd('enter/'+i)))
 fn('enter/'+i,set('#night',i),'scoreboard players operation #phase af = '+save+' af',cmd('room/'+i),entry,title(name,'右键黄字物件 · 手机退出'))
 fn('room/'+i,'kill @e[tag=nightprop]',fill(30,14,50,35,wall,39,45),fill(31,15,49,34,'air',40,44),fill(31,15,49,34,floor,39),
 fill(31,23,49,23,trim,40,44),fill(39,23,41,23,'iron_bars',40,43),stage('3..',gate),
 [32,40,48].flatMap(x=>[17,21,26,32].map(z=>tile(x,z,'sea_lantern',44))),
 [35,45].flatMap(x=>[19,29].map(z=>fill(x,z,x,z,trim,40,44))),blocks)
 F.safe.push(on(i,'execute unless entity @e[tag=nightprop] run '+cmd('room/'+i)))
 fn('guide/'+i,'scoreboard players operation '+save+' af = #phase af',hints)
 live.push(on(i,cmd('guide/'+i)))
 fn('reward/'+i,set('#done'+i,1),cmd('backstreet'),unlock('night'+i,name))
 blocks=[];hints=[]
}
const choose=(id,i,n,x,z,...a)=>action(id,'if score #night af matches '+i+' if score #phase af matches '+n+' if entity @s[x='+(x+.5)+',y=40,z='+(z+.5)+',distance=..5]',a)
node('invoice',32,30,'包夜小票','lectern',set('#receipt',1),say('周四 19:26 · 只收了一台机的钱。背面写着「另一台给寿星」。'))
node('birthday',48,26,'没点的蜡烛','cake',set('#cake',1),say('蛋糕盒底有两枚游戏币。刻字「寿星先选，客人跟上」。'))
node('boot',40,25,'双人机 · 电源','jukebox',stage(0,cmd('bootcheck')),stage('1..2',say('先按寿星的蓝键，再按来客的红键。')))
fn('bootcheck',say('需要找到小票和蛋糕里的硬币。'), 'execute if score #cake af matches 1 if score #receipt af matches 1 run function af:powerup')
fn('powerup',advance(1,'蓝机亮了。红机显示「等待另一位玩家」。'),tile(34,26,'sea_lantern',39))
node('bluekey',34,26,'寿星 · 蓝','blue_concrete',stage(1,cmd('bluego')))
fn('bluego',advance(2,'另一位可以接手了。'),tile(46,30,'sea_lantern',39))
node('redkey',46,30,'来客 · 红','red_concrete',stage(1,say('有人把客人的启动键按得比寿星还快。')),stage(2,cmd('redgo')))
fn('redgo',gate,advance(3,'隔间打开了。陈嘉乐把第二台机的键盘接到了第一台。'))
blocks.push(fill(32,16,48,16,'dark_oak_planks'),[34,37,43,46].map(x=>tile(x,16,'black_concrete',41)),tile(39,19,'spruce_stairs'),tile(41,19,'spruce_stairs'))
node('recording',40,17,'七年前 · 回放','ender_chest',stage(3,menu('陈嘉乐一人操作两个角色。第二个一直在给你挡子弹。',[['接过手柄',420],['保存他的双人纪录',421]])))
choose(420,1,3,40,17,inc('#trust'),set('#pad',1),cmd('reward/1'),line('陈嘉乐','你终于动了一下。我还以为手柄坏了。'))
choose(421,1,3,40,17,set('#pad',2),cmd('reward/1'),line('陈嘉乐','别上传。两只手玩，算作弊吧。'))
hint(0,'找小票和蛋糕，再启动双人机');hint(1,'先按寿星的蓝键');hint(2,'再按来客的红键');hint(3,'穿过铁门 · 右键七年前的回放')
setup(1,'借出去的东西','deepslate_tiles','dark_oak_planks','cyan_terracotta')
F['last/238'].unshift(iff('#pad',1,say('二号手柄震了一下。')),iff('#pad',2,say('旧纪录多了一行小字。玩家二，陈嘉乐的左手。')))

for(let [i,x,z,t,b] of [[0,47,30,'独立宣言','lectern'],[1,33,27,'巴士底狱','chiseled_stone_bricks'],[2,40,25,'拿破仑加冕','gold_block']]){
 blocks.push(fill(x-1,z-1,x+1,z-1,'quartz_pillar',40,42),tile(x,z-1,'lantern',43))
 node('exhibit'+i,x,z,t,b,'execute if score #phase af matches 0..2 unless score #phase af matches '+i+' run function af:wrongyear',stage(i,cmd('year/'+i)))
 fn('year/'+i,advance(i+1,t+' · '+[1776,1789,1804][i]),tile(x,z,'emerald_block',39),i===2?gate:null)
}
fn('wrongyear',phase(0),sound('block.anvil.land'),say('展柜复位。万学斌在窗上呵了口气，写下 1776 → 1789 → 1804。'))
blocks.push(fill(32,16,48,16,'bookshelf',40,43),fill(36,19,44,19,'dark_oak_slab'))
node('examcopy',43,18,'原卷 · 透光','sea_lantern',stage(3,cmd('trace')))
fn('trace',advance(4,'你名字下面还有一行压痕。万学斌替你申请了补考。'))
node('ink',36,18,'复写纸','black_wool',stage(3,say('先透光看看原卷。')),stage(4,menu('篡改的地方是签名。谁来解释？',[['我们一起去',422],['我自己去',423]])))
choose(422,2,4,36,18,set('#partner',1),inc('#history',2),cmd('reward/2'),line('万学斌','这次我坐你旁边。别看我答案。'))
choose(423,2,4,36,18,inc('#trust'),cmd('reward/2'),line('万学斌','行。门口给你留盏灯。'))
hint('0..2','按发生顺序右键三件展品');hint(3,'档案室 · 找原卷');hint(4,'对照复写纸')
setup(2,'历史的另一面','bricks','birch_planks','quartz_bricks')
F['tap/131'].push(iff('#partner',1,inc('#exam',160)))
blocks.push(fill(32,24,32,33,'packed_ice',40,42),fill(48,24,48,33,'blue_ice',40,42),fill(34,27,46,27,'cut_copper',39),fill(40,25,40,31,'cut_copper',39),fill(33,16,47,16,'barrel',40,42))
for(let [i,x,z,t] of [[0,34,27,'海水'],[1,40,31,'回流'],[2,46,27,'制冷']]){
 node('valve'+i,x,z,t,'copper_block',stage('0..2',cmd('turn/'+i)))
 fn('turn/'+i,'scoreboard players operation #flip af = #v'+i+' af',iff('#flip',0,set('#v'+i,1)),iff('#flip',1,set('#v'+i,0)),cmd('dials'))
 F.init.push(set('#v'+i,0))
}
fn('dials',...[0,1,2].flatMap((i)=>[0,1].map(k=>iff('#v'+i,k,tile([34,40,46][i],[27,31,27][i],k?'lime_concrete':'red_concrete',41)))),sound('block.piston.extend'))
node('thermo',40,25,'试压 · 绿开红关','blast_furnace',stage(0,cmd('pressure')),stage(1,cmd('freeze')))
fn('pressure',say('冲洗时只开海水与回流。'),'execute if score #v0 af matches 1 if score #v1 af matches 1 if score #v2 af matches 0 run function af:flush')
fn('flush',advance(1,'盐垢脱落。关海水，保持回流，再开制冷。'),fill(34,27,46,27,'prismarine',39))
fn('freeze',say('冷却时只开回流与制冷。'),'execute if score #v0 af matches 0 if score #v1 af matches 1 if score #v2 af matches 1 run function af:iced')
fn('iced',gate,advance(3,'冰墙后传来收银机的声音。'))
node('crate',40,18,'六号桌 · 停供单','chest',stage(3,menu('供货人签名是曹子。最后一箱冰只能保住一样东西。',[['今晚的食材',424],['生日那天的录音',425]])))
choose(424,3,3,40,18,inc('#cash',100),cmd('reward/3'),line('曹子','这一百是送货费。别又拿去买花。'))
choose(425,3,3,40,18,inc('#trust'),set('#tape',1),cmd('reward/3'),line('曹子','听仔细，第六个唱生日歌的人是电话里的你。'))
hint(0,'只开海水和回流 · 右键试压');hint(1,'只开回流和制冷 · 再次试压');hint(3,'进库房查六号桌停供单')
setup(3,'今晚还有生蚝吗','dark_prismarine','polished_deepslate','waxed_cut_copper')
F['room/3'].push(cmd('dials'))
F['last/198'].push(iff('#tape',1,line('风味人','我跟着录音，把那年断掉的最后一句唱完了。')))
blocks.push(fill(31,28,49,28,'yellow_concrete',39),fill(31,25,49,25,'yellow_concrete',39),
 fill(35,28,36,28,'black_wool',39),fill(44,25,45,25,'black_wool',39),
 fill(32,31,34,31,'quartz_block'),fill(46,31,48,31,'quartz_block'),fill(37,20,43,20,'smooth_stone_slab'),
 fill(31,15,49,15,'tinted_glass',41,43),fill(31,16,49,16,'sea_lantern',43))
node('uniform',33,31,'夜班背心','loom',stage(0,cmd('disguise')))
fn('disguise',advance(1,'背心口袋里有张便条。黄线报警，黑毯是盲区。'))
node('scanner',47,31,'值班表','daylight_detector',say('扫描线左侧有货车遮挡，第二道在右侧。别踩黄线。'))
node('badge',40,24,'查验工牌','lodestone',stage(0,say('先去入口左侧取背心。')),stage(1,cmd('admit')))
fn('admit',gate,advance(3,'通行。上一个用这张工牌的人，七年前从未签退。'))
node('parcel',40,17,'无人认领 · 航班 327','barrel',stage(3,menu('箱子里是你七年前没寄出的生日礼物。',[['补寄给嘉乐',426],['交失物招领',427]])))
choose(426,4,3,40,17,inc('#trust'),cmd('reward/4'),line('陈嘉乐','手套收到了。现在我骑车不冻手了。'))
choose(427,4,3,40,17,inc('#credit',2),cmd('reward/4'),line('梅','下次记得写地址。好朋友三个字不够。'))
hint(0,'左侧柜台取背心 · 黄线报警');hint(1,'从黑毯穿过两道黄线，到工牌机');hint(3,'进库房查无人认领的包裹')
setup(4,'午夜机场','light_gray_concrete','polished_andesite','smooth_quartz')
fn('alarm','tp @s 40.5 40 33.5 180 5',sound('block.note_block.bass'),say('触发警报 · 从黑毯过线，别跳过黄线。','@s'))
for(let [z,l,r] of [[28,35,36],[25,44,45]])for(let [x,end] of [[31,l-1],[r+1,49]])live.push(on(4,stage('0..1','execute as @a[x='+x+',y=40,z='+z+',dx='+(end-x)+',dy=4,dz=0] run function af:alarm')))
F['room/3'].push(stage('1..',fill(34,27,46,27,'prismarine',39)))
F['room/1'].push(stage('1..',tile(34,26,'sea_lantern',39)),stage('2..',tile(46,30,'sea_lantern',39)))

for(let i=0;i<pick.length;i++)if(typeof pick[i]==='string'&&pick[i].startsWith('execute ')&&!/matches (?:4[12]\d|82|83) /.test(pick[i]))pick[i]=on(0,pick[i])
require('./snow.cjs')({F,fn,live,cmd,action,choose,node,setup,hint,phase,stage,on,advance,gate,tile,fill,inc,set,iff,at,menu,say,line,title,unlock,sound,J,txt,score,dist,decor:(i,...a)=>F['room/'+i].push(...a)})
}