// The Red Dirt lunch counter. Heat, choice and receipt are per player, never a team lock.
module.exports=({F,fn,live,pick,cmd,menu,say,set,J,txt})=>{
 const exec=(where,c)=>'execute '+where+' run '+c
 const own=(n,c)=>exec('if score @s af_grill matches '+n,c)
 const setOwn=(k,n)=>'scoreboard players set @s af_'+k+' '+n
 const phase=n=>setOwn('grill',n)
 const sear=n=>setOwn('sear',n)
 const valid='if score #night af matches 0 unless score #exam af matches 1.. unless score #cinema af matches 1.. unless score #dive af matches 1..'
 const open=['if score #q af matches 6..7','if score #q af matches 16 if score #cleared12 af matches 1 unless score #sub af matches 1..5 unless score #sub af matches 11','if score #q af matches 17..23','if score #q af matches 27 if score #finished af matches 1']
 const near='if entity @s[x=56.5,y=64,z=18.8,distance=..3.9]'
 const ping=(key,pitch=1)=>'playsound '+key+' master @s ~ ~ ~ 0.65 '+pitch
 const smoke='particle minecraft:campfire_cosy_smoke 56.5 65.13 18.5 .14 .03 .14 .01 3 normal @s'
 const sync=set('#sync55',5)
 // A private invitation. Dinner, combat and cutscene locks cannot be bypassed.
 fn('ok/offer','tag @s remove af_okopen',open.map(g=>exec(valid+' '+g,'tag @s add af_okopen')),
  exec('unless entity @s[tag=af_okopen]',say('66 号餐台在便利亭右侧。下车后或自由活动时再来。','@s')),
  exec('if entity @s[tag=af_okopen]',menu('俄克拉荷马州 · 66 号公路↵午夜便利亭旁，刷学生证免费做洋葱堡。',[['去餐台',1161],['留在原地',1169]])),
  'tag @s remove af_okopen')
 fn('ok/ride','tp @s 55.5 64 20.5 -149 9',ping('block.note_block.chime'),say('右键红棚下的铁板。吃完按 G 回主线。','@s'))
 fn('ok/order',own(0,phase(1)),'scoreboard players add @s af_ticket 1',sync,ping('block.note_block.bell',1.35))
 fn('ok/check',setOwn('okhere',0),open.map(g=>exec(valid+' '+g+' '+near,setOwn('okhere',1))))
 fn('ok/use',cmd('ok/check'),exec('if score @s af_okhere matches 1',cmd('ok/order')),
  exec('unless score @s af_okhere matches 1',say('夜班或考试结束后，来领学生餐。','@s')))
 // A marker sits just in front of the grill, above the counter's edge.
 fn('ok/props',
  'summon interaction 56.5 64 18.91 {Tags:["af_prop","af_okgrill"],width:1.08f,height:1.72f,response:1b}',
  'summon text_display 56.5 65.90 18.58 {Tags:["af_prop","af_oksign"],transformation:{scale:[0.64f,0.64f,0.64f],translation:[0f,0f,0f],left_rotation:[0f,0f,0f,1f],right_rotation:[0f,0f,0f,1f]},billboard:"center",background:-14601907,text:'+J(J(txt('◇ 66 号洋葱堡 · 右键铁板','gold')))+'}')
 F.props.push(cmd('ok/props'))
 F.interact.unshift('execute if entity @s[tag=af_okgrill] on target at @s run function af:ok/use')
 // Reopening an upgraded save never requires rebuilding all existing props.
 F['labels/refresh'].push('execute if loaded 56 64 18 unless entity @e[tag=af_okgrill] run function af:ok/props')
 F.join.push(...['grill','sear','ticket','okhere'].map(k=>'scoreboard players add @s af_'+k+' 0'),own(4,phase(3)),exec('unless score @s af_grill matches 9',sear(0)),setOwn('okhere',0))
 const key=(id,gate,c)=>pick.push(exec('if score @s af_pick matches '+id+(gate?' '+gate:''),c))
 key(1160,'',cmd('ok/offer'))
 fn('ok/dispatch',open.map(g=>exec(valid+' '+g,cmd('ok/ride'))))
 key(1161,'',cmd('ok/dispatch'))
 key(1169,'',say('学生餐留到你下课。','@s'))
 const act=(n,stage,...actions)=>{
  fn('ok/key'+n,actions,sync)
  key(n,'if score @s af_grill matches '+stage+' if score @s af_okhere matches 1 '+valid+' '+near,cmd('ok/key'+n))
 }
 act(1162,1,sear(0),phase(2),ping('block.honey_block.place'))
 act(1163,2,phase(3),ping('block.grass.place',1.3))
 act(1164,3,sear(0),phase(4),ping('block.fire.extinguish',1.35),smoke)
 act(1165,4,
  exec('if score @s af_sear matches ..19',cmd('ok/light')),
  exec('if score @s af_sear matches 20..72',cmd('ok/golden')))
 fn('ok/light',phase(3),ping('block.note_block.bass'),sear(-1))
 fn('ok/golden',phase(5),smoke,ping('entity.experience_orb.pickup'))
 act(1166,5,phase(6),ping('item.bottle.empty'),smoke)
 // Split the order once, even if the reply is replayed in the same chapter.
 act(1167,6,phase(7),'scoreboard players add @s af_cash 66',ping('entity.item.pickup'))
 act(1168,6,phase(8),'scoreboard players add @s af_credit 1',ping('block.note_block.chime'))
 // A turn-based alternative uses the same server-side skillet and receipt.
 // A quick press contributes 12, a firm one 28. Stop in the caramel band.
 act(1170,3,phase(9),sear(0),ping('block.note_block.hat'))
 for(const [id,heat] of [[1171,12],[1172,28]])act(id,9,
  'scoreboard players add @s af_sear '+heat,ping('block.honey_block.place',heat/19),
  exec('if score @s af_sear matches 40..48',cmd('ok/golden')),
  exec('if score @s af_sear matches 49..',cmd('ok/burn')))
 // Once dismissed the client can't send an order from across the street.
 live.push('execute as @a[scores={af_okhere=1}] at @s run function af:ok/check',
  'execute as @a[scores={af_grill=4,af_okhere=0}] run function af:ok/light',
  'scoreboard players add @a[scores={af_grill=4}] af_sear 1',
  'execute as @a[scores={af_grill=4,af_sear=20}] at @s run '+ping('block.note_block.pling'),
  'execute as @a[scores={af_grill=4,af_sear=73..}] at @s run function af:ok/burn')
 fn('ok/burn',phase(1),sear(73),smoke,ping('block.fire.extinguish',.6),sync)
}
