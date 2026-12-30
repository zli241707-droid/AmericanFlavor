module.exports=({F,fn,live,cmd,action,choose,node,setup,hint,phase,stage,on,advance,gate,tile,fill,inc,set,iff,at,menu,say,line,title,unlock,sound,J,txt,score,dist,decor})=>{
const sub=(k,n=1)=>'scoreboard players remove #'+k+' af '+n
let serial=0;const when=(p,...a)=>{const k='snow/event'+(++serial);fn(k,a);return stage(p,cmd(k))}
const transition=(i,...a)=>[set('#done'+i,1),set('#trip',i+1),cmd('enter/'+(i+1)),...a]
F.init.push(set('#trip',5),set('#fund',360),set('#loan',0),set('#inflation',0),set('#patience',4),set('#days',6),set('#limit',0),set('#stress',0),set('#chill',0))
const mac='if score #q af matches 8 if entity '+dist('pc',6)
const files=[['我的天津职业学院','选修课《怎样把下次换算成日期》退课失败。'],['美国独立战争最终版.pptx','第 1 页 · 起因。第 2 页 · 陈嘉乐来电。'],['美国独立战争最终版2.pptx','已将来电设为静音。'],['北海道攻略（曹子整理）','新千岁落地，札幌换车，小樽看海。别反着买。'],['陈嘉乐欠款处理方案','回电前先打开第二份演示文稿。'],['七年爵士学习成果','巡演试音谱 · 低、高、中。'],['广州巡演行程表','七月十四出发。月底，替曹子搬酒。'],['杭州紧急学术交流','会议人数 2。主办方要求不要带萨克斯。'],['日本签证根本没必要办.pdf','十二月初签署，有效期至收到邀请。'],['日本签证最高档加急付款成功.pdf','十二月底。收件箱已自动归入「特殊情况」。'],['以后一定会还.xlsx','当前文件存在循环引用。']]
F['use/7'].push(menu('macOS  ·  Dock',[['访达',500],['日历',506],['钱包',503],['地图',504]]))
action(500,mac,menu('Macintosh HD   1 / 2',[...files.slice(0,6).map(([n],i)=>[n,510+i]),['下一页',501]]))
action(501,mac,menu('Macintosh HD   2 / 2',[...files.slice(6).map(([n],i)=>[n,516+i]),['上一页',500]]))
files.forEach(([n,t],i)=>action(510+i,mac,say(t,'@s'),menu(n,[['访达',500],['国服登录',21]])))
action(503,mac,cmd('account'));action(504,mac,cmd('map'));action(506,mac,say('十二月 CZW 放假 · 一月曹子放假 · 七月底别再排演出','@s'))
F.account.push('tellraw @s '+J(['',txt('小瑶绪应收 '),score('loan'),txt('  承诺通胀 '),score('inflation'),txt('  曹子耐心 '),score('patience')]),menu('旅行账单',[['偿还 60',530],['以后一定还',531]]))
action(530,'if score #loan af matches 60..',iff('#cash','..59',say('余额不够。先去曹记上班。','@s')),iff('#cash','60..',cmd('repaytrip')))
fn('repaytrip',sub('cash',60),sub('loan',60),inc('#credit'),cmd('account'))
fn('devalue',inc('#inflation'),sub('patience'),iff('#inflation',3,unlock('crash','美国风味次贷危机')))
action(531,'if score #loan af matches 1..',iff('#inflation','3..',say('小瑶绪已关闭口头支付。','@s')),iff('#inflation','..2',cmd('devalue')))
F['tap/105'].push(cmd('devalue'))
F['step/16'].push(say('曹子 · 日本签证办了吗？  手机 → 北海道没有回程票'))
const trip=menu('CZW  /  全队共同回忆',[['北海道没有回程票',405]])
F.phone.push(at(16,trip),iff('#finished',1,trip))
const paths=['北海道没有回程票','出发前 48 小时','七月底一定见','最后一瓶精酿']
function room(i,w,f,t){
 setup(i,paths[i-5],w,f,t)
 F['tap/'+(400+i)]=i===5?[at(16,cmd('snowtrip')),iff('#finished',1,cmd('snowtrip'))]:[say('从手机进入北海道篇。','@s')]
}
fn('snowtrip',...[5,6,7,8].map(i=>iff('#trip',i,cmd('access/'+i))),iff('#trip',9,say('这次，你来过了。','@s')))
node('passport',33,31,'护照 · 出入境','lectern',when(0,advance(1,'CZW  不想出钱。反正不去第三次了。'),title('第二次入境','上次说的也是最后一次。'),unlock('twice','最后一次（第二次）')))
node('paper',47,30,'流水 · 盖章原件','cartography_table',when(1,advance(2,'流水齐了。去柜台选办理档位，距离起飞六天。')))
node('visa',40,25,'最后一个工作日','bell',stage('0..1',say('审核官  缺原件。朋友圈截图不算流水。')),stage(2,menu('旅行金 360 · 普通需七天，加急一天',[['普通 40',540],['最高档加急 120',541],['拖到最后',542],['假装忘记',543]])))
choose(540,5,2,40,25,stage(2,say('遇节假日。取左边复印件可缩短两天。')),set('#copy',1))
node('copier',32,26,'自助复印','iron_block',stage(2,iff('#copy',1,cmd('normal'))))
fn('normal',sub('fund',40),set('#days',1),gate,advance(3,'赶在下班前拿到签证。隔壁是行程沙盘。'))
choose(541,5,2,40,25,sub('fund',120),set('#days',5),gate,advance(3,'曹子  你不是说贵吗？   CZW  这次情况比较特殊。'),unlock('fast','最高档加急'))
for(let id of [542,543])choose(id,5,2,40,25,set('#days',1),set('#copy',0),sub('patience'),say('明天登机。只剩加急窗口。'))
F['night/copier']=['execute if score #phase af matches 2 if score #days af matches 6 if score #copy af matches 1 run function af:normal',iff('#days',1,say('复印窗口关闭。'))]
const route=(i,start,labels,complete)=>{
 for(let [j,x] of [33,40,47].entries()){
 let key='stop'+i+j
 node(key,x,18,labels[i===8?[2,0,1][j]:j],['light_blue_concrete','green_concrete','orange_concrete'][j],stage(start+'..'+(start+2),cmd('check/'+key)))
 fn('check/'+key,'execute unless score #phase af matches '+(start+j)+' run '+say('末班车错过了。从机场重排，先换车再看海。'),'execute unless score #phase af matches '+(start+j)+' run '+phase(start),stage(start+j,cmd('ok/'+key)))
 fn('ok/'+key,j===2?complete:advance(start+j+1,j?'下一站去看海。':'先去札幌换车。'))
 }}
route(5,3,['新千岁机场','札幌车站','小樽海港'],transition(5,set('#limit',960),unlock('gone','签证下来了，人没了'),say('同行人取消了。48 秒内处理双人预订。')))
hint(0,'曹子说一月放假 · 先翻左边护照');hint(1,'右侧取银行流水');hint(2,'右键柜台铃铛 · 选择办理方式');hint('3..5','曹子的攻略 · 机场 → 换车 → 看海')
room(5,'white_concrete','smooth_quartz','blue_terracotta')
decor(5,fill(36,25,39,25,'smooth_quartz'),fill(41,25,44,25,'smooth_quartz'),fill(33,19,47,19,'blue_wool',39))
node('hotel',33,29,'双人客房','red_wool',stage(0,menu('房费不退。多的早餐呢？',[['打包给司机',544],['自己吃两份',545]])))
choose(544,6,0,33,29,inc('#credit'),advance(1,'司机替你把温泉票送到了车站。'))
choose(545,6,0,33,29,unlock('pair','一个人的情侣套餐'),advance(1,'两份都是半熟蛋。去车站找温泉票。'))
node('onsen',47,26,'温泉联票','blue_ice',when(1,gate,advance(3,'两张票，一人泡两回。去便利店给曹子打电话。')))
node('mart',40,17,'便利店 · 公用电话','jukebox',stage(3,menu('曹子   你在哪？',[['日本。又缺个攻略',546],['对不起，我没等你',547]])))
choose(546,6,3,40,17,cmd('devalue'),transition(6,unlock('guide','战略性想念'),line('曹子','我一月才放假。你十二月就到了。')))
choose(547,6,3,40,17,inc('#patience'),transition(6,line('曹子','七月底，回来喝一杯？')))
live.push(on(6,iff('#limit','1..',sub('limit'))),on(6,iff('#limit',0,cmd('expired'))))
fn('expired',set('#limit',960),phase(0),fill(39,23,41,23,'iron_bars',40,43),'tp @a 40.5 40 33.5 180 0',say('航班关闭。重试，已领信用不重复发放。'))
F['tap/544'][0]='execute unless score #driver af matches 1 run '+inc('#credit')
F['tap/544'].push(set('#driver',1))
hint(0,'左侧客房 · 处理多出来的早餐');hint(1,'右侧蓝冰 · 取温泉票');hint(3,'穿过门，到便利店打电话')
room(6,'dark_oak_planks','birch_planks','red_terracotta')
decor(6,fill(32,26,34,28,'white_wool'),fill(43,28,48,31,'blue_ice',39),fill(33,16,47,16,'bookshelf',40,42),fill(33,16,47,16,'orange_concrete',43))
F['guide/6'].push('title @a actionbar '+J(['',txt('剩余刻 '),score('limit'),txt('   客房 → 温泉 → 电话')]))


node('gift',33,30,'曹子 · 生日礼物','pink_shulker_box',when(0,advance(1,'CZW  七月底必须见。  曹子拿出了预订本。')))
const beers=['天涯共此时 IPA','七月底一定见','广州巡演纪念版','杭州特别限定','北海道白色恋鸽','马上到皇家世涛','未履行承诺酸啤']
for(let j=0;j<7;j++){
 let x=34+2*j,b=['orange','green','red','purple','white','brown','pink'][j]+'_stained_glass'
 node('beer'+j,x,26,beers[j],b,when(1,set('#beer',j),tile(47,31,b,41),advance(2,'冷藏完成。右边冰箱确认取货人。')))
}
node('fridge',47,31,'冰箱 · 七月底','iron_block',when(2,gate,advance(3,'CZW  广州巡演结束，爬也爬回来。'),title('距聚会两天','舞台试音 · 低、高、中')))
for(let [j,x] of [33,47,40].entries()){
 node('jazz'+j,x,20,['低','高','中'][j],'note_block',stage('3..5',cmd('note/'+j)))
 fn('note/'+j,sound('block.note_block.harp',[.6,1.5,1][j]),'execute unless score #phase af matches '+(3+j)+' run '+phase(3),stage(3+j,phase(4+j)))
}
node('train',40,16,'广州南 · 改签','powered_rail',stage(6,menu('杭州临时会议。精酿呢？',[['回曹记',548],['先替我存着',549]])))
choose(548,7,6,40,16,set('#away',0),inc('#patience'),transition(7,unlock('back','这次真的回来了')))
choose(549,7,6,40,16,set('#away',1),cmd('devalue'),phase(7),set('#race',300),title('杭州有引力','追上金色线路 · 跑回入口金砖'),tile(40,33,'gold_block',39),'effect give @a speed 15 1 true')
live.push(on(7,stage(7,sub('race'))),on(7,stage(7,'execute if entity @a[x=40,y=40,z=33,dx=0,dy=2,dz=0] run function af:catchtrain')),on(7,stage(7,iff('#race','..0',cmd('missedtrain')))))
fn('catchtrain',inc('#patience'),transition(7,say('检票口，他回过头。曹子，等我回来喝酒。')))
fn('missedtrain',transition(7,say('车开了。冰箱里一瓶也没少。')))
hint(0,'切到曹子视角 · 先包装生日礼物');hint(1,'右键挑一瓶精酿');hint(2,'找冰箱 · 确认冷藏');hint('3..5','穿过门 · 低、高、中');hint(6,'到广州南站决定去向');hint(7,'跑回入口金砖')
room(7,'bricks','spruce_planks','black_concrete')
decor(7,fill(32,18,48,18,'red_carpet'),fill(39,24,41,32,'yellow_concrete',39),stage(7,tile(40,33,'gold_block',39)),...beers.map((_,j)=>iff('#beer',j,tile(47,31,['orange','green','red','purple','white','brown','pink'][j]+'_stained_glass',41))))
F['tap/410']=[on('..6','tp @a 40.5 40 33.5 180 5'),on(7,stage('..6','tp @a 40.5 40 33.5 180 5')),on(8,'tp @a 40.5 40 33.5 180 5')]
node('bank',33,30,'小瑶绪 · 全包？','gold_block',stage(0,menu('以后慢慢还。陈嘉乐忽然上线了。',[['借 180',550],['自付 180',551]])))
choose(550,8,0,33,30,inc('#loan',180),unlock('sponsor','小瑶绪全包'),iff('#debt','1..',unlock('two','陈嘉乐并不孤独')),advance(1,'陈嘉乐  慢慢还？这话我听着耳熟。'))
choose(551,8,0,33,30,sub('fund',180),advance(1,'旅行金扣除 180。去翻七月底的聊天记录。'))
node('chatlog',47,30,'承诺审判 · 七月底','lectern',stage(1,menu('广州那晚，你兑现约定了吗？',[['回曹记了',552],['改签杭州',553]])))
for(let j=0;j<2;j++)choose(552+j,8,1,47,30,iff('#away',1-j,cmd('pigeon')),iff('#away',j,cmd('silence')))
fn('pigeon',inc('#stress'),'summon chicken 44 40 29 {Tags:["nightprop"],Silent:1b}',say('曹子  我问的是你去了哪，不是你说过要去哪。'))
fn('silence',gate,advance(3,'消息已送达。没有回复。自己安排行程吧。'),fill(33,19,47,19,'snow_block',39))
route(8,3,['札幌车站','小樽海港','新千岁机场'],advance(6,'曹子  如果北海道明天消失，你还会说想我吗？'))
node('lastcall',40,21,'曹子 · 最后一瓶','barrel',stage(6,menu('今天找我，到底有什么事？',[['讲北海道历史',554],['关机，留下来',555]])))
choose(554,8,6,40,21,cmd('finishsnow'),line('曹子','你知道那么多年份，偏偏忘了七月底。'))
choose(555,8,6,40,21,advance(7,'把带来的袋子放在桌边，坐到他对面。'),sound('block.bell.use'))
node('bag51',34,21,'纸袋 · 今年我买','brown_wool',when(7,tile(39,22,'brewing_stand',41),tile(41,22,'brewing_stand',41),advance(8,'曹子  去年那几瓶？早喝完了。')))
node('seat51',46,21,'拉开椅子','spruce_stairs',stage(8,cmd('toast')))
fn('toast',inc('#patience',2),inc('#trust'),unlock('nothing','今天没有别的事'),cmd('finishsnow'),line('CZW','所以这次我买了。'),set('#after',1))
fn('finishsnow',set('#trip',9),set('#done8',1),cmd('backstreet'))
live.push(iff('#after','1..159',inc('#after')),iff('#after',55,line('陈嘉乐','钱呢？')),iff('#after',110,title('北海道没有回程票','有些人走到朋友面前，花了七年。')[2]))
hint(0,'金色柜台 · 阅读全包条款');hint(1,'右侧聊天记录 · 辨认自己的承诺');hint('3..5','沿雪路 · 落地、换车、看海');hint(6,'桌旁的木桶 · 回答曹子');hint(7,'左边拿纸袋');hint(8,'右边拉开椅子')
room(8,'dark_oak_planks','polished_andesite','spruce_planks')
F['enter/8'].push('effect clear @a speed',say('四次问候。曹子预测：北海道咨询概率 99.97%。'))
decor(8,fill(32,16,48,16,'barrel',40,42),fill(39,22,41,22,'dark_oak_planks'),stage('3..',fill(33,19,47,19,'snow_block',39)),'summon villager 38.5 40 21.5 {Tags:["nightprop"],NoAI:1b,Invulnerable:1b,Silent:1b,CustomNameVisible:1b,CustomName:\'{"text":"曹子"}\'}')
// Timed customs challenge and physical return to the restaurant.
F['guide/6'].pop()
F['guide/6'].push(set('#hz',20),'scoreboard players operation #secs af = #limit af',inc('#secs',19),'scoreboard players operation #secs af /= #hz af','title @a actionbar '+J(['',score('secs'),txt(' 秒   客房 → 温泉 → 电话')]))
F['night/paper'].unshift(stage(1,cmd('deadline')))
fn('deadline',set('#deadline',800),set('#copy',0),title('审核官 · 最后一个工作日','40 秒内完成办理并排好三站路线'))
F['guide/5'].push(stage('2..5',sub('deadline')),stage('2..5',iff('#deadline',200,say('审核官  还有十秒，下一班就是明年。'))),stage('2..5',iff('#deadline','..0',cmd('reopen'))))
fn('reopen',phase(1),set('#copy',0),set('#fund',360),set('#days',6),fill(39,23,41,23,'iron_bars',40,43),'tp @a 40.5 40 33.5 180 0',title('节假日暂停受理','已退费 · 重取银行流水后补办'))
F['room/5'].push('summon villager 38.5 41 25.5 {Tags:["nightprop"],NoAI:1b,Silent:1b,Invulnerable:1b,CustomNameVisible:1b,CustomName:\'{"text":"审核官 · 最后一个工作日"}\',VillagerData:{profession:"minecraft:librarian",level:4,type:"minecraft:snow"}}')
F['guide/7'].push(stage(7,'particle minecraft:end_rod 40.5 41 33.5 .3 .6 .3 .01 5 force'))
F['room/8'].push(stage(8,tile(39,22,'brewing_stand',41)),stage(8,tile(41,22,'brewing_stand',41)))
F['guide/8'].push(stage('6..8','particle minecraft:snowflake 40 43 18 5 .1 2 .01 4 force'))
F.toast=[inc('#patience',2),inc('#trust'),unlock('nothing','今天没有别的事'),cmd('finishsnow'),'tp @a 21.5 64 36.5 0 8',sound('block.bell.use'),line('CZW','所以这次我买了。'),'execute if score #done3 af matches 1 if score #patience af matches 5.. run function af:december']
fn('december',set('#after',1),set('#winter',1),title('北海道没有下雪','十二月 · 曹记生蚝'),say('曹子  你今天来，真的没别的事？'))
live.push(iff('#after','1..108','particle minecraft:snowflake 21 68 34 4 .2 1 .02 6 force'),iff('#after',109,'title @a subtitle '+J(txt('有些人走到朋友面前，花了七年。'))))
F['tap/405'].unshift(iff('#trip',5,say('架空故事 · 本篇人物与旅行规则均为虚构。')))
F['tap/530'].push(iff('#loan',0,line('小瑶绪','收到了。下次一起攒够了再走。')))
F.account.push('tellraw @s '+J(['',txt('旅行金 '),score('fund'),txt('  友情欠账 '),score('broken'),txt('  催收等级 '),score('delay')]))
F['night/fridge'].unshift(...beers.map((t,j)=>iff('#beer',j,say('已存入 · '+t))))
F['night/train'].unshift(stage(6,unlock('tour','广州有巡演')))
F['tap/549'].push(unlock('magnet','杭州有引力'),unlock('july','七月底一定见'))
F['tap/550'].push(iff('#debt','1..',unlock('later','以后慢慢还')))
F['tap/546'].push(unlock('again','北海道复活赛'))
require('./journey.cjs')({F,fn,live,cmd,action,choose,on,stage,advance,inc,set,iff,at,menu,say,line,title,unlock,sound,J,txt,score,dist,files,beers,mac,sub})
}