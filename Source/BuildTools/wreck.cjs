// The sunken refrigerated freighter "Tomorrow". All compartments are connected underwater.
exports.build=(s,f)=>{
 const water='water[level=0]',steel='oxidized_copper',light='sea_lantern'
 f(1,-35,0,80,-13,44,'dark_prismarine')
 f(2,-34,1,79,-14,43,water)
 f(2,-34,1,79,-34,43,'gravel')
 for(let x=4;x<=78;x+=5)for(let z=2;z<=43;z+=5){
  let y=-34+(x*17+z*13)%4
  f(x-1,-34,z-1,x+1,y,z+1,'tuff')
  s(x,y+1,z,(x+z)%3?'prismarine':'sea_lantern')
 }
 // stepped hull, central aisle, visible ribs and a split bow
 for(let x=9;x<71;x++){
  const r=Math.min(x-6,75-x,11)
  for(let y=-31;y<-22;y++){
   let w=r-Math.max(0,-28-y)
   for(const side of [-1,1])s(x,y,22+w*side,y===-24&&x%3===0?'cyan_stained_glass':y===-23?'red_concrete':steel)
   if(y===-31||y===-23)f(x,y,22-w,x,y,22+w,y===-31?'dark_oak_planks':'weathered_cut_copper')
  }
  if(x%5===0){
   f(x,-24,23-r,x,-24,21+r,'stripped_dark_oak_log[axis=z]')
   s(x,-25,22,light)
  }
 }
 f(9,-30,19,10,-23,25,steel); f(70,-30,18,70,-23,26,steel)
 f(9,-30,21,10,-27,23,water)
 f(12,-31,22,64,-31,22,'yellow_concrete')
 for(let x=10;x<69;x+=4)s(x,-31,22,light)
 for(let x of [24,39,54]){
  f(x,-30,12,x,-24,32,'waxed_cut_copper')
  f(x,-30,21,x,-27,23,water)
  f(x,-26,20,x,-26,24,light)
 }
 // pump room and backup fuse, refrigerated cargo and Captain's log
 for(let z of [14,29])for(let x of [17,29,44,49]){
   f(x,-30,z,x+2,-28,z+1,x%2?'stripped_spruce_log':'blue_ice')
   s(x+1,-27,z,light)
 }
 for(let x=13;x<54;x+=9)f(x,-29,13,x,-29,31,'cut_copper')
 for(let x=13;x<54;x+=9)f(x,-29,17,x,-29,27,water)
 f(25,-30,30,38,-30,30,'dark_prismarine')
 f(14,-31,16,14,-31,22,'orange_concrete')
 f(32,-31,22,32,-31,27,'lime_concrete')
 for(let [x,z] of [[6,22],[21,22],[36,22],[50,22],[57,22]]) {
  f(x-1,-31,z-1,x+1,-31,z+1,'light_blue_concrete')
  s(x,-31,z,light)
 }
 for(let [x,z,b] of [[14,16,'redstone_block'],[32,27,'emerald_block'],[47,22,'lodestone'],[58,16,'blue_concrete'],[58,28,'red_concrete'],[66,22,'gold_block'],[62,22,'pearlescent_froglight']])s(x,-30,z,b)
 f(54,-30,21,54,-27,23,'blue_ice')
 // Mouth and movable upper shell
 for(let x=59;x<=65;x++){
  let r=4-Math.abs(x-62)
  f(x,-31,22-r,x,-31,22+r,'quartz_bricks')
  f(x,-27,22-r,x,-27,22+r,'purpur_block')
 }
 f(45,-22,15,53,-20,29,'weathered_copper')
 for(const [x,z] of [[56,22],[65,16],[65,28]])s(x,-30,z,'cut_copper')
 f(45,-21,16,53,-21,28,'cyan_stained_glass')
 f(49,-19,21,49,-14,21,'polished_basalt')
}
exports.events=({F,live,fn,cmd,menu,say,iff,at,set,inc,sound,title,J,txt,dist,opt,bar,count,dec})=>{
 const wet=c=>iff('#night',10,c),step=(n,c)=>iff('#cargo',n,c)
 const ice='fill 54 -30 21 54 -27 23 blue_ice',thaw='fill 54 -30 21 54 -27 23 water'
 const checkpoint=(x,s='@a')=>'tp '+s+' '+(x+.5)+' -29.8 22.5 -90 8'
 const points=[6,21,36,57]
 const reset=who=>points.map((x,i)=>step(i,checkpoint(x,who)))
 F.load.unshift('scoreboard objectives add af_air dummy')
 F.init.push(set('#cargo',0),set('#wave',0),set('#shield',3),set('#killshell',0))
 F.cache.push(say('会员卡边缘浮出船名「明天号」。回码头找小周，能赶上最后一次潜航。'))
 const entry=menu('小周  ·  卡里还剩一趟潜航。',[['进入沉船',620]])
 F['click/pier'].push(iff('#dive',3,step('..3',at(20,entry))),iff('#dive',3,step('..3',iff('#finished',1,entry))))
 opt(620,'if score #night af matches 0 if score #cargo af matches ..3 if score #dive af matches 3 if entity '+dist('pier',6),at(20,cmd('cargo/board')),iff('#finished',1,cmd('cargo/board')))
 fn('cargo/board',set('#night',10),set('#wave',0),set('#shield',3),set('#breach',0),'scoreboard players set @a af_air 600',step('..2',ice),step(3,thaw),reset('@a'),
 title('明天号','沿黄线向东 · 蓝底灯附近补气'),say('氧气独立计算。耗尽返回最近隔舱，手机可离开。'))
 F.safe.push(...reset('@s').map(c=>wet(c)),wet('scoreboard players set @s af_air 600'))
 F['tap/410'].push(...reset('@a').map(c=>wet(c)))
 F.backstreet.unshift(wet(cmd('cargo/clean')))
 fn('cargo/clean','effect clear @a water_breathing','effect clear @a night_vision','execute as @a[scores={af_cue=4}] run function af:music/clear','kill @e[tag=shellalarm]')
 const buoys=[6,21,36,50,57]
 const ticks=['effect give @a water_breathing 4 0 true','effect give @a night_vision 14 0 true','scoreboard players remove @a af_air 1',
 buoys.flatMap(x=>['scoreboard players set @a[x='+(x+.5)+',y=-29,z=22.5,distance=..2.7] af_air 600','particle bubble '+(x+.5)+' -29 22.5 .2 .3 .2 .01 3 force']),
 'execute as @a[scores={af_air=..0}] run function af:cargo/refill','scoreboard players set #twenty af 20','execute as @a run scoreboard players operation @s af = @s af_air','execute as @a run scoreboard players operation @s af /= #twenty af',
 ...['沿橙线找左舷保险丝','沿绿线查右舷冷柜','沿黄线打开 3 号舱门',''].slice(0,3).map((t,i)=>step(i,'execute as @a run title @s actionbar '+J(['',txt(t,'yellow'),txt('    氧气 '),{score:{name:'@s',objective:'af'}},txt(' 秒')]))),
 step(3,cmd('shell/tick'))]
 fn('cargo/swim',ticks);live.push(wet(cmd('cargo/swim')))
 fn('cargo/refill',reset('@s'),'scoreboard players set @s af_air 600',say('自动救援 · 已回到本舱蓝灯。','@s'))
 function item(key,x,z,label,...a){
  F.props.push('summon interaction '+(x+.5)+' -30 '+(z+.5)+' {Tags:["af_prop","af_'+key+'"],width:1.5f,height:2f,response:1b}',
    'summon text_display '+(x+.5)+' -27.95 '+(z+.5)+' {Tags:["af_prop"],billboard:"center",alignment:"center",text:'+J(J(txt(label,'yellow')))+'}')
  F.interact.unshift(wet('execute if entity @s[tag=af_'+key+'] on target at @s run function af:cargo/'+key))
  fn('cargo/'+key,a)
 }
 item('fuse',14,16,'01 备用保险丝',step(0,cmd('cargo/power')))
 fn('cargo/power',set('#cargo',1),sound('block.beacon.activate'),say('冷柜通电。出舱后向右，沿绿色地板查货号。'))
 item('manifest',32,27,'02 冷柜封签',step(0,say('停电。先取橙色支路的保险丝。')),step(1,cmd('cargo/list')))
 fn('cargo/list',set('#cargo',2),say('冷柜 327 · 六只蚝，一盒生日蜡烛。运费付款人把姓名划掉了。'))
 item('bulkhead',47,22,'03 舱门',step('..1',say('请核验冷柜封签。')),step(2,cmd('cargo/unseal')))
 fn('cargo/unseal',set('#cargo',3),thaw,checkpoint(57),set('#wave',0),set('#breach',0),set('#dive60',0),set('#shield',3),
 'execute as @a[tag=!af_quiet] at @s run function af:music/preview/boss',title('吞潮者','紫壳抬起时敲击发光侧的共鸣器'),say('闭壳时退回蓝灯，或在开壳期敲对目标。三次失误重置本场。'))
 const tune=[['蓝',58,16],['红',58,28],['金',66,22]]
 const lift='fill 59 -27 18 65 -27 26 water'
 const close='fill 59 -27 18 65 -27 26 purpur_block'
 const wave=[inc('#wave'),iff('#wave',1,close),iff('#wave',46,lift),iff('#wave',46,sound('block.conduit.activate'))]
 for(let [i,[name,x,z]] of tune.entries()){
   const cond=(a)=>iff('#breach',i,a),end=216-i*20
   item('chime'+i,x,z,name+' · 共鸣器',step(3,'execute if score #breach af matches '+i+' if score #wave af matches 46..'+(end-1)+' run function af:shell/hit'+i),step(3,iff('#wave','1..45',say('壳还没打开。','@s'))))
   fn('shell/hit'+i,sound('block.amethyst_block.chime',1+i*.2),set('#wave',0),inc('#breach'),i===2?cmd('shell/dive'):say('壳出现裂纹。换边，先回蓝灯补气。'))
   wave.push(cond(iff('#wave','1..45',bar('蓄潮 · 准备去'+name+'色共鸣器    余量 ',count('shield')))),
    cond(iff('#wave','46..','execute as @a run title @s actionbar '+J(['',txt('开壳 · 右键'+name+'色   ','yellow'),txt('氧气 '),{score:{name:'@s',objective:'af'}},txt(' 秒')]))),
    cond('particle end_rod '+(x+.5)+' -28.6 '+(z+.5)+' .2 .2 .2 .01 4 force'),
    cond(iff('#wave',end-35,sound('entity.guardian.ambient'))),cond(iff('#wave',end,cmd('shell/surge'))))
 }
 // Once the shell cracks, read the arrows, then replay the colours backwards.
 fn('shell/dive',set('#dive60',1),set('#wave',0),lift,checkpoint(57),'scoreboard players set @a af_air 600',title('倒灌','跟随气泡 · 先到蓝灯旁的排水阀'))
 const valves=[[56,22,'排水阀'],[65,16,'右舷阀'],[65,28,'尾舱阀']]
 const flood=[inc('#wave')]
 valves.forEach(([x,z,name],i)=>{
  const v=i+1
  item('valve60'+v,x,z,name,step(3,iff('#dive60',v,cmd('shell/turn'+v))))
  fn('shell/turn'+v,inc('#dive60'),set('#wave',0),sound('block.iron_trapdoor.open'),i===2?checkpoint(57):'particle bubble '+x+' -29 '+z+' .4 .5 .4 .02 32 force')
  flood.push(iff('#dive60',v,'particle end_rod '+(x+.5)+' -29 '+(z+.5)+' .2 .4 .2 .02 6 force'),iff('#dive60',v,bar('右键'+name+' · '+['蓝灯边','东北角','东南角'][i]+'    氧气 ',{score:{name:'@s',objective:'af'}})))
 })
 const order=[2,0,1]
 for(let j=0;j<3;j++){
  const [name,x,z]=tune[order[j]]
  flood.push(iff('#dive60',4,iff('#wave',15+j*38,sound('block.conduit.activate'))),
    iff('#dive60',4,iff('#wave',(15+j*38)+'..'+(45+j*38),bar('声呐 '+(j+1)+' / 3   '+name+' · 稍后倒序敲击'))),
    iff('#dive60',4,iff('#wave',(15+j*38)+'..'+(45+j*38),'particle end_rod '+(x+.5)+' -29 '+(z+.5)+' .4 .3 .4 .01 10 force')))
 }
 flood.push(iff('#dive60',4,iff('#wave',125,set('#dive60',5))))
 for(let i=0;i<3;i++){
  const old=F['cargo/chime'+i]
  fn('shell/normal'+i,old)
  F['cargo/chime'+i]=[step(3,iff('#dive60',0,cmd('shell/normal'+i))), 'scoreboard players operation #echo60 af = #dive60 af']
  for(let j=0;j<3;j++){
   const ok=i===order[2-j]
   F['cargo/chime'+i].push(step(3,iff('#echo60',5+j,cmd('shell/'+(ok?'answer'+j:'replay')))))
  }
  flood.push(iff('#dive60',5+i,bar('倒序敲击   '+i+' / 3   ·   敲错重听    氧气 ',{score:{name:'@s',objective:'af'}})))
  fn('shell/answer'+i,sound('block.conduit.activate'),i===2?cmd('shell/win'):inc('#dive60'))
 }
 fn('shell/replay',set('#dive60',4),set('#wave',0),checkpoint(57),sound('block.note_block.bass'))
 fn('shell/flood',flood)
 fn('shell/first',wave)
 fn('shell/tick',iff('#dive60',0,cmd('shell/first')),iff('#dive60','1..',cmd('shell/flood')))
 fn('shell/surge',set('#wave',0),'execute unless entity @a[x=57.5,y=-29,z=22.5,distance=..2.7] run scoreboard players remove #shield af 1',checkpoint(57),sound('entity.generic.splash'),iff('#shield',0,cmd('shell/lose')))
 fn('shell/lose',set('#shield',3),set('#breach',0),set('#dive60',0),title('氧压归零','从蓝色重新开始，不重走货舱。'))
 fn('shell/win',set('#cargo',4),set('#night',0),set('#killshell',1),inc('#cash',150),inc('#trust'),cmd('cargo/clean'),'tp @a 64.5 64 42.5 180 0',title('曹子最后的菜单','打捞费 150 · 找回蜡烛盒'),say('七年前的收据背面是陈嘉乐的字。「就说是店里送的，别让他以为生日也要还钱。」'))
 F['use/22'].unshift(iff('#killshell',1,say('档案员   蜡烛盒上的水印跟签名一样。陈嘉乐。','@s')))
 F['last/155'].push(iff('#killshell',1,'particle flame 21.5 65.35 40.5 .2 0 .2 0 8 force'))
}
