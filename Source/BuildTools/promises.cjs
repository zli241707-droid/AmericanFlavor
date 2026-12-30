// Echo chamber. Every route is traversable with one player, no timed failure.
exports.build=(s,f,sign)=>{
 f(93,-32,-13,120,-13,46,'black_concrete');f(94,-31,-12,119,-14,45,'air')
 f(94,-31,-12,119,-31,45,'blue_stained_glass')
 for(let z=-11;z<46;z+=4)for(let x=95;x<120;x+=4)s(x,-32,z,'sea_lantern')
 for(const [i,z] of [39,24,9,-6].entries()){
  const mat=['polished_blackstone','spruce_planks','quartz_bricks','dark_prismarine'][i]
  f(95,-25,z-4,118,-25,z+4,mat)
  for(const x of [96,117]){f(x,-24,z,x,-24,z+1,'dark_oak_stairs');s(x,-24,z-1,'barrel');s(x,-23,z-1,'flower_pot')}
  for(const x of [98,115]){f(x,-20,z,x,-14,z,'chain');s(x,-21,z,'ochre_froglight')}
  for(let x=102;x<112;x++)s(x,-25,z,i===3?'ochre_froglight':'yellow_concrete')
  if(i===3)break
  for(let x of [100,112]){
   f(x,-25,z-10,x+2,-25,z-5,'purple_stained_glass')
   f(x,-25,z-4,x+2,-25,z-4,'sea_lantern')
  }
 }
 f(103,-24,-10,111,-19,-10,'tinted_glass')
}
exports.events=({F,fn,cmd,live,iff,at,inc,set,bar,sound,say,title,J,txt,opt,menu})=>{
 const room=c=>iff('#night',19,c),phase=(i,c)=>iff('#bird54',i,c)
 const warp=(i,p='@a')=>'tp '+p+' 106.5 -24 '+(41.5-15*i)+' 180 10'
 F.init.push(set('#bird54',0),set('#honest54',0),set('#apology54',0))
 const here='if score #night af matches 19'
 const verses=[
 ['曹子 · 那晚你来了吗？','按时到了','没赶上','没赶上','按时到了','#late','1..','曹子  这次我只做了五份。','曹子  你进门的时候我还在切姜。'],
 ['万学斌 · 你把笑声留在原卷里了吗？','留着','剪了','剪了','留着','#forgery54',813,'万学斌  你剪掉的是我最难看的五秒。','万学斌  这份证据，咱俩一起签。'],
 ['陈嘉乐 · 演出最后留下了什么？','精修','原声','原声','精修','#singer',1,'陈嘉乐  你听见我在台下叫你了。','陈嘉乐  掌声很响。我那句没录进去。']
 ]
 fn('migrate',set('#honest54',1),set('#night',19),cmd('birdhome'),title('鸽子的迁徙','走符合事实的桥。记不清就回头看留声机。'))
 fn('birdhome',...[0,1,2,3].map(i=>phase(i,warp(i))))
 F.safe.push(...[0,1,2,3].map(i=>room(phase(i,warp(i,'@s')))))
 F['tap/410'].push(room(cmd('birdhome')))
 F['tap/411'].unshift(room(cmd('birdleave')))
 fn('birdleave',set('#night',0),'tp @a 61.5 64 14.5 0 5',say('右键公寓合影继续。'))
 for(const id of [61,62]){fn('birdchoice/'+id,F['option/'+id].map(c=>c===cmd('walk')?cmd('migrate'):c));F['option/'+id]=[iff('#honest54',0,cmd('birdchoice/'+id))]}
 F['use/25'].unshift(iff('#honest54',1,cmd('migrate')))
 F['use/25']=F['use/25'].map((c,i)=>i?iff('#honest54',0,c):c)
 const line=(key,x,z,label,...args)=>{
  const p=(x+.5)+' -24 '+(z+.5),tag='af_bird'+key
  F.props.push('setblock '+x+' -24 '+z+' jukebox','summon interaction '+p+' {Tags:["af_prop","'+tag+'"],width:1.35f,height:1.7f,response:1b}','summon text_display '+(x+.5)+' -22.1 '+(z+.5)+' {Tags:["af_prop"],billboard:"center",text:'+J(J(txt(label,'yellow')))+'}')
  F.interact.unshift(room('execute if entity @s[tag='+tag+'] on target at @s run function af:bird/'+key))
  fn('bird/'+key,args)
 }
 const pulses=['execute as @a[x=93,y=-32,z=-13,dx=27,dy=5,dz=59] run function af:birdreset']
 fn('birdreset',...[0,1,2,3].map(i=>phase(i,warp(i,'@s'))))
 for(let i=2;i>=0;i--){
  const z=39-i*15,[q,left,right,,,score,v,yes,no]=verses[i]
  const truth='if score '+score+' af matches '+v
  const match=i===0?'if score #dinner54 af matches 0':truth
  const opposite=match.replace('if score','unless score')
  line('play'+i,106,z+3,'留声机 · 回听',sound('block.note_block.bell'),'execute '+match+' run '+say(yes),'execute '+opposite+' run '+say(no))
  const c=[bar(q+'   ← '+left+'  /  '+right+' →')]
  for(const [j,x] of [100,112].entries()){
   const who='@a[x='+x+',y=-25,z='+(z-9)+',dx=2,dy=4,dz=3]'
   const ok=j?match:opposite,wrong=j?opposite:match
   c.push('execute '+wrong+' as '+who+' at @s run function af:birdwrong','execute '+ok+' if entity '+who+' run function af:birdpass/'+i)
  }
  fn('birdpass/'+i,inc('#bird54'),sound('block.beacon.activate'),warp(i+1),'execute '+match+' run '+say(yes),'execute '+opposite+' run '+say(no))
  fn('birdpulse/'+i,c)
  pulses.push(phase(i,cmd('birdpulse/'+i)))
 }
 F.init.push(set('#dinner54',0))
 F.ontime.push(set('#dinner54',1))
 fn('birdwrong','particle cloud ~ ~1 ~ .3 .2 .3 .03 12',sound('entity.parrot.fly'),cmd('birdreset'),say('回忆对不上。右键身后的留声机。','@s'))
 line('last',106,-8,'最后一张请帖 · 写下日期',phase(3,menu('这一次，你想答应什么？',[['周四我下厨',880],['我得先确认时间',881]])))
 pulses.push(phase(3,bar('最北端的留声机 · 给下一次见面留个准话')))
 fn('birdpulse',pulses);live.push(room(cmd('birdpulse')))
 for(const id of [880,881])opt(id,here+' if score #bird54 af matches 3 if entity @s[x=106.5,y=-24,z=-7.5,distance=..5]',set('#apology54',id),set('#honest54',2),set('#night',0),id===881?inc('#trust'):inc('#credit'),cmd('walk'))
 F['last/238'].push(iff('#apology54',880,say('曹子从围裙里掏出一串钥匙。周四，别把火开太大。')),iff('#apology54',881,say('陈嘉乐  我还是头一回看见你打开日历再回我。')))
}

