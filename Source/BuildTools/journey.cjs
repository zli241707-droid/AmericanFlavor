module.exports=({F,fn,live,cmd,action,choose,on,stage,advance,inc,set,iff,at,menu,say,line,title,unlock,sound,J,txt,score,dist,files,beers,mac,sub})=>{
// A one-way ice boat course. Check vehicle and rider together, not the player's position alone.
const race=c=>on(7,stage(7,c))
const build=['fill 18 26 4 62 34 58 deepslate_tiles','fill 19 27 5 61 33 57 air','fill 19 26 5 61 26 57 packed_ice']
for(let x=20;x<62;x+=5)build.push('fill '+x+' 33 5 '+x+' 33 57 sea_lantern')
const gates=[[18,24,35,'广州南 · 左转'],[33,45,56,'白云机场 · 右转'],[48,31,43,'杭州东 · 中间']]
for(let [z,l,r,label] of gates){
 build.push('fill 19 27 '+z+' '+(l-1)+' 30 '+z+' orange_concrete','fill '+(r+1)+' 27 '+z+' 61 30 '+z+' orange_concrete','fill '+l+' 31 '+z+' '+r+' 31 '+z+' lime_stained_glass',
 'summon text_display '+((l+r)/2)+' 30 '+z+' {Tags:["runway"],alignment:"center",billboard:"center",text:'+J(J(txt(label,'yellow')))+'}')
 for(let x of [l,r])build.push('fill '+x+' 27 '+z+' '+x+' 31 '+z+' sea_lantern')
}
for(let [x,z] of [[30,13],[50,28],[37,43]])build.push('fill '+(x-1)+' 26 '+(z-4)+' '+(x+1)+' 26 '+z+' blue_ice')
const clear=['kill @e[tag=runway]','tag @a remove pilot','tag @a remove aboard']
fn('garage',clear,build,set('#race',1000),set('#cp',0),set('#hz',20),'tp @a 40.5 27 7 0 10',
 ...Array.from({length:8},(_,i)=>['tag @a[tag=!pilot,limit=1] add aboard','tp @a[tag=aboard] '+(22+5*i)+' 27 8 0 6','execute as @a[tag=aboard] at @s run function af:boardice','tag @a[tag=aboard] add pilot','tag @a remove aboard']),
 title('杭州有引力','冰道追车 · W 前进 A/D 转向 · 左、右、中'),say('过三座发光门。船翻了就右键重新上船。任一人抵达即全队完成。'))
fn('boardice','summon oak_boat ~ ~ ~ {Tags:["runway","newcar"],Invulnerable:1b,Rotation:[0f,0f]}','ride @s mount @e[tag=newcar,limit=1,sort=nearest]','tag @e[tag=newcar] remove newcar')
// Java 1.20.1 uses a single boat entity.
F.boardice[0]=F.boardice[0].replace('oak_boat','boat')
F['tap/549']=F['tap/549'].filter(c=>!c.includes('title ')&&!c.includes('speed')&&!c.includes('gold_block'))
F['tap/549'].push(cmd('garage'))
F['enter/7'].push(stage(7,cmd('garage')))
F['tap/411'].unshift(...clear.map(race))
F.safe.push(race('tp @s 40 27 8 0 0'),race('execute as @s at @s run function af:boardice'))
for(let i=live.length-1;i>=0;i--)if(typeof live[i]==='string'&&/af:catchtrain|af:missedtrain|remove #race/.test(live[i]))live.splice(i,1)
F['guide/7']=F['guide/7'].filter(c=>!c.includes('matches 7 run'))
fn('lap',sub('race'),'scoreboard players operation #left af = #race af','scoreboard players operation #left af /= #hz af',
 'title @a actionbar '+J(['',txt('广州南   →   机场   →   杭州东     '),score('cp'),txt(' / 3    '),score('left'),txt(' 秒')]),
 gates.map(([z,l,r],i)=>'execute if score #cp af matches '+i+' as @e[tag=runway,type=boat,x='+l+',y=26,z='+z+',dx='+(r-l)+',dy=5,dz=5] on passengers if entity @s[type=player] run scoreboard players set #cp af '+(i+1)),
 iff('#cp',3,cmd('catchtrain')),race(iff('#race','..0',cmd('missedtrain'))))
live.push(race(cmd('lap')))
F.catchtrain.unshift(clear);F.missedtrain.unshift(clear)
F.missedtrain.push(unlock('cellar','精酿守望者'))
// The apartment computer projects a movable, translucent shared window.
const dock=menu('macOS   •   程序坞',[['访达',500],['邮件',560],['浏览器',561],['相册',562],['备忘录',563],['航班',564],['签证',565],['日历',506],['钱包',503],['地图',504],['移动窗口',566],['国服登录',21]])
F['use/7'].pop();F['use/7'].push(dock);F['use/8'].push(dock)
const pages=[['邮件','曹子   一月才放假，记得等我。'],['浏览器','北海道换乘查询   新千岁 → 札幌 → 小樽'],['相册','生日照背面   冰箱里给你留了位置。'],['备忘录','排练密码   低 · 高 · 中'],['航班','可预订十二月底或一月同行。'],['签证','提前准备流水，普通件需要复印。']]
const show=(a,b)=>['kill @e[tag=macwin]','summon text_display 66.5 65.75 10.65 {Tags:["macwin"],transformation:{scale:[0.46f,0.46f,0.46f],translation:[0f,0f,0f],left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f]},alignment:"left",background:-803592134,billboard:"center",line_width:195,text:'+J(J(['',txt('●  ●  ●     '+a+'\n','gold'),txt(b,'white')]))+'}']
for(let [i,[a,b]] of pages.entries())action(560+i,mac,...show(a,b),say(b,'@s'),i===4?menu('机票意向',[['十二月',570],['等到一月',571]]):i===5?menu('签证材料',[['预填流水',572]]):dock)
files.forEach(([a,b],i)=>F['tap/'+(510+i)].push(...show(a,b)))
// A projection is created only when a file is actually selected.
F['step/8'].push('kill @e[tag=macwin]')
for(let n of [570,571])action(n,mac,set('#booked',n-569),say(n===571?'一月同行席已留。':'十二月出发。曹子还没放假。','@s'),dock)
action(572,mac,set('#pre',1),say('已预填。办理时间增加 15 秒。','@s'),dock)
F.deadline.push(iff('#pre',1,inc('#deadline',300)))
F['enter/5'].push(iff('#booked',2,say('曹子   看到你把机票留到一月了。')),iff('#booked',1,say('曹子   十二月？那你怎么说等我？')))
action(566,mac,'tag @a remove movingmac','tag @s add movingmac',say('转动视角移动投影，按住潜行键固定。','@s'))
live.push(at(8,'execute as @a[tag=movingmac] at @s if predicate af:sneaking run tag @s remove movingmac'),at(8,'execute as @a[tag=movingmac] at @s if entity '+dist('pc',6)+' anchored eyes run tp @e[tag=macwin] ^ ^ ^1.35'))
F['step/9'].push('kill @e[tag=macwin]','tag @a remove movingmac')
// Multi-bottle storage, distinct origins, one slot per bottle.
F.init.push(set('#stocked',0),set('#pickup',0))
for(let [i,b] of beers.entries()){
 let k='#lager'+i
 F.init.push(set(k,0))
 fn('store/'+i,set(k,1),set('#beer',i),inc('#stocked'),...F['night/beer'+i].slice(0,0),'fill '+(34+2*i)+' 39 26 '+(34+2*i)+' 39 26 emerald_block',say(['天津码头','曹记后院','广州后台','杭州东站','小樽港','机场免税店','旧网吧'][i]+' · '+b+'  已冷藏'),iff('#stocked',7,unlock('cellar','精酿守望者')))
 F['night/beer'+i]=[stage('1..2',iff(k,1,say('这一瓶已经在冰箱里。'))),stage('1..2',iff(k,0,cmd('store/'+i))),stage(1,set('#phase',2))]
 F['room/7'].push(iff(k,1,'setblock '+(34+2*i)+' 39 26 emerald_block'))
}
F.missedtrain.pop()
F['guide/7'].push(stage(2,'title @a actionbar '+J(['',txt('已冷藏 '),score('stocked'),txt(' / 7   ·   继续选酒或右键冰箱确认')])))
F['tap/548'].push(set('#pickup',1))
F['night/lastcall']=[stage(6,menu('如果北海道消失了，你还会想我吗？',[['当然会',580],['想多了',581],['讲历史',554],['沉默',582],['关机留下',555]]))]
for(const [n,t,v] of [[580,'那下次打来，先别问天气。',1],[581,'嗯，酒我分给伙计了。',-1],[582,'我也不知道该怎么开口。',0]])choose(n,8,6,40,21,v<0?sub('patience'):inc('#patience',v),cmd('finishsnow'),line('曹子',t))
F['tap/555'].push('stopsound @a record','time set 12800')
F.toast=F.toast.filter(c=>!c.includes('af:december')&&!c.includes('af:talk/'))
F.toast.push(set('#dinner',1),line('曹子','北海道怎么了？'))
for(let [t,a,b] of [[58,'CZW','没怎么。'],[115,'曹子','签证呢？'],[172,'CZW','不办了。想你了。'],[230,'曹子','这次又想问什么？'],[288,'CZW','没什么。来拿去年那几瓶精酿。'],[348,'曹子','早喝完了。'],[407,'CZW','所以这次我买了。']])live.push(iff('#dinner',t,line(a,b)))
live.push(iff('#dinner','1..470',inc('#dinner')),iff('#dinner',465,'execute if score #done3 af matches 1 if score #patience af matches 5.. run function af:december'))
// Tickets have different prices, not just an order to remember.
const signs=(x,z,t)=>'summon text_display '+x+' 42.4 '+z+' {Tags:["nightprop"],alignment:"center",billboard:"center",background:-1072414688,line_width:155,text:'+J(J(txt(t,'white')))+'}'
F['room/8'].push(signs(33.5,16.9,'机场快线  40  /  1 小时\n机场巴士  15  /  3 小时'),signs(40.5,16.9,'小樽特急  25  /  1 小时\n沿海慢车  10  /  2 小时'),signs(47.5,16.9,'民宿  30 · 末班船还有 4 小时\n留出住宿费，别再借钱。'))
F.silence.push(cmd('budget'))
fn('budget',set('#purse',75),set('#hours',4),set('#phase',3),say('预算 75。看三处票价，订两段交通，还要留足 30 住宿费。'))
for(let [j,x] of [33,40,47].entries()){
 const p=3+j
 const options=[[['快线 40',590],['巴士 15',591]],[['特急 25',592],['慢车 10',593]],[['入住',594],['重排',595]]][j]
 F['night/stop8'+j]=[stage(p,menu(['机场出发','札幌换乘','小樽住宿'][j],options)),stage('3..5',say('站牌上有价格和时间。按机场、札幌、小樽的顺序购票。','@s'))]
}
for(let [j,[cost,h]] of [[40,1],[15,3],[25,1],[10,2]].entries()){
 const k=j>>1
 choose(590+j,8,3+k,33+7*k,18,sub('purse',cost),sub('hours',h),...advance(4+k,k?'去小樽核对旅费。':'去札幌换乘。'))
}
choose(594,8,5,47,18,'execute if score #purse af matches 30.. if score #hours af matches 0.. run function af:ok/stop82',stage(5,cmd('rejectfare')))
choose(595,8,5,47,18,cmd('budget'))
fn('rejectfare',iff('#purse','..29',say('前台  房钱不够。第一程能不能便宜点？')),iff('#hours','..-1',say('最后一班船开走了。第二程得快一点。')),cmd('budget'))
F['guide/8'].push(stage('3..5','title @a actionbar '+J(['',txt('机场 → 札幌 → 小樽    余款 '),score('purse'),txt('  剩 '),score('hours'),txt(' 小时   留宿需 30')])))
F['room/6'].push(signs(39.5,31,'客房服务   取消同住人后\n第二份早餐仍在 7:00 送达。'))
F['night/mart']=[stage(3,menu('距离起飞还有两天。打给谁？',[['曹子',586],['陈嘉乐',587],['发动态',588],['读战国史',589]]))]
for(let [n,a,b] of [[586,'曹子','你又缺什么攻略？'],[587,'陈嘉乐','你说双人旅行。你和你的行李？'],[588,'朋友圈','一个人的旅行才是自由。曹子点了赞。'],[589,'CZW','战国大名也没管过两份早餐啊。']]){
 choose(n,6,3,40,17,line(a,b),set('#who',n),menu('给曹子发消息',[['又缺个攻略',546],['对不起，我没等你',547]]))
}
F['tap/589'].unshift('execute unless score #study af matches 1 run '+inc('#history'),set('#study',1))
F['tap/587'].unshift('execute unless score #callhome af matches 1 run '+inc('#trust'),set('#callhome',1))
F['tap/548'].splice(0,0,iff('#stocked',7,say('七瓶都在。你这次连开瓶器都带来了。')))
F['room/7'].push(signs(33.5,31.5,'七月十四 · 广州巡演\n七月三十一 · 留六号桌'))
// The fridge remembers each bottle even after leaving the scene.
for(let i=0;i<7;i++){
 const x=43+i,z=33,b=['orange','green','red','purple','white','brown','pink'][i]+'_stained_glass'
 const draw='setblock '+x+' 41 '+z+' '+b
 F['room/7'].push('setblock '+x+' 40 '+z+' packed_ice',iff('#lager'+i,1,draw))
 F['store/'+i].push(draw)
}
F['tap/549'].push(say('曹子  你说爬也要回来。原来往杭州爬啊。'))
F['room/8'].push(...beers.map((b,j)=>iff('#lager'+j,1,'setblock '+(34+2*j)+' 43 16 '+['orange','green','red','purple','white','brown','pink'][j]+'_stained_glass')))
F['guide/5'].push(stage('2..5',set('#hz',20)),stage('2..5','scoreboard players operation #seconds af = #deadline af'),stage('2..5','scoreboard players operation #seconds af /= #hz af'),stage('2..5','title @a actionbar '+J(['',txt('柜台办理 → 机场 → 札幌 → 小樽    截止 '),score('seconds'),txt(' 秒')])))
F['night/copier'].push(stage(2,iff('#copy',0,say('先在柜台选普通办理，或直接加急。'))))
F['tap/411'].unshift(race(set('#cp',0)))
F['tap/549'].push(iff('#stocked',7,say('冰箱满了。没有一瓶被拿走。')))
F['tap/405'].push(on(5,stage(0,say('曹子  一月我放假。等我一个月，一起去办？   CZW  肯定。'))))
F['tap/555'].push(iff('#done3',0,say('你还没听过曹记地窖里的录音。')))
F['tap/555'].push('effect give @a blindness 1 0 true')
F['last/396'].push(iff('#winter',1,line('曹子','今年七月底，我给你留一把椅子。')))
}
