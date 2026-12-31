// A reply belongs to the scene that displays it. Never carry choice buttons over.
module.exports=({F,fn,set,inc,iff,cmd,menu,say,sound,live,pick,J,txt,at})=>{
 for(const name of ['audition','east/enrol','jam/finish','option/46','option/52','option/56','use/12','use/19','use/2','use/3',...Array.from({length:6},(_,i)=>'option/'+(10+i))]){
  const a=F[name].flat(Infinity).filter(Boolean)
  const index=a.findIndex(c=>c.startsWith('function af:step/'))
  if(index<0)throw Error('missing transition '+name)
  const reply=c=>c.startsWith('function af:talk/')||c.startsWith('tellraw @a ')&&!c.includes('clickEvent')
  const before=a.slice(0,index)
  F[name]=[...before.filter(c=>!reply(c)),a[index],...before.filter(reply),...a.slice(index+1)]
 }
 // Preserve local position across ordinary re-logins only. Death, new saves, jumps
 // between chapters, below-ground challenges and combat all use the checkpoint.
 F.load.unshift('scoreboard objectives add af_savedQ dummy')
 F.join.unshift('tag @s remove resume60',
  'execute at @s if entity @s[tag=af_here,y=63,dy=14] unless score @s af_death matches 1.. if score @s af_savedQ = #q af if score @s af_epoch = #epoch55 af if score #q af matches 1..23 unless score #q af matches 5 if score #night af matches 0 run tag @s add resume60')
 F.join=F.join.map(c=>c===cmd('safe')?'execute unless entity @s[tag=resume60] run function af:safe':c)
 live.push('execute as @a unless score @s af_savedQ = #q af run scoreboard players operation @s af_savedQ = #q af')
 F['step/1'].push('tag @a remove af_boarded')
 // Distances are drawn once by the client. Keep timed warnings and hints.
 for(let i=0;i<28;i++)F['nav/'+i]=F['nav/'+i].filter(c=>!c.includes('◇ ≤'))
 F['step/2'].push(sound('block.note_block.bit'))
 // Optional shared investigation. The exact counter and roof are interactive.
 const room='if score #night af matches 0 if score #q af matches 16..23'
 const near=(x,y,z)=>'if entity @s[x='+x+',y='+y+',z='+z+',distance=..4.5]'
 F.init.push(set('#parcel60',0))
 function point(tag,x,y,z,label,item,body){
  F.props.push('summon interaction '+x+' '+y+' '+z+' {Tags:["af_prop","af_'+tag+'"],width:1.1f,height:1.4f,response:1b}',
   'summon item_display '+x+' '+(y+.7)+' '+z+' {Tags:["af_prop"],billboard:"center",item:{id:"minecraft:'+item+'",Count:1b}}',
   'summon text_display '+x+' '+(y+1.55)+' '+z+' {Tags:["af_prop"],billboard:"center",text:'+J(J(txt(label,'gold')))+'}')
  F.interact.unshift('execute if entity @s[tag=af_'+tag+'] on target at @s '+near(x,y,z)+' run function af:slip60/'+tag)
  fn('slip60/'+tag,'execute if score #q af matches ..15 run '+say('店员  夜班交接后再来吧。','@s'),
   'execute if score #q af matches 24.. run '+say('店员  这班飞机已经落地了。','@s'),
   body.map(c=>'execute '+room+' run '+c))
 }
 point('counter60',54.5,64,14.5,'午夜便利亭 · 代领','chest',[
  iff('#parcel60',0,menu('店员  寄件人说，拿两张登机牌来就给你。两张，怎么只有一个人？',[['去公寓屋顶找票根',1100]])),
  iff('#parcel60',1,say('沿公寓外梯上屋顶。看两张票里，哪个座位空着？','@s')),
  iff('#parcel60',2,menu('店员  空着的座位是？',[['07A',1101],['07B',1102]])),
  iff('#parcel60',3,say('店员  有人把第二杯的吸管也拆了。以为你很快就来。','@s'))])
 point('roof60',67.5,75,13.5,'舷窗 07A · 旧登机牌','paper',[
  iff('#parcel60',0,say('两张登机牌。背面有午夜便利亭的取货码。','@s')),
  iff('#parcel60',1,cmd('slip60/roof')),iff('#parcel60',2,say('票根背后写着「靠窗的留给你」。回便利亭核对空座。','@s')),
  iff('#parcel60',3,say('风味人  原来你也想看看窗外。','@s'))])
 fn('slip60/roof',set('#parcel60',2),sound('item.book.page_turn'),say('陈嘉乐  你晕机，靠窗的留给你。我的票没撕。看旁边的牌子。'))
 for(const [id,n,c] of [[1100,0,'open'],[1101,2,'wrong'],[1102,2,'claim']]){
  pick.push('execute if score @s af_pick matches '+id+' '+room+' '+near(54.5,64,14.5)+' if score #parcel60 af matches '+n+' run function af:slip60/'+c)
 }
 fn('slip60/open',set('#parcel60',1),say('店员  公寓外梯通屋顶。上去看看谁没登机。'))
 fn('slip60/wrong',say('店员  07A 的票已经撕过了。再看看另一张。','@s'))
 fn('slip60/claim',set('#parcel60',3),inc('#trust'),sound('block.barrel.open'),say('陈嘉乐  杯子给你留在便利亭了。我签不了你的到，但可以替你接水。'))
 F['last/155'].push(iff('#parcel60',3,'summon item_display 21.4 65.4 41.6 {Tags:["lastSet"],item:{id:"minecraft:paper",Count:1b}}'))
 live.push(at(27,iff('#finish',1,iff('#t',177,iff('#parcel60',3,say('风味人  这次，靠窗的给你。'))))))
}
