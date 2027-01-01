module.exports=({F,dialogue,live,pick,fn,cmd,menu,say,when,go,at,iff,set,inc,title,sound,dist,txt,J})=>{
// Keep server timing for navigation, but only panel packets carry speech.
let serial=0
const line=(a,b)=>{
 if(['美国风味人','风味人','CZW'].includes(a))a='Okie'
 const id=++serial
 dialogue.set('talk/'+id,{who:a,body:b})
 fn('talk/'+id,'data modify storage af:phone history prepend value '+J(a+'  '+b),'data remove storage af:phone history[24]',set('#speech',id),set('#frame',0))
 F.messages.push(iff('#speech',id,say(a+'  '+b,'@s')))
 return cmd('talk/'+id)
}
live.push(iff('#speech','1..',inc('#frame')),iff('#frame',58,set('#speech',0)))
F.init.push(set('#speech',0),'data modify storage af:phone history set value []')
for(let i=0;i<28;i++)F['nav/'+i]=F['nav/'+i].map(l=>l.includes('actionbar')?iff('#speech',0,l):l)
const sub=(t,c)=>iff('#sub',t,c)
const action=(id,c,...a)=>{fn('tap/'+id,a);pick.push('execute if score @s af_pick matches '+id+(c?' '+c:'')+' run function af:tap/'+id)}
const near=(k,q=16)=>'if score #old af matches '+q+' if entity '+dist(k,6)
const score=name=>({score:{name:'#'+name,objective:'af'}})
const pay=(n)=>['scoreboard players remove #cash af '+n,'scoreboard players remove #debt af '+n,inc('#paid',n),inc('#trust'),sound('block.amethyst_block.chime'),cmd('account')]
const subpick=(n,s,k,...a)=>action(n,near(k)+' if score #sub af matches '+s,...a)
const unlock=(id,name)=>{fn('award/'+id,'tellraw @a '+J(txt('✦  '+name,'gold')),set('#a'+id,1));return 'execute unless score #a'+id+' af matches 1 run function af:award/'+id}
F.init.push(...['cash','paid','sub','late','clock','order','cancel','finish','wan','history','delay','credit'].map(n=>set('#'+n,0)),set('#debt',300),set('#ego',60),'time set 13400')
F.join=F.join.filter(l=>!l.startsWith('tellraw')&&!l.endsWith('af:hint'))
F.safe[0]=at(0,'tp @s 22.5 65 36.5 21 19')
F.safe[16]=at(16,'tp @s 66.5 64 26.5 90 0')
F.safe[27]=at(27,'tp @s 21.5 65 36.5 0 6')
for(let i=0;i<28;i++)F['step/'+i]=F['step/'+i].filter(l=>!l.includes('◆ '))
const cast=[]
for(let x of [19,20,21])for(let z of [40,43]){
 const id=(x-19)*2+(z===43?1:0)
 cast.push('summon item_display '+(x+.5)+' 65.17 '+(z===40?41.45:42.55)+' {Tags:["af_prop","meal","dish'+id+'"],transformation:{scale:[0.42f,0.42f,0.42f],translation:[0f,0f,0f],left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f]},item_display:"fixed",item:{id:"minecraft:bowl",Count:1b}}')
 if(id!==4)cast.push('summon villager '+(x+.5)+' 64.5 '+(z+.5)+' {Tags:["af_prop","guest","seat'+id+'"],Silent:1b,Invulnerable:1b,NoAI:1b,PersistenceRequired:1b,Rotation:['+(z===40?0:180)+'f,0f],VillagerData:{type:"minecraft:plains",profession:"minecraft:'+['cartographer','librarian','farmer','cleric','none','fisherman'][id]+'",level:2}}')
}
fn('cast',cast)
F.props.push(iff('#q','0..26',cmd('cast')))
fn('time/0_1',sound('block.fire.ambient'),'effect give @a blindness 2 0 true')
fn('time/0_56',line('曹子','今天几个人？'))
fn('time/0_122',line('老马','算上风味人，六个。'))
fn('time/0_182',line('曹子','明白。五副碗筷。'),'kill @e[tag=dish4]',set('#ready',1),sound('block.note_block.bit'))
when(0,202,'tp @a 22.5 65 37.3 17 19',menu('陈嘉乐    Okie，到哪了？',[['马上到',100]],'@a'))
fn('first',menu('陈嘉乐    Okie，到哪了？',[['马上到',100]]))
action(100,'if score #old af matches 0 if score #ready af matches 1',go(1),line('风味人','马上到。'),set('#flight',1),unlock('fly','国际航班'))
when(1,34,'tp @a -1.5 64 0.5 90 4',sound('entity.minecart.riding',.5),line('机长','本次航班从天津飞往俄州，距离落地还有十三小时。'))
when(1,97,'effect give @a blindness 4 0 true',title('AMERICAN FLAVOR','爱只在300ms后作数'))
when(1,171,'tp @a 0.5 64 1.5 0 0','time set 9000',set('#flight',0),line('乘务员','欢迎来到俄克拉荷马州。国服延迟 327 毫秒，深表遗憾。'))
F['use/1']=[iff('#flight',0,F['use/1'][0])]
F.phone=F.phone.filter(l=>!l.includes('af:hint')&&!l.includes('通讯录')&&!l.includes('潮汐电台'))
F.phone.push(iff('#q','1..',menu('潮汐   ·   按 T 选择',[['账单',101],['日程',102],['消息',3],['地图',5],['目标',1],['脱困',2],['点歌',80],['信件',6]])))
fn('account','tellraw @s '+J(['',txt('陈嘉乐   借款 300   已还 '),score('paid'),txt('   待还 '),score('debt'),txt('   钱包 ','gold'),score('cash'),txt('   信用 '),score('credit')]),menu('转账给陈嘉乐',[['还 100',103],['结清',104],['下个月',105],['讲历史',106],['已读不回',107]]))
action(101,'',cmd('account'))
action(103,'if score #debt af matches 100..','execute if score #cash af matches ..99 run '+say('余额不足。去曹记接单。','@s'),iff('#cash','100..',cmd('hundred')))
fn('hundred',pay(100))
action(104,'if score #debt af matches 1..','execute if score #cash af < #debt af run '+say('余额不足。完成夜班和演出可结清。','@s'),'execute if score #cash af >= #debt af run function af:full')
fn('full','scoreboard players operation #cash af -= #debt af',set('#debt',0),set('#paid',300),inc('#trust'),cmd('account'))
live.push('execute if score #debt af matches 0 unless score #settled af matches 1 run function af:thanks')
fn('thanks',set('#settled',1),inc('#credit',3),unlock('pay','欠债还钱'),line('陈嘉乐','收到了。周四吃饭？你来就行。'))
for(let n of [105,106,107])action(n,'if score #debt af matches 1.. unless score #remind af matches 1..',inc('#delay'),set('#remind',100),'scoreboard players remove #credit af 1',n===106?[line('风味人','你知道美国独立战争为什么爆发吗？'),set('#retort',57)]:line('陈嘉乐',n===105?'上月的下个月，是今天。':'看见那个已读了。'),iff('#delay','3..',unlock('broke','信用破产')))
live.push(iff('#retort',1,'function af:retort'),...['retort','remind','clock','exam'].map(k=>iff('#'+k,'1..','scoreboard players remove #'+k+' af 1')))
fn('retort',line('陈嘉乐','我知道我为什么要爆发。'))
fn('messages',say('陈嘉乐    Okie，上号。五缺一。还有，钱什么时候还？','@s'),iff('#finish','1..',say('七年前   陈嘉乐    没事，我等你。','@s')))
action(102,'','tellraw @s '+J(['',txt('曹记夜班 · 剩余秒数 '),score('seconds'),txt('   失约 '),score('late')]),menu('给曹子回话',[['马上到',110],['在路上了',111],['刚出门',112],['快了',113],['今天有事',114],['下次一定',115]]))
for(let n=110;n<=115;n++)action(n,'if score #clock af matches 1..',n>=114?[set('#clock',0),set('#cancel',1),line('曹子','谢谢你提前说。我把你那份退了。')]:[set('#promise',n),line('曹子','行。信你这一次。')])
F.hud.push('scoreboard players operation #seconds af = #clock af',set('#rate',20),'scoreboard players operation #seconds af /= #rate af')
live.unshift(iff('#clock',1,cmd('miss')))
fn('miss',inc('#late'),'scoreboard players remove #credit af 2',line('曹子','生蚝凉了。五副碗筷就够了。'),unlock('five','五副碗筷'),'kill @e[tag=dish4]')
F['step/7'].push(line('陈嘉乐','Okie，上号。五缺一。还有，钱什么时候还？'))
fn('letter',go(16),line('陈嘉乐','钱呢？'),set('#clock',3600),say('曹子   夜班留你三分钟。先去上课，来不及就手机取消。'))
F['time/16_65'][0]='title @a times 5 50 10'
fn('time/16_65',title('信用危机','手机 → 账单   /   借款 300'),F['time/16_65'].at(-1),'kill @e[tag=af_mail]')

// Classroom: choices are accepted only in the relevant phase and place.
fn('class',menu('教授   哪件事发生得最早？',[['攻占巴士底狱',121],['美国独立宣言',120],['拿破仑称帝',122]]))
for(let n of [121,122])subpick(n,0,'wan',set('#ego',20),unlock('update','历史更新了'),line('万学斌','你不是历史很厉害吗？'),cmd('class'))
subpick(120,0,'wan',inc('#history'),set('#sub',1),set('#silence',90),'execute as @a[scores={af_cue=6}] run function af:music/clear',line('教授','你昨天还在天津。谁替你在俄州签的到？'))
live.push(iff('#silence','1..','scoreboard players remove #silence af 1'),iff('#silence',43,'function af:mock'),iff('#silence',1,'execute as @a at @s if entity '+dist('wan',9)+' run function af:argue'))
fn('mock','execute as @a at @s if entity '+dist('wan',8)+' run tp @s ~ ~ ~ facing 83.5 65.5 12.5',line('万学斌','就这？Okie，今天历史更新了？'),set('#ego',0))
fn('argue',menu('万学斌    就这？',[['冷静解释',123],['质疑题目',124],['引经据典',125],['听不懂',126],['我跟你爆了',127]]))
for(let n=123;n<=127;n++)action(n,near('wan')+' if score #sub af matches 1 if score #silence af matches 0',set('#sub',2),set('#exam',700),set('#stance',n),n===127?[unlock('rage','我跟你爆了'),sound('entity.lightning_bolt.thunder')]:[iff('#stancePoint',0,inc('#history')),set('#stancePoint',1),line('万学斌',n===126?'那我讲中文。':'那就拿证据说话。')],cmd('quiz'))
fn('quiz',menu('黑板   1789 年的法国，哪张票是伪造的？',[['三级会议',130],['拿破仑加冕礼',131]]))
subpick(130,2,'wan',line('万学斌','你给他提前十五年加了冕。'),sound('entity.generic.hurt'),cmd('quiz'))
// Snapshot a single rising edge per tick. A teammate already on a date has to step off.
const dates=[[82,14,1776,'gold_block','gold'],[86,14,1789,'diamond_block','aqua'],[84,16,1804,'redstone_block','red']]
const zones=dates.map(([x,z])=>'x='+x+',y=64,z='+z+',dx=0,dy=1,dz=0')
const mark=zones.map(box=>'tag @a['+box+'] add af_onDate')
const clearYears=['kill @e[type=text_display,tag=af_year60]','tag @a remove af_onDate']
F.init.push(...clearYears,set('#quizPoint',0),set('#stancePoint',0))
subpick(131,2,'wan',set('#sub',3),iff('#quizPoint',0,inc('#history')),set('#quizPoint',1),set('#exam',650),
 'fill 83 65 1 86 66 1 cracked_stone_bricks',clearYears,mark,
 dates.flatMap(([x,z,year,block,color])=>['setblock '+x+' 63 '+z+' '+block,
  'summon text_display '+(x+.5)+' 64.65 '+(z+.5)+' {Tags:["af_year60"],billboard:"center",text:'+J(J(txt(String(year),color)))+'}']),
 sound('block.glass.break'))
live.push(at(16,sub('3..4','execute if score #night af matches 0 run function af:cross/check')))
fn('cross/check','execute as @a '+zones.map(box=>'unless entity @s['+box+']').join(' ')+' run tag @s remove af_onDate',
 'scoreboard players operation #examStage af = #sub af',
 ...[3,4].flatMap((stage,i)=>[i,1-i,2].map(j=>'execute if score #examStage af matches '+stage+' if score #sub af matches '+stage+
  ' if entity @a[tag=!af_onDate,'+zones[j]+'] run function af:cross/'+(j===i?stage:'miss'))),mark)
fn('cross/miss',set('#examStage',0),'scoreboard players remove #exam af 40',iff('#exam','..1',set('#exam',2)),
 sound('block.fire.extinguish'),sub(3,line('万学斌','先有北美十三州独立，再有法国大革命。')),sub(4,line('万学斌','法国大革命开始时，拿破仑还没加冕。')))
fn('cross/3',set('#sub',4),sound('block.lever.click'))
fn('cross/4',set('#sub',5),set('#exam',0),sound('entity.player.levelup'),cmd('restore'))
fn('restore',clearYears,'fill 83 65 1 86 66 1 green_terracotta','setblock 82 63 14 smooth_quartz','setblock 86 63 14 smooth_quartz','setblock 84 63 16 stripped_spruce_wood')
live.push(iff('#exam',1,cmd('timeout')))
fn('timeout',cmd('restore'),set('#exam',0),set('#sub',1),line('万学斌','下课了。回来找我补考，不扣钱。'))
fn('resolve',menu('万学斌  我认得嘉乐的字。可这日期是后来印的。',[['对不起',132],['接着辩',133],['掀桌',134]]))
for(let n of [132,133,134])subpick(n,5,'wan',set('#wan',n===134?-1:1),set('#sub',6),n===133?unlock('debate','学术交流'):null,line('万学斌',n===134?'行。下次你自己来。':'去东岸档案馆。拿原卷跟值班表对一对。'))
F['click/wan'].push(at(16,cmd('lecture')))
fn('lecture',sub(0,cmd('class')),sub(1,iff('#silence',0,cmd('argue'))),sub(2,cmd('quiz')),sub(5,cmd('resolve')),sub('6..',say('曹记在机场站对面。','@s')))
fn('shift',iff('#clock','1..',cmd('ontime')),set('#clock',0),set('#sub',7),line('曹子','你那帮狐朋狗友，吃光了两箱。'),cmd('stock'))
fn('ontime',inc('#trust'),inc('#credit'),unlock('ontime','奇迹发生了'))
fn('stock',menu('曹子   今晚的货怎么拿？',[['现剥',140],['赊一箱',141]]))
subpick(140,7,'cook',set('#batch',100),set('#sub',8),cmd('fire'))
subpick(141,7,'cook',iff('#credit','..-1',say('曹子   上周的鸽子还挂账呢。请选现剥。','@s')),iff('#credit','0..',cmd('credit')))
fn('credit',set('#batch',150),set('#sub',8),cmd('fire'))
fn('fire',menu('曹子   客人要蒜蓉烤蚝，不要辣。',[['添辣',142],['蒜蓉入炉',143]]))
subpick(142,8,'cook',sound('block.fire.extinguish'),line('曹子','你在江西吃惯了，客人没有。'),cmd('fire'))
subpick(143,8,'cook',set('#sub',9),sound('block.furnace.fire_crackle'),line('曹子','趁热送六号桌。'))
F['click/cook'].push(at(16,cmd('counter')))
fn('counter',...[6,7,8].map((n,i)=>sub(n,cmd(['shift','stock','fire'][i]))),sub(10,cmd('shift')))
F['click/table'].push(at(16,sub(9,cmd('serve'))),at(27,iff('#finish',0,cmd('return'))))
fn('serve','scoreboard players operation #cash af += #batch af',inc('#order'),set('#sub',10),sound('entity.player.burp'),unlock('oyster','曹子的生蚝'),line('曹子','嘉乐那晚来过，没吃就走了。他赶去录你的演出。'),say('夜班结账。手机可转账。可继续接单或去爵士学院。','@s'))
F['use/16']=[sub(10,cmd('audition')),sub('..9',say('先处理历史课和曹记的订单。','@s'))]
fn('audition',line('风味人','我为追姑娘练了七年爵士。嘉乐替我录的第一场，还在吗？'),go(17),cmd('play'))
F['beat/2'].push(inc('#cash',200),unlock('jazz','七年青春'),say('陈晓生   伴奏费 200。后台有原带。把掌声关掉，听听台下谁在说话。'))
fn('use/19',line('小周','录音带塞在活蚝箱里。挑一只还会合壳的，我帮你对货号。'),go(20),cmd('use/20'),menu('小周  货号泡花了。水下那张会员卡能查到寄件人。',[['潜水',71]]))
fn('option/52',sound('block.conduit.activate'),line('录音','嘉乐：三百块不急。你别一见我就躲。'),go(21))
fn('use/21',line('刘长根','嘉乐退学后还来报修，说你每次回信都一样。查查发件箱。'),go(22),cmd('use/22'))
fn('use/22',iff('#wan',1,say('万学斌   补印的签到表也是这台机器发出来的。','@s')),menu('刘长根   谁最先报修了你的账号？',[['曹子',55],['陈嘉乐',56],['招生办',57]]))
fn('win',F.win[0],go(25),title('线路接通了','回公寓，翻过那张合影。'),iff('#late',1,line('曹子','那桌菜，我热了三回。')),F.win.filter(l=>l.includes('bossbar')||l.includes('kill ')||l.includes('stopsound')||l.includes('remove af_')||l.endsWith('run function af:music/clear')||l==='tag @a remove af_battle_audio'))
fn('use/25',menu('爱只在痛苦后作数   七年前嘉乐等你吃饭。你还记得那晚的哪件事？',[['他帮我打完那局',61],['他给我留了一碗面',62]]))
fn('use/26',set('#voting',1),menu('陈嘉乐    周四，一起吃个饭？',[['马上到',63],['我提前去',64]],'@a'))
fn('ending',go(27),title('连接成功','30 ms   /   去机场站对面的曹记，右键六号桌。'),'time set 12500','kill @e[tag=seat5]')
fn('return',set('#finish',1),set('#t',0),'tp @a 21.5 65 37.2 8 16',line('曹子','今天太阳打西边出来了？'))
fn('reply',iff('#finish',0,say('请到曹记六号桌赴约。','@s')),iff('#finish',1,say('七年前   陈嘉乐    没事，我等你。','@s')))
for(let [t,a] of [[60,line('风味人','今天不想让他等了。')],[116,['kill @e[tag=seat0]','time set 14000']],[155,['kill @e[tag=seat1]','time set 15500']],[198,['kill @e[tag=guest]','time set 17800']],[238,[sound('block.note_block.bit'),line('七年前','陈嘉乐   没事，我等你。')]],[312,['effect give @a blindness 4 0 true',title('美国风味','爱只在痛苦后作数'),unlock('here','这次我到了')]],[396,[iff('#debt','1..',line('风味人','转账框里，我第一次没写下次。')),iff('#debt',0,iff('#votes','1..',line('曹子','他让我把钱退你。说你路上要用。'))),iff('#debt',0,iff('#votes','..-1',cmd('friend')))] ]]){
 fn('last/'+t,a);live.push(at(27,iff('#finish',1,iff('#t',t,cmd('last/'+t)))))
}
fn('friend',unlock('friend','我和陈嘉乐是好朋友'),line('陈嘉乐','新消息   在楼下。帮我留门。'))
live.splice(live.findIndex(l=>l.includes('af:time/27_75')),1)
live.push(at(27,iff('#finish',1,iff('#t',310,cmd('time/27_75')))))

const hud=(text)=>iff('#speech',0,'title @a actionbar '+J(txt(text,'gold')))
fn('nav/0',iff('#ready',1,hud('回复「马上到」 · R 重开选项')))
F['nav/1']=F['nav/1'].map(l=>iff('#flight',0,l))
fn('nav/16',...['机场站南侧 · 曹记找曹子','右键曹子 · 采购','右键曹子 · 烹饪','右键六号桌 · 上菜','前往爵士吧 · 右键陈晓生'].map((s,i)=>sub(i+6,hud(s))),
 ...['0..5','6..8','9','10'].map((n,i)=>sub(n,'particle minecraft:end_rod '+['83.5 66.7 12.5','24.5 66.7 41.5','21.5 66.7 39.5','42.5 66.7 12.5'][i]+' 0.08 0.08 0.08 0 1 force @a')))
fn('nav/27',iff('#finish',0,hud('这次我到了 · 机场站南侧曹记六号桌')))
F.init.push(set('#walk',0))
const memories=['14:32   到了没？','15:17   人呢？','16:45   还没出门？','19:26   算了。','19:27   对了，钱呢？','19:28   你落在店里的伞，我拿走了。','◇ 他坐过的位置']
const props=memories.map((msg,i)=>`summon text_display ${i===6?6.5:i%2?9.5:3.5} 56.6 ${i===6?30.5:15.5+6*Math.floor(i/2)} {Tags:["af_echo"],billboard:"center",alignment:"center",background:-13945806,text:'${J(txt(msg,i>=5?'gold':'aqua'))}'}`)
fn('chairs','kill @e[tag=af_echo]',props,'summon interaction 6.5 55 30.5 {Tags:["af_prop","af_echo","af_empty"],width:1.5f,height:2f,response:1b}')
fn('walk',set('#walk',1),cmd('chairs'),'tp @a 6.5 55 11.5 0 0','effect give @a blindness 2 0 true','execute as @a run function af:music/clear',title('我和陈嘉乐是好朋友','沿灯带走到空椅子前'))
fn('chair',menu('最后一条消息，你想怎么回？',[['别等了',152],['伞还在吗',153]]))
F.interact.unshift('execute if entity @s[tag=af_empty] if score #q af matches 25 on target at @s run function af:chair')
for(let id of [61,62]){
 F['option/'+id]=[set('#memory',id),...(id===62?[inc('#trust')]:[]),cmd('walk')]
 action(id+91,'if score #old af matches 25 if score #walk af matches 1 if entity @s[x=6.5,y=55,z=30.5,distance=..5]',set('#walk',0),'kill @e[tag=af_echo]','tp @a 66.5 64 13.5 180 0',go(26),'scoreboard players set @a af_vote 0',id===62?[inc('#trust'),line('陈嘉乐','在。你自己回来拿。')]:line('陈嘉乐','好。'))
}
F.safe.push(at(25,iff('#walk',1,'tp @s 6.5 55 11.5 0 0')))
F['nav/25']=F['nav/25'].map(l=>iff('#walk',0,l))
F['nav/25'].push(iff('#walk',1,hud('右键尽头空椅子 · 按 T 回信')))
F.hud.push(at(25,'execute if score #walk af matches 1 unless entity @e[tag=af_empty] run function af:chairs'))
F['step/27'].push(cast.find(l=>l.includes('dish4')))
fn('friend',iff('#trust','4..',unlock('friend','我和陈嘉乐是好朋友')),iff('#trust','4..',line('陈嘉乐','新消息   在楼下。帮我留门。')),iff('#trust','..3',line('曹子','这回，换你等等他吧。')))
F['last/396'].push(iff('#late','1..',say('桌底贴着曹子的字条。下回别说马上到，到了再说。')))
F['step/16'].push(say('陈嘉乐   借你的三百，是我那个月的生活费。'))
F['nav/0'].push(iff('#ready',0,hud('曹记生蚝  /  周四  19:26')))
F['use/7'].push(line('风味人','美国风味人，怎么在美国打不了国服 LOL？'))
require('./life.cjs')({F,live,fn,action,cmd,set,inc,iff,at,line,menu,say,hud,score,J,txt,unlock,sound,dist})
F.map.push(menu('出租车   /   已到站后可用',[['曹记',150],['钟楼',151]]))
for(let [id,d] of [[150,'21.5 64 33.5 0 0'],[151,'85.5 64 19.5 180 0']])action(id,'if score #old af matches 6.. unless score #old af matches 24','tp @s '+d)
require('./night.cjs')({F,live,fn,action,cmd,set,inc,iff,at,line,menu,say,hud,score,J,txt,unlock,sound,dist,pick,title})
}