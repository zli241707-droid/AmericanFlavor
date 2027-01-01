// 325: keep a walkable opening independent of door hinge or neighboring updates.
module.exports=({functions:F,pick,fn,cmd,menu,say})=>{
 const zone='x=66.5,y=64.5,z=18.5,distance=..4.5'
 const near='@s['+zone+']'
 const open='if block 66 64 18 air if block 66 65 18 air'
 const fallback=q=>q===6?menu('325 室的锁亮了。',[['打开 325 室',327]]):menu('一短，两长。门外的人没再敲。',[['打开 325 室，看看是谁',327]])
 fn('entry/clear','fill 66 64 18 66 65 18 air replace iron_door')
 for(const q of [6,14]){
  const [, ...after]=F['use/'+q]
  fn('entry/pass'+q,after)
  fn('use/'+q,cmd('entry/clear'),
   'execute unless block 66 64 18 air run '+say('门口被挡住了，请退后一步再试。','@s','red'),
   'execute unless block 66 65 18 air run '+say('门框上方有障碍。','@s','red'),
   'execute '+open+' run function af:entry/pass'+q)
 }
 for(const q of [6,14])fn('entry/ready'+q,fallback(q),'tag @s add af_at327')
 fn('entry/maintain',
  'execute unless entity @e[type=interaction,tag=af_door,x=66.5,y=64,z=18.5,distance=..2] run summon interaction 66.5 64 18.5 {Tags:["af_prop","af_door"],width:1.5f,height:2.0f,response:1b}',
  'execute as @a[tag=af_at327] unless entity '+near+' run tag @s remove af_at327',
  ...[6,14].map(q=>'execute if score #q af matches '+q+' as @a[tag=!af_at327,'+zone+'] run function af:entry/ready'+q),
  ...['7..10','15..'].flatMap(range=>[64,65].map(y=>'execute if score #q af matches '+range+' if block 66 '+y+' 18 iron_door run function af:entry/clear')))
 F.hud.push('execute if loaded 66 64 18 run function af:entry/maintain')
 F.join.push('tag @s remove af_at327')
 for(const q of [6,14]){
  F['step/'+q].push('tag @a remove af_at327')
  F.phone.push('execute if score #q af matches '+q+' if entity '+near+' run '+fallback(q))
 }
 pick.push('execute if score @s af_pick matches 327 unless entity '+near+' run '+say('请靠近 325 室门口再开门。','@s'),
 'execute if score @s af_pick matches 327 if entity '+near+' run function af:click/door')
 fn('click/door','scoreboard players operation #old af = #q af',
 'execute if score #old af matches ..5 run '+say('还没领钥匙。先完成入境，乘 07 路到潮汐街。','@s'),
 'execute if score #old af matches 11..13 run '+say('门禁断电。取手电、查看合影，再修配电箱。','@s'),
 ...[6,14,15].map(q=>'execute if score #old af matches '+q+' run function af:use/'+q),
 ...['7..10','16..'].map(r=>'execute if score #old af matches '+r+' run function af:entry/clear'))
}
