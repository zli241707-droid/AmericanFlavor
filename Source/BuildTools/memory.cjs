// An apartment on both sides of the date line. It only opens on subsequent journeys.
exports.build=(s,f,sign)=>{
 f(16,-6,7,44,2,24,'white_terracotta')
 f(17,-5,8,43,1,23,'air')
 f(17,-6,8,43,-6,23,'dark_oak_planks')
 f(30,-5,8,30,1,20,'polished_blackstone_bricks')
 for(const x of [23,37]){
  f(x-6,-6,8,x+6,-6,18,'birch_planks')
  f(x-6,-5,19,x+6,1,19,'green_terracotta')
  f(x-1,-5,19,x+1,-2,19,'air')
  f(x-3,-5,13,x+3,-5,16,'gray_carpet')
  for(const k of [-5,5]){
   f(x+k,-5,8,x+k,-1,10,'bookshelf')
   f(x+k,-5,16,x+k,-5,18,'spruce_slab')
   s(x+k,0,14,'sea_lantern')
  }
  f(x-3,-3,7,x+3,-1,7,'light_blue_stained_glass')
  f(x-3,-3,6,x+3,-1,6,'sea_lantern')
  f(x-4,-5,11,x+4,-5,11,'spruce_planks')
  s(x-3,-4,11,'lantern')
  s(x,-4,11,'flower_pot')
  s(x+3,-4,11,'cake')
  s(x,-5,12,'spruce_stairs[facing=south]')
  s(x,0,18,'sea_lantern')
  s(x,0,22,'sea_lantern')
  sign(x-2,-5,20,0,[x===23?'周四 · 原件':'周四 · 副本',x===23?'19:26':'19:27','325 室',''])
 }
 f(29,-5,22,31,-5,22,'yellow_carpet')
 s(30,-5,20,'jukebox')
}
exports.events=({F,fn,live,cmd,opt,dist,at,iff,set,inc,say,menu,title,sound,bar})=>{
 const inRoom=c=>iff('#night',11,c)
 const start='tp @a 30.5 -5 22.5 180 0'
 const link=iff('#cycle','1..',iff('#proof',0,menu('收件箱 · 来自下一次周四',[['恢复损坏的宿舍备份',630]])))
 for(let i of [7,8])F['use/'+i].push(link)
 F.init.push(set('#proof',0),set('#copyroom',0),set('#delta',0),set('#rush',0))
 const active='if score #q af matches 8 if score #cycle af matches 1.. if score #proof af matches 0 if score #night af matches 0 if entity '+dist('pc',6)
 opt(630,active,set('#night',11),'tag @a remove movingmac',start,cmd('duplicate'),title('被借走的一分钟','左边是原件。到右边找唯一不同的东西。'))
 F.safe.push(inRoom(start.replace('@a','@s')))
 F['tap/410'].push(inRoom(start))
 F['tap/411']=[...F['tap/411'].map(c=>'execute unless score #night af matches 11 run '+c),inRoom(cmd('deskreturn'))]
 fn('deskreturn',set('#night',0),'tp @a 66.5 64 13.5 180 0',say('右键电脑继续。'))
 const changes=[['lantern','soul_lantern','他把灯换成了夜里不刺眼的蓝光。'],['flower_pot','potted_poppy','你以为花是房东的。收据上签的是陈嘉乐。'],['cake','cake[bites=3]','你忘了他的生日。他替你吃了半块蛋糕。']]
 // Endings change the order, not the solution visible on each desk.
 fn('duplicate','scoreboard players operation #delta af = #copyroom af',
 iff('#stamp0',1,inc('#delta')),set('#three',3),'scoreboard players operation #delta af %= #three af',
 changes.flatMap(([a,b],i)=>['setblock '+(34+3*i)+' -4 11 '+a,iff('#delta',i,'setblock '+(34+3*i)+' -4 11 '+b)]))
 for(const [i,[a,b,text]] of changes.entries()){
  const key='diff'+i
  F.props.push('summon interaction '+(34.5+i*3)+' -4 11.5 {Tags:["af_prop","af_'+key+'"],width:1.1f,height:1.2f,response:1b}')
  F.interact.unshift(inRoom('execute if entity @s[tag=af_'+key+'] if score #rush af matches 0 if score #copyroom af matches ..2 run function af:'+key))
  fn(key,'execute unless score #delta af matches '+i+' run '+say('两边一样。灯、盆栽、蛋糕，再看一眼。'),iff('#delta',i,cmd('confirm/'+i)))
  fn('confirm/'+i,set('#rush',25),inc('#copyroom'),sound('block.amethyst_block.chime'),start,say(text),iff('#copyroom','..2',cmd('duplicate')),iff('#copyroom',3,cmd('recover')))
 }
 fn('recover',set('#proof',1),inc('#trust'),cmd('deskreturn'),title('19:27','恢复录音 · 你以前也来过。'),say('陈嘉乐  那一晚你没说马上到。你没说话，敲了三下门。'))
 live.push(inRoom('execute if score #rush af matches 1.. run scoreboard players remove #rush af 1'),inRoom(bar('左室原件 · 右键右室桌上不同的东西     ',{score:{name:'#copyroom',objective:'af'}},' / 3')))
 F['use/26'].push(iff('#proof',1,say('耳机里传来敲门声。一短，两长。','@s')))
 F['last/116'].push(iff('#proof',1,sound('block.wooden_door.open')))
 F['last/155'].push(iff('#proof',1,sound('block.wooden_door.close')))
 F['last/198'].push(iff('#proof',1,sound('block.wooden_door.open')))
 fn('knock',set('#stamp4',1),say('门外的人  别开麦了。给我开门。'),sound('block.bell.use'))
 F['last/396'].push('execute if score #proof af matches 1 if score #owed af matches 0 if score #votes af matches ..-1 run function af:knock')
 F['again/601'].push(iff('#stamp4',1,say('◆ 19:27 · 第三声敲门','@s','gold')))
}
