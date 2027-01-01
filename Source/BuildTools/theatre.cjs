// A post-credit repertory theatre. Three memory sets and a fourth, unlisted reel.
exports.build=(s,f,sign)=>{
 f(94,-8,-12,120,4,46,'black_concrete')
 f(95,-7,-11,119,3,45,'air')
 for(const [i,z] of [0,14,28,41].entries()){
  const floor=['spruce_planks','polished_granite','dark_oak_planks','dark_prismarine'][i]
  f(95,-8,z-7,119,-8,z+4,floor)
  f(95,-7,z-7,119,3,z-7,'black_concrete')
  f(102,-7,z-6,112,0,z-6,['orange_terracotta','green_terracotta','blue_terracotta','tinted_glass'][i])
  for(const x of [96,99,115,118]){
   f(x,-7,z-6,x,1,z-5,'red_wool')
   s(x,2,z-5,'shroomlight');s(x,-7,z+2,'lantern')
  }
  for(const x of [102,105,109,112]){s(x,2,z-1,'sea_lantern');s(x,-7,z+3,'dark_oak_stairs[facing=south]')}
  for(let x=98;x<117;x+=2)s(x,-8,z+1,'ochre_froglight')
  if(i===0){
   f(105,-7,-3,109,-7,-2,'dark_oak_planks')
   for(let x of [105,107,109])for(let k of [-4,-1])s(x,-7,k,'spruce_stairs[facing='+(k===-4?'north':'south')+']')
  }else if(i===1){
   for(let x of [103,111]){f(x,-7,z-4,x,-4,z-2,'bookshelf');s(x,-3,z-3,'lantern')}
   s(107,-7,z-2,'lectern[facing=south]');s(108,-7,z-2,'cartography_table')
  }else if(i===2){
   f(102,-7,z-4,112,-7,z-4,'packed_ice')
   for(let j=0;j<7;j++)s(104+j,-6,z-4,['orange','green','red','purple','white','brown','pink'][j]+'_stained_glass')
   s(107,-7,z-2,'brewing_stand')
  }else{
   f(104,-7,z-4,110,-7,z-4,'birch_planks');s(107,-6,z-4,'cake')
   s(106,-7,z-1,'dark_oak_stairs');s(108,-7,z-1,'dark_oak_stairs')
  }
 }
}
exports.events=({F,fn,cmd,pick,live,set,inc,iff,sound,say,title,menu,J,txt})=>{
 const playing=c=>iff('#night',20,c),roll=(i,c)=>iff('#film56',i,c)
 const select=(id,g,name)=>pick.push('execute if score @s af_pick matches '+id+' '+g+' run function af:screen/'+name)
 const showing='if score #night af matches 20'
 const options=[['六号桌 · 曹子',961],['代签 · 万学斌',962],['七月 · 冰箱',963],['散场',965]]
 const menuFor=(p)=>[menu('回声放映室 · 全队换景',options,p),'execute if score #watched0 af matches 1 if score #watched1 af matches 1 if score #watched2 af matches 1 run '+menu('片尾多出一格底片',[['生日 · 另一只手柄',964]],p)]
 F.init.push(set('#film56',0),set('#roll56',0),set('#secret56',0),...[0,1,2].map(i=>set('#watched'+i,0)))
 F['last/396'].push(say('散场后，手机夜班页多了一家放映室。坐到银幕另一边，看看朋友那晚经历了什么。'))
 F.phone.push(iff('#finished',1,menu('散场以后',[['回声放映室',960]])))
 select(960,'if score #finished af matches 1 if score #night af matches 0','start')
 fn('screen/start',set('#night',20),set('#film56',0),'tp @a 107.5 -7 2.5 180 4',menuFor('@a'))
 fn('screen/lobby',set('#film56',0),'kill @e[tag=reelcast]',menuFor('@a'))
 fn('screen/leave','kill @e[tag=reelcast]',set('#night',0),set('#film56',0),'tp @a 66.5 64 26.5 180 2',sound('block.wooden_door.close'))
 select(965,showing,'leave')
 F['tap/411'].unshift(playing(cmd('screen/leave')))
 F['tap/410'].push(playing(cmd('screen/lobby')))
 F.safe.push(playing('tp @s 107.5 -7 2.5 180 4'))
 const reels=[
  ['六号桌背面','曹子','那晚我也迟到了。','后厨那锅汤，是你说喜欢喝的。','我把你的那一碗，倒回锅里三回。','fisherman','bowl'],
  ['谁替谁签的到','万学斌','我笑的时候，他站在走廊里。','他说老师认得你的字，我学不像。','他把你的作业垫在下面，一笔一笔描。','librarian','paper'],
  ['七月底一定见','曹子','酒瓶排成一排，正好七个。','你问我，酒放久了会不会坏。','我以为你问的是我们俩。','fisherman','honey_bottle'],
  ['第二只手柄','陈嘉乐','我从来没缺过一个打游戏的人。','那天我许愿，以后谁迟到谁洗碗。','下一局，不用替我选角色了。','cartographer','red_candle']
 ]
 const run=[inc('#roll56')]
 for(const [i,[name,who,a,b,c,job,item]] of reels.entries()){
  const z=[0,14,28,41][i],id=i+1
  select(961+i,showing+' if score #film56 af matches 0'+(i===3?' if score #watched0 af matches 1 if score #watched1 af matches 1 if score #watched2 af matches 1':''),'reel'+i)
  fn('screen/reel'+i,'kill @e[tag=reelcast]',set('#film56',id),set('#roll56',0),'tp @a 107.5 -7 '+(z+2.5)+' 180 3',
    'summon villager 102.5 -7 '+(z-1.5)+' {'+require('./cast.cjs').hand(who)+'Tags:["reelcast","reelactor"],Silent:1b,NoAI:1b,Invulnerable:1b,Rotation:[-65f,0f],VillagerData:{type:"minecraft:plains",profession:"minecraft:'+job+'",level:3}}',
    'summon item_display 107.5 -5.65 '+(z-2.5)+' {Tags:["reelcast"],item:{id:"minecraft:'+item+'",Count:1b},billboard:"center"}',title(name,who+'  /  未发送'),sound('block.lever.click'),inc('#cut56'),'data modify storage af:feed ui.focus set value '+J({name,ax:102,ay:-6,az:z-2,bx:107,by:-6,bz:z-2}))
  const phase=[]
  for(let t=1;t<=64;t++)phase.push(iff('#roll56',t,'tp @e[tag=reelactor] '+(102.5+2.45*Math.sin(t*Math.PI/128)).toFixed(2)+' -7 '+(z-1.5)+' '+(-65+t*.35).toFixed(2)+' 3'))
  for(const [t,line] of [[24,a],[94,b],[164,c]])phase.push(iff('#roll56',t,say(who+'  '+line)))
  phase.push(iff('#roll56',91,sound('block.wooden_door.open')),iff('#roll56',147,'tp @e[tag=reelactor] 104.95 -7 '+(z-1.5)+' -28 22'),iff('#roll56',218,sound('block.note_block.bell')),iff('#roll56',231,cmd('screen/end'+i)))
  fn('screen/play'+i,phase)
  fn('screen/end'+i,i===3?[set('#secret56',1),say('陈嘉乐  下周四，你洗碗。我买菜。')]:set('#watched'+i,1),cmd('screen/lobby'))
  run.push(roll(id,cmd('screen/play'+i)))
 }
 fn('screen/project',run)
 live.push(playing(iff('#film56','1..',cmd('screen/project'))))
}
