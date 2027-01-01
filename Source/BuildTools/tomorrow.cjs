const chapters=[
 [12,16,1,0,'最后一家通宵超市','66.5 64 14 180 0','wan'],
 [13,18,35,0,'无人赴约的演唱会','42.5 64 17 180 0','lab'],
 [14,22,69,0,'跨太平洋实验','84.5 64 13.5 180 0','school'],
 [15,26,1,31,'最后一个在线的人','66.5 64 13.5 180 0','pc'],
 [16,0,35,31,'周四夜市','42.5 64 26.5 180 0','stop'],
 [17,0,69,31,'第七街游乐厅','42.5 64 26.5 180 0','stop']]
exports.build=(s,f,sign)=>{
 for(const [id,q,X,Z] of chapters){
 const block=(x,z,b,y=0)=>s(X+x,-52+y,Z+z,b)
 const box=(x,z,u,v,b,y=0,h=y)=>f(X+x,-52+y,Z+z,X+u,-52+h,Z+v,b)
 const light=(x,z)=>block(x,z,'sea_lantern',5)
 const [base,wall]=[['smooth_stone','green_terracotta'],['dark_oak_planks','red_terracotta'],['quartz_bricks','cyan_terracotta'],['polished_blackstone','black_concrete'],['spruce_planks','blue_terracotta'],['deepslate_tiles','purple_terracotta']][id-12]
 box(-14,-13,14,13,wall,-1,7);box(-13,-12,13,12,'air',0,6);box(-13,-12,13,12,base,-1)
 for(let x of [-11,-5,0,5,11])for(let z of [-10,-4,3,10])light(x,z)
 if(id===12){
  for(let x of [-8,-3,3,8])for(let z of [-6,2]){
   box(x,z,x,z+4,'bookshelf',0,2);box(x,z,x,z+4,'iron_trapdoor',3)
   block(x,z+2,'redstone_lamp',2)
  }
  box(-12,-12,-6,-11,'packed_ice',0,3);box(-2,-12,2,-12,'iron_block',0,3)
  box(-1,-12,1,-12,'black_stained_glass',1,2)
  // A till, three numbered hot boxes and the two circuits. Floor markings are
  // flush so a player can cross the aisles from either end.
  box(-11,8,0,8,'yellow_concrete',-1)
  box(-11,-8,-11,8,'yellow_concrete',-1)
  box(-10,-7,10,-7,'light_gray_concrete',-1)
  for(const x of [-10,0,10]){
   box(x-1,-12,x+1,-12,'polished_blackstone',1,4)
   box(x-1,-12,x+1,-12,'redstone_lamp',3)
   block(x,-7,['cyan','yellow','lime'][x/10+1]+'_concrete',-1)
  }
  box(-1,-12,1,-12,'iron_block',0,2)
  box(-13,8,-12,9,'quartz_block')
  box(8,-11,12,-10,'melon')
  for(const x of [-5,0,5]){
   box(x-1,-1,x+1,-1,'smooth_quartz',0,2)
   block(x,-1,'orange_stained_glass',1)
   block(x,-1,'ochre_froglight',2)
   block(x,1,'orange_concrete',-1)
  }
  for(const x of [-8,-3,3,8])for(const z of [-6,2]){
   for(const u of [0,2,4])block(x,z+u, u===2?'hay_block':x<0?'barrel':'bookshelf',0)
   block(x,z+1,x<0?'dried_kelp_block':'melon',1)
   block(x,z+3,x<0?'melon':'honeycomb_block',2)
  }
  for(const x of [-2,-1,1,2])block(x,9,'polished_blackstone')
  block(-2,9,'flower_pot',1);block(2,9,'lantern',1)
 }
 if(id===13){
  box(-13,-12,13,-11,'red_wool',0,5)
  for(let x=-12;x<=12;x+=4)box(x,-10,x,-10,'gold_block',0,5)
  for(let x of [-10,-7,7,10])for(let z of [0,3,6])box(x,z,x+1,z,'spruce_stairs[facing=south]')
  box(-4,-9,4,-7,'polished_blackstone_slab');box(-1,-6,1,9,'red_carpet')
  for(let x of [-8,8])box(x,-9,x+1,-7,'note_block',0,2)
 }
 if(id===14){
  for(let z of [-7,0,7]){box(-13,z,13,z,'gray_concrete',0,5);box(-2,z,2,z,'air',0,4)
   for(let x of [-9,9])box(x-2,z,x+2,z,'light_blue_stained_glass',1,3)}
  for(let z of [-4,3])for(let x of [-11,11])box(x,z,x,z+1,'iron_block',0,3)
  for(let z of [5,-2])box(-13,z,13,z,'red_concrete',-1)
  box(-10,-10,10,-10,'prismarine',-1)
  box(-1,-12,1,-12,'sea_lantern',1,4)
 }
 if(id===15){
  for(let x of [-10,-7,7,10])for(let z of [-8,-3,2,7]){
   block(x,z,'dark_oak_stairs');block(x,z+1,'dark_oak_planks');block(x,z+1,'flower_pot',1)
  }
  box(0,-12,0,12,'ochre_froglight',-1)
  for(let x of [-4,0,4])box(x-1,2,x+1,4,'polished_basalt',-1)
  box(-3,-12,3,-12,'white_stained_glass',0,4)
 }
 if(id===16){
  for(let [x,z,b] of [[-9,7,'orange'],[-9,-3,'white'],[9,7,'lime'],[9,-3,'red']]){
   box(x-3,z-2,x+3,z+2,'barrel')
   for(let u of [-3,3])box(x+u,z,x+u,z,'spruce_fence',1,3)
   for(let u=-3;u<=3;u++)box(x+u,z-2,x+u,z+2,u%2?b+'_wool':'yellow_wool',4)
  }
  box(-6,-12,6,-7,'prismarine_bricks',-1);box(-5,-11,5,-8,'water',-1)
  for(let x of [-4,4])box(x,-8,x,10,'lantern',5)
 }
 if(id===17){
  for(let x of [-11,11])for(let z of [-9,-5,-1,3,7]){
   box(x,z,x+1,z+1,'black_concrete',0,2);block(x,z+1,'sea_lantern',2)
  }
  for(let x of [-6,0,6])box(x-1,-5,x+1,5,'polished_basalt',-1)
  for(let z of [-6,6])box(-8,z,8,z,'magenta_glazed_terracotta',-1)
 }
 }
}
exports.events=({F,live,pick,fn,cmd,menu,say,at,iff,set,inc,title,sound,txt,J,dist,bar,count,dec,opt})=>{
 const active=(id,c)=>iff('#night',id,c)
 const vars='singer load mix reel splice snare labtime codeA codeB codeC heat loss answer fish bite skin home arcade lane streak round53 best tour53 album wind day53 party53 heart53 track delay53'
 F.init.push(...vars.split(' ').map(n=>set('#'+n,0)))
 const stages={}
 for(const [i,q,X,Z,name,back,k] of chapters){
  const n='#act'+i, done='#cleared'+i
  const a=c=>active(i,c),start=(s='@a')=>'tp '+s+' '+(X+.5)+' -52 '+(Z+11.5)+' 180 8'
  const state=(p,c)=>iff(n,p,c)
  const fnm='long/'+i
  const stay='if score #night af matches '+i
  const step=(p,...args)=>[set(n,p),sound('block.amethyst_block.chime'),...args]
  const ticks=[]
  const block=(x,z,b,y=0)=>'setblock '+(X+x)+' '+(y-52)+' '+(Z+z)+' '+b
  const node=(key,x,z,t,b,...args)=>{
   F.props.push(block(x,z,'air'),block(x,z,b),'summon interaction '+(X+x+.5)+' -52 '+(Z+z+.5)+' {Tags:["af_prop","af53'+key+'"],width:1.3f,height:1.65f,response:1b}',
    'summon text_display '+(X+x+.5)+' -50.1 '+(Z+z+.5)+' {Tags:["af_prop"],alignment:"center",billboard:"center",text:'+J(J(txt(t,'yellow')))+'}')
   fn('x/'+key,args)
   F.interact.unshift(a('execute if entity @s[tag=af53'+key+'] on target at @s run function af:x/'+key))
  }
  const route=(s,t)=>ticks.push(state(s,bar(t)))
  const choice=(id,p,x,z,...args)=>opt(id,stay+' if score '+n+' af matches '+p+' if entity @s[x='+(X+x+.5)+',y=-52,z='+(Z+z+.5)+',distance=..5]',args)
  const run=(p,key,...args)=>{fn('part/'+key,args);return state(p,cmd('part/'+key))}
  const area=(x,z,w=0)=>'@a[x='+(X+x)+',y=-52,z='+(Z+z)+',dx='+w+',dy=2,dz='+w+']'
  stages[i]={n,done,state,step,block,node,route,choice,run,ticks,area,start}
  F.init.push(set(n,0),set(done,0))
  fn(fnm,set('#night',i),start(),title(name,'右键黄字物件 · 手机回城后可续玩'))
  F.safe.push(a(start('@s')))
  F['tap/410'].push(a(start()))
  fn('leave/'+i,set('#night',0),'tp @a '+back,'effect clear @a darkness','effect clear @a night_vision',sound('block.iron_door.open'))
  fn('finish/'+i,set(done,1),cmd('leave/'+i))
  live.push(a(cmd('pulse/'+i)))
  if(q){
   const guard='if score #q af matches '+q+' if score '+done+' af matches 0 if score #night af matches 0'
   opt(700+i,guard,cmd(fnm))
   F.phone.push('execute '+guard+' run '+menu('主线 · 暂停中',[[name,700+i]]))
   const orig=F['click/'+k]
   fn('old/'+k,orig)
   F['click/'+k]=['execute unless score #q af matches '+q+' run function af:old/'+k,at(q,iff(done,1,cmd('old/'+k))),'execute '+guard+' run function af:'+fnm]
   F['nav/'+q].push(iff(done,0,bar('手机续玩 · '+name)))
   const allowed={16:[120,121,122],18:[45,46,47],22:[55,56,57],26:[63,64]}[q]
   for(let j=0;j<pick.length;j++)if(typeof pick[j]==='string'&&allowed.some(id=>pick[j].includes('af_pick matches '+id+' ')))pick[j]=iff(done,1,pick[j])
   F['step/'+q].push(cmd(fnm))
  }
 }
 F['tap/411']=F['tap/411'].map(c=>'execute unless score #night af matches 12..17 run '+c)
 for(let i=12;i<=17;i++)F['tap/411'].push(active(i,cmd('leave/'+i)))
 F['use/21']=F['use/21'].filter(x=>x!==cmd('use/22'))
 F['finish/14'].push(say('刘长根在门口等你。他手里有当年那张报修单。'))
 F['finish/12'].push(say('接下来去钟楼上历史课。可从手机地图打车，或逛夜市。'))
 F['finish/13'].push(say('陈晓生  还有一面。嘉乐托曹记寄了。拿工牌去南边找夏。'))
 F['finish/15'].push(say('坐回电脑前。最后一句话，大家一起决定。'))
 const hint=(s)=>say(s,'@s')
 // Blackout: two slots share one circuit. The freezers must stay cold.
 {
  const {state,step,node,route,run,ticks,block}=stages[12]
  node('till',0,9,'收银台 · 招夜班','lectern',state(2,hint('急冻柜和出口必须亮，招牌不能亮。')),state(1,hint('沿黄线去左边。')),run(0,'shift53',step(1,say('曹子  电池在黄线那头。急冻柜里有六份预订。'))))
  node('cell',-11,8,'应急电池','lodestone',run(1,'blackout',step(2,'effect give @a darkness 3 0 true','time set 17000',sound('block.glass.break'))))
  for(let [j,x,t] of [[0,-10,'急冻'],[1,0,'招牌'],[2,10,'出口']]){
    const k='#code'+'ABC'[j]
    node('grid'+j,x,-8,t+' · 供电','copper_block',run(2,'flip'+j,'scoreboard players operation #load af = '+k+' af',iff('#load',1,set(k,0)),iff('#load',0,set(k,1)),iff(k,1,block(x,-8,'sea_lantern',1)),iff(k,0,block(x,-8,'air',1)),sound('block.lever.click'),
     'execute if score #codeA af matches 1 if score #codeB af matches 1 if score #codeC af matches 1 run function af:gridfail'))

  }
  fn('gridfail',...['A','B','C'].map(t=>set('#code'+t,0)),...[-10,0,10].map(x=>block(x,-8,'air',1)),sound('block.fire.extinguish'),say('超载。招牌上的「全年无休」最先熄灭了。'))
  F.init.push(cmd('gridclear'))
  fn('gridclear',...[-10,0,10].map(x=>block(x,-8,'air',1)))
  node('way',0,-11,'卷闸门 · 交班','iron_block',state(2,'execute if score #codeA af matches 1 if score #codeB af matches 0 if score #codeC af matches 1 run function af:shiftpaid'),state(2,hint('只接急冻和出口。')))
  fn('shiftpaid',set('#act12',3),inc('#cash',80),cmd('finish/12'))
  for(let [j,x] of [-5,0,5].entries())node('locker'+j,x,0,['15:27','19:26','19:27'][j]+' · 保温柜','barrel',cmd('market/box'+j))
  ticks.push('execute if score #codeB af matches 1 if score #receipt60 af matches 1 run particle wax_on 1.5 -49.8 -7.5 .6 .1 .15 0 1')
 }
 // Studio: remove an audience track and reveal the unedited call.
 {
  const {node,state,step,run,route,choice,ticks,block}=stages[13]
  node('tape53',0,8,'第七年 · 原带','jukebox',run(0,'reel',step(1,say('陈晓生  你练了七年就为了约她。台下有个人听了七年，你一次没问过他。'),say('录音室的留言埋在掌声下面。拿掉掌声，保留人声和电话。'))))
  for(let [i,x,label] of [[0,-8,'掌声'],[1,0,'人声'],[2,8,'电话']]){
   const k=['#reel','#splice','#snare'][i]
   node('stem'+i,x,-4,label,'note_block',run(1,'switchstem'+i,'scoreboard players operation #mix af = '+k+' af',iff('#mix',0,set(k,1)),iff('#mix',1,set(k,0)),iff(k,1,block(x,-4,'ochre_froglight',1)),iff(k,0,block(x,-4,'air',1)),sound(['entity.villager.celebrate','block.note_block.flute','block.note_block.bit'][i])))
  }
  F.init.push(...[-8,0,8].map(x=>block(x,-4,'air',1)))
  node('listen',0,-9,'总控台 · 回放','jukebox',state(1,'execute if score #reel af matches 0 if score #splice af matches 1 if score #snare af matches 1 run function af:isolated'),state(1,hint('只有人声和电话两路该亮。')),state(2,menu('陈嘉乐  别剪掉跑调那段。我在底下喊了你的名字。',[['留下原声',730],['只交精修版',731]])))
  fn('isolated',step(2,'stopsound @a record',sound('block.note_block.bit')))
  choice(730,2,0,-9,set('#singer',1),inc('#trust'),cmd('finish/13'))
  choice(731,2,0,-9,inc('#cash',60),cmd('finish/13'),say('精修费 +60。掌声里再也听不见你的名字了。'))
  route(0,'从座位之间取回原带');route(1,'只点亮人声和电话，再到总控台回放');route(2,'总控台 · 决定留下哪一版录音')
 }


 // Archive. Reconstruct the original message without walking into active readers.
 {
  const {node,state,step,run,route,ticks,choice}=stages[14]
  node('pass53',-5,10,'门禁 · 借用学生证','cartography_table',run(0,'pass53',step(1,set('#labtime',0),say('万学斌  红线会把你送回来。等绿灯。'),iff('#wan',1,say('万学斌  你走。我把扫描间隔调长了。')))))
  ticks.push(inc('#labtime'),iff('#labtime','161..',set('#labtime',0)),iff('#wan',1,iff('#labtime',41,set('#labtime',81))))
  for(const z of [5,-2]){
   for(const [time,color] of [[1,'red'],[81,'lime']])ticks.push(iff('#labtime',time,'fill 56 -53 '+z+' 82 -53 '+z+' '+color+'_concrete'))
   ticks.push(iff('#labtime','0..80','execute as @a[x=56,y=-52,z='+z+',dx=26,dy=4,dz=0] run tp @s 69.5 -52 '+(z+3.5)+' 180 12'))
  }
  node('inbox53',8,2,'原始发件箱','bookshelf',run(1,'read53',step(2,say('发送 15:27:00 · 我到了。   回执 15:27:00.327 · 自动回复。'))))
  node('cache53',-8,-5,'缓存 · 327','respawn_anchor',run(2,'cache53',step(3,say('七年前你设了自动回复。嘉乐每次说「我到了」，它都回「马上到」。'))))
  node('port53',0,-10,'断开代理','end_portal_frame',state(3,menu('哪条是机器发的？',[['我到了',732],['马上到',733]])),state(4,menu('关掉自动回复？以后嘉乐发来的消息得你自己回。',[['留下未读，亲自回答',734],['保留自动回信',735]])))
  choice(732,3,0,-10,hint('回执比原件晚了 327 毫秒。'))
  choice(733,3,0,-10,step(4,sound('block.beacon.deactivate'),say('自动代理申请续期。请再次操作终端。')))
  choice(734,4,0,-10,set('#answer',1),inc('#trust'),cmd('finish/14'))
  choice(735,4,0,-10,inc('#broken'),cmd('finish/14'),say('你保留了自动回复。嘉乐又收到一句「马上到」。'))
  route(0,'入口左侧 · 借学生证');route(1,'绿灯过线 · 右侧原始发件箱');route(2,'绿灯过线 · 左侧缓存');route(3,'尽头断开代理 · 核对时间戳');route(4,'再次操作终端 · 决定谁来回信')
 }
 // A reply is a physical action. Each remembered appointment is one checkpoint.
 {
  const {node,state,step,run,route,ticks,choice,area}=stages[15]
  node('bell53',0,9,'最后一通电话','lodestone',run(0,'dial53',step(1,set('#heat',180),say('陈嘉乐  这次别打字。走到那天的座位上来。'),iff('#answer',0,say('代理正在抢答。先把它的那一句走完。')),iff('#answer',1,set('#act15',2)))))
  const calls=['自动代理 · 马上到','生日 · 谁替你把蜡烛吹了','欠款 · 那个月他吃的白饭','演出 · 台下有人叫你名字','今天 · 不用找理由']
  ticks.push(state('1..5',dec('heat')),state('1..5',iff('#heat','..0',cmd('retry53'))))
  fn('retry53',inc('#loss'),set('#heat',230),sound('block.note_block.bass'),say('陈嘉乐  没事，从这句接。'))
  for(let p=5;p>=1;p--){
   const x=[0,-4,4,-4,0,4][p], z=34
   const glow=v=>[-4,0,4].map(u=>'fill '+u+' -53 33 '+(u+2)+' -53 35 '+(v===u?'sea_lantern':'polished_basalt'))
   fn('hear53/'+p,glow(x),bar(calls[p-1]+' · 走上白灯   ',count('heat'),' 刻'),
    'execute if entity '+area(x-1,2,2)+' run function af:reply53/'+p)
   fn('reply53/'+p,step(p+1,set('#heat',135),iff('#singer',1,inc('#heat',45)),iff('#debt',0,inc('#heat',40)),iff('#loss','1..',inc('#heat',65)),glow(99),sound('block.note_block.chime',.6+p*.2),p===5?title('已读','对方正在输入……'):null))
   ticks.push(state(p,cmd('hear53/'+p)))
  }
  node('chair53',0,-9,'留给你的座位','dark_oak_stairs',state(6,menu('陈嘉乐  要是我今天不想出来呢？',[['我在门口等你',736],['那我把饭放下，不敲门',737]])))
  choice(736,6,0,-9,set('#heart53',1),cmd('finish/15'))
  choice(737,6,0,-9,set('#heart53',2),inc('#trust'),cmd('finish/15'))
  route(0,'右键铜铃，接通电话');route(6,'沿着灯带到尽头 · 坐下听他说')
  F['last/238'].push(iff('#heart53',1,say('门里传来一声笑。你第一次知道，楼道的灯每三十秒就灭一次。')),iff('#heart53',2,say('陈嘉乐  饭收到了。碗明天还你。')),iff('#party53',1,say('曹子  明天？那我先别收第六副碗了。')))
 }
 const free=menu('街区 · 全队出发',[['周四夜市',716],['第七街游乐厅',717]])
 for(const g of ['if score #q af matches 16..18','if score #finished af matches 1']){
  const ok=g+' if score #night af matches 0 unless score #exam af matches 1.. unless score #oven af matches 1..'
  F.phone.push('execute '+ok+' run '+free)
 }
 for(const id of [16,17]){
  opt(700+id,'if score #night af matches 0 unless score #exam af matches 1.. unless score #oven af matches 1..',at('16..18',cmd('long/'+id)),iff('#finished',1,cmd('long/'+id)))
 }
 {
  const {node,state,step,run,route,ticks,choice}=stages[16]
  node('pond53',0,-7,'池边 · 抛竿 / 提竿','barrel',state(2,cmd('land53')),state(1,cmd('early53')),state(0,cmd('cast53')))
  fn('cast53',step(1,'execute store result score #bite af run time query gametime',set('#wind',57),'scoreboard players operation #bite af %= #wind af',inc('#bite',25),sound('entity.fishing_bobber.throw')))
  fn('early53',step(3,hint('浮漂还没沉。再试一次。')))
  fn('land53',step(3,inc('#fish'),sound('entity.fishing_bobber.retrieve'),say('银鲈入篓。红棚收鱼，橙棚可以请朋友吃饭。')))
  ticks.push(state(3,set('#act16',0)),state('1..2',dec('bite')),run(2,'bob53',iff('#bite','..0',set('#act16',0)),'particle splash 35.5 -52 22.5 0.7 0.2 0.7 0.1 6'),state(1,iff('#bite','..0',cmd('hook53'))))
  fn('hook53',step(2,set('#bite',31),sound('entity.fishing_bobber.splash')))
  node('sale53',6,-3,'红棚 · 卖鱼','smoker',iff('#fish',0,hint('池塘在街的尽头。')),iff('#fish','1..',cmd('sale53')))
  fn('sale53',dec('fish'),inc('#cash',35),say('鱼市 +35。摊主把鱼放到电子秤上，顺手扶住了秤。'))
  node('supper53',-6,7,'橙棚 · 请客','campfire[lit=false]',iff('#fish',0,hint('先在池边钓一条鱼。')),iff('#fish','1..',menu('一条鱼，两副筷子。',[['请曹子下班',738],['叫万学斌来',739]])))
  for(const [id,k] of [[738,'party53'],[739,'wan']])opt(id,'if score #night af matches 16 if score #fish af matches 1.. if entity @s[x=29.5,y=-52,z=38.5,distance=..5]',dec('fish'),iff('#'+k,'..0',inc('#trust')),set('#'+k,1),sound('entity.generic.eat'),say(id===738?'曹子  等等，我坐哪儿？开店这么久，我还没在自己店里当过客人。':'万学斌  你竟然记得我不吃辣。行，学院的门禁我来搞定。'))
  node('coat53',6,7,'绿棚 · 夜班夹克 50','loom',iff('#skin',1,cmd('coat53')),iff('#skin',0,iff('#cash','..49',hint('不够。去红棚卖鱼，或者试试街机。'))),iff('#skin',0,iff('#cash','50..',cmd('buy53'))))
  fn('buy53',dec('cash',50),set('#skin',1),cmd('coat53'))
  fn('coat53','item replace entity @a armor.chest with leather_chestplate{display:{color:2480275}}',say('穿上潮汐港夜班夹克。'))
  node('post53',-6,-3,'白棚 · 印一张海报 30','cartography_table',iff('#home',1,hint('海报已经寄到你家了。')),iff('#home',0,iff('#cash','..29',hint('还差点印刷费。'))),iff('#home',0,iff('#cash','30..',cmd('print53'))))
  fn('print53',dec('cash',30),set('#home',1),'summon text_display 66.5 67 10.12 {Tags:["af_poster53"],background:-13369447,text:'+J(J(txt('THURSDAY   /   六人桌','gold')))+'}',say('一张留着六个签名位的海报寄到了公寓电脑上方。'))
  F.init.push('kill @e[tag=af_poster53]')
  ticks.push(state(0,bar('银鲈 ',count('fish'),'  现金 ',count('cash'),' · 池边钓鱼 / 红卖鱼 / 橙约饭 / 绿换装 / 白装饰')))
  route(1,'浮漂还在晃……');route(2,'现在！右键池边提竿')
 }
 {
  const {node,state,step,run,route,ticks,block,area}=stages[17]
  node('coin53',0,9,'双脚街机 · 免费开局','jukebox',run(0,'coin53',step(1,set('#streak',0),set('#lane',1),set('#round53',100),say('发车前站上亮轨！一人踩中全队过关。六班全接有奖金。'))))
  const paint=v=>[-6,0,6].map((x,j)=>'fill '+(68+x)+' -53 26 '+(70+x)+' -53 36 '+(j===v?'lime_concrete':'polished_basalt'))
  for(let j=0;j<3;j++){
   fn('rail53/'+j,paint(j),'execute if entity '+area(-7+j*6,-5,2).replace('dz=2','dz=10')+' run function af:hit53')
  }
  fn('hit53',inc('#streak'),sound('block.note_block.pling'),set('#round53',90),'scoreboard players operation #round53 af -= #streak af','scoreboard players operation #round53 af -= #streak af',
   'execute store result score #wind af run time query gametime',set('#day53',2),'scoreboard players operation #wind af %= #day53 af',inc('#lane'),'scoreboard players operation #lane af += #wind af',set('#day53',3),'scoreboard players operation #lane af %= #day53 af',iff('#streak',6,cmd('jack53')))
  fn('jack53',inc('#cash',55),title('末班车没落客','全队奖金 55'),cmd('stop53'))
  fn('stop53',set('#act17',0),paint(9),'scoreboard players operation #best af > #streak af',sound('block.note_block.bass'))
  ticks.push(state(1,dec('round53')),state(1,iff('#round53','..0',cmd('stop53'))),state(1,bar('亮轨快递  ',count('streak'),' / 6    剩余 ',count('round53'),' 刻')),state(1,'scoreboard players operation #arcade af = #lane af'))
  for(let j=0;j<3;j++)ticks.push(state(1,iff('#arcade',j,cmd('rail53/'+j))))
  ticks.push(state(0,bar('右键投币机 · 走上绿轨   最高连击 ',count('best'),' / 6')))
  F['leave/17'].push(cmd('stop53'))
 }
 // Environmental photo journal. Aim the crosshair at an actual landmark.
 const street='if score #night af matches 0 unless score #exam af matches 1..'
 const scenes=[['table','曹记六号桌','五个碗底，一双没拆封的筷子。'],['bus','机场巴士','司机把第五个座位留给了一个行李箱。'],['club','爵士舞台','麦架比你第一次来时矮了一截。'],['pier','码头鱼摊','出货单背面是去年的生日菜单。'],['wan','历史课堂','万学斌的笔记上有两种颜色的字迹。']]
 F.init.push(set('#cool53',0),set('#story53',0),set('#open53',0))
 F['step/6'].push(set('#open53',1))
 const town53=street+' if score #open53 af matches 1 unless score #q af matches 24..26'
 F.phone.push('execute '+town53+' run '+menu('潮汐港 · 取景册',[['对准地标拍照',740],['翻看相册',741]]))
 const shoot=[set('#focus53',0)],album=[hint('距地标六格内，对准黄字下方的人或物，再用手机取景。')]
 for(const [i,[k,label,caption]] of scenes.entries()){
  const id='#frame53'+i
  F.init.push(set(id,0))
  album.push(iff(id,0,hint('□ '+label)),iff(id,1,hint('▣ '+label+'  '+caption)))
  const [x,z]=require('./story.cjs').places[k]
  for(let d=0;d<=7;d++)shoot.push('execute if entity '+dist(k,6)+' anchored eyes positioned ^ ^ ^'+d+' if entity @s[x='+(x+.5)+',y=64,z='+(z+.5)+',distance=..6] positioned ~ ~ ~ if entity @e[tag=af_'+k+',distance=..1.7,limit=1] run '+set('#focus53',i+1))
  shoot.push(iff('#focus53',i+1,cmd('frame53/'+i)))
  fn('frame53/'+i,sound('block.tripwire.click_on'),iff(id,0,inc('#album')),set(id,1),hint(label+' · '+caption))
 }
 shoot.push(iff('#focus53',0,hint('没有对准。去相册看看还有哪些空位。')),iff('#album',5,iff('#tour53',0,cmd('printalbum'))))
 fn('printalbum',set('#tour53',1),inc('#trust'),inc('#cash',65),say('五张照片寄给了嘉乐。冲印店买走了巴士那张，稿费 65。'))
 opt(740,town53,shoot);opt(741,town53,album)
 F['last/155'].push(iff('#tour53',1,say('陈嘉乐  五张都是空景。下回把手机递给别人，你也站进去。')))
 // Each event is retired once resolved. Returning to the street does not reroll an unanswered invitation.
 const stories=[
 ['曹子  冷藏车坏了。你兜里还有冰钱吗？','垫付 20','联系夜班超市',[dec('cash',20),inc('#credit',2),say('曹子  我记你账上了。这次是我欠你。')],[inc('#trust'),say('夜班同事把六份餐挪进了你救下的冷柜。')]],
 ['万学斌  校报要登你破防那天的照片。','把原图给他','换成合照',[inc('#cash',45),say('稿费 45。标题：《课堂上的浪漫主义运动》。')],[inc('#trust'),say('万学斌  行。反正我也没答出来。')]],
 ['唐叔  327 路有个多出来的站。','坐到终点','把车票留给嘉乐',['tp @a 20.5 64 28.5 180 3','weather rain 60',say('你在机场站下车。司机年轻了七岁，还没认识你。')],[inc('#trust'),say('票背面的乘车日期是明天。')]],
 ['陈晓生  路演缺一个人。','借出原带','当街即兴',[inc('#cash',35),say('伴奏里有人喊安可。琴盒里多了 35。')],[sound('block.note_block.didgeridoo'),inc('#credit'),say('陈晓生  你终于敢不看她脸色收尾了。')]]
 ]
 const roam=street+' if score #cleared12 af matches 1 unless score #q af matches 19..26 unless score #finish af matches 1 unless score #oven af matches 1..'
 const roll=['execute store result score #wind af run time query gametime',set('#day53',4),'scoreboard players operation #wind af %= #day53 af',set('#cool53',650)]
 for(const [i,[t,a,b,u,v]] of stories.entries()){
  const flag='#news53'+i,idx=i+1
  F.init.push(set(flag,0))
  const ok=roam+' if score #story53 af matches '+idx
  roll.push(iff('#wind',i,iff(flag,0,set('#story53',idx))))
  F.phone.push('execute '+ok+' run '+menu(t,[[a,750+i*2],[b,751+i*2]]))
  for(const [j,r] of [u,v].entries()){
   const conditions=ok+(j===0&&i===0?' if score #cash af matches 20..':'')+(j===1&&i===1?' if score #tour53 af matches 1':'')+(j===0&&i===3?' if score #singer af matches 1':'')
   opt(750+i*2+j,conditions,set(flag,1),set('#story53',0),set('#cool53',1800),r)
  }
 }
 F.phone.push(iff('#story53',2,iff('#tour53',0,hint('换合照需要完成取景册。'))),iff('#story53',4,iff('#singer',0,hint('借出原带需要在录音室保留原声。'))))
 roll.push(iff('#story53','1..',sound('block.note_block.bit')),iff('#story53','1..',say('街区来电 · 右键手机查看。')))
 F.phone.push(iff('#story53',1,iff('#cash','..19',hint('垫付需要 20，可以联系超市。'))))
 fn('roll53',roll)
 live.push('execute '+roam+' if score #cool53 af matches 1.. run '+dec('cool53'),'execute '+roam+' if score #cool53 af matches 0 if score #story53 af matches 0 if entity @a[x=23,y=64,z=22,dx=54,dy=4,dz=9] run function af:roll53')
 // Recreate the three sounds on the stage before committing the mix.
 const studio=stages[13]
 fn('loop53',set('#track',0),set('#delay53',65),say('回放三段声纹。按听到的顺序右键音轨。总控台可重听。'))
 F.isolated=[set('#act13',3),'execute as @a[tag=af_stage_audio] run function af:music/clear',cmd('loop53')]
 F['x/listen'].unshift(studio.state(3,cmd('loop53')))
 studio.ticks.push(studio.state(3,iff('#delay53','1..',dec('delay53'))))
 for(const [i,t] of ['掌声','人声','电话'].entries()){
  const target=[1,2,0][i],key='tone53/'+i
  studio.ticks.push(studio.state(3,iff('#delay53',55-20*target,cmd(key))))
  fn(key,sound(['entity.villager.celebrate','block.note_block.flute','block.note_block.bit'][i]),bar('声纹 '+(target+1)+' · '+t))
  F['x/stem'+i].push(studio.state(3,iff('#delay53',0,cmd('touch53/'+i))))
  fn('touch53/'+i,'scoreboard players operation #mix af = #track af','execute unless score #mix af matches '+target+' run function af:loop53',iff('#mix',target,inc('#track')),iff('#mix',target,sound('block.amethyst_block.chime')),iff('#track',3,set('#act13',2)))
 }
 studio.ticks.push(studio.state(3,iff('#delay53',0,bar('按顺序还原音轨 ',count('track'),' / 3 · 总控台可重听'))))


 // Complete the photo story in person after the credits.
 F.init.push(set('#group53',0))
 F['click/table'].push(iff('#finished',1,iff('#tour53',1,iff('#group53',0,menu('曹子  手机给我。这一张你们都别走。',[['把手机架到桌边',765]])))))
 opt(765,'if score #finished af matches 1 if score #tour53 af matches 1 if score #night af matches 0 if score #group53 af matches 0 if entity '+dist('table',6),set('#group53',1),say('站到六号桌旁的金色光点里。大家都在镜头中才按快门。'))
 const spot='@a[x=18,y=64,z=35,dx=6,dy=3,dz=3]'
 live.push(active(0,iff('#group53',1,cmd('pose53'))))
 fn('pose53','particle end_rod 21.5 64.5 37 1 0.25 0.4 0.01 3','execute as @a unless entity @s[x=18,y=64,z=35,dx=6,dy=3,dz=3] run tag @s add out53','execute if entity '+spot+' unless entity @a[tag=out53] run function af:group53','tag @a remove out53')
 fn('group53',set('#group53',2),sound('block.tripwire.click_on'),title('第六张','这次没有人负责缺席。'),say('曹子  你看，不说马上到的时候，大家都在。'))
 F['again/741'].push(iff('#tour53',1,iff('#group53',0,hint('片尾结束后，回曹记六号桌拍一张合照。'))),iff('#group53',2,hint('▣ 曹记合影 · 拍摄者写着「十秒倒计时」。')))
 for(let i=12;i<=17;i++)fn('pulse/'+i,stages[i].ticks)
}
