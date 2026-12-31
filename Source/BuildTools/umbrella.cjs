// The public messages stay in chronological order. Pair a draft with the message that prompted it.
module.exports=({F,fn,cmd,set,inc,iff,at,say,sound,J,txt})=>{
 const rows=[
  ['打印店 14:31 · 两张登机牌？','我打印了两份。怕你把第一份弄丢。'],
  ['气象台 19:27 · 大雨转暴雨','伞在我这儿。你坐公交，我去站牌底下等。'],
  ['曹记 19:25 · 第六副餐具退单','不是说算了就不等了。是让曹子先下班。']
 ]
 const target=[0,5,3], state=(k,c)=>iff('#pair60',k,c)
 F.init.push(set('#pair60',0))
 F.walk.push(say('陈嘉乐  长廊左手边有三张纸。试试把它们放回对应时间的消息旁。'))
 const interact=(key,x,z,actions)=>{
  F.chairs.push('summon interaction '+x+' 55 '+z+' {Tags:["af_prop","af_echo","'+key+'"],width:1.4f,height:2f,response:1b}')
  F.interact.unshift('execute if entity @s[tag='+key+'] if score #q af matches 25 if score #walk af matches 1 on target at @s run function af:mail/'+key)
  fn('mail/'+key,actions)
 }
 for(let i=0;i<3;i++){
  const z=13.3+i*6,key='af_draft60'+i
  F.chairs.push('summon text_display 8.5 56.6 '+z+' {Tags:["af_echo"],alignment:"center",billboard:"center",text:'+J(J(txt('▧ '+rows[i][0],'yellow')))+'}')
  interact(key,8.5,z,[iff('#file60'+i,1,say('已经归档。','@s')),iff('#file60'+i,0,set('#held60',i+1)),iff('#file60'+i,0,say(rows[i][0]+' · 右键一分钟后的消息。','@a'))])
  F.init.push(set('#file60'+i,0))
  fn('mail/match'+i,set('#held60',0),set('#file60'+i,1),inc('#pair60'),sound('block.amethyst_block.chime'),say('陈嘉乐  '+rows[i][1]),
   state(3,inc('#trust')),state(3,'summon item_display 6.5 56 29 {Tags:["af_echo"],item:{id:"minecraft:blue_banner",Count:1b},billboard:"center"}'),
   state(3,say('空椅背后多了一把蓝伞。')))
 }
 F.init.push(set('#held60',0))
 for(let j=0;j<6;j++){
  const i=target.indexOf(j)
  interact('af_stamp60'+j,j%2?9.5:3.5,15.5+6*Math.floor(j/2),[
   iff('#held60',0,say('先右键金色票据，再找一分钟后的消息。','@s')),
   ...rows.map((_,k)=>iff('#held60',k+1,k===i?cmd('mail/match'+k):say('时间对不上。票据还在你手上。','@s')))])
 }
 F['nav/25']=F['nav/25'].filter(x=>!x.includes('右键尽头空椅子'))
 F['nav/25'].push(iff('#walk',1,state(3,'title @a actionbar '+J(txt('三张票据已归档 · 右键空椅回信','gold')))))
 F['nav/25'].push(iff('#walk',1,iff('#pair60','0..2','title @a actionbar '+J(txt('可选 · 金色票据 → 一分钟后的消息   /   空椅回信','gold')))))
 F['last/155'].push(state(3,say('曹子  门后那把伞，他每回走都故意忘了拿。')))
}
