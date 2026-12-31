module.exports=({functions:F,live,fn,iff,at,cmd,set,say,J,txt})=>{
 F.hud.push('execute as @a unless data entity @s Inventory[{id:"minecraft:filled_map",tag:{map:327}}] run item replace entity @s hotbar.8 with filled_map{map:327}','kill @e[type=item,nbt={Item:{id:"minecraft:filled_map",tag:{map:327}}}]')
 // The photograph supplies the clue. A second prompt here displaces it.
 for(let [i,label] of ['玄关','厨房','书桌'].entries()){
  let n=30+i,x=70.5+i
  F['step/13'].push('summon interaction '+x+' 64.95 13.45 {Tags:["af_prop","af_switch","af_wire'+n+'"],width:0.89f,height:0.88f,response:1b}',
   `summon text_display ${x} 65.35 13.56 {Tags:["af_switch","af_label${n}"],alignment:"center",background:-14601907,text:'${J(txt("□ "+label,"yellow"))}'}`)
  F.interact.unshift('execute if entity @s[tag=af_wire'+n+'] if score #q af matches 13 unless score #cool af matches 1.. on target at @s run function af:tap/'+n)
  fn('tap/'+n,set('#cool',10),cmd('option/'+n))
  const color=(on)=>`data modify entity @e[tag=af_label${n},limit=1] text set value '${J(txt((on?"■ ":"□ ")+label,on?"green":"yellow"))}'`
  F.trip.push(color(false))
  if(i)F['wire/'+(i-1)].push(color(true))
  let xpad=40+i*2
  live.push('execute as @a[tag=af_stepped'+i+'] at @s unless block ~ ~-1 ~ '+['blue','red','yellow'][i]+'_concrete run tag @s remove af_stepped'+i)
  fn('floor/'+i,'tag @s add af_stepped'+i+'',cmd('option/'+(41+i)))
  live.push(at(17,iff('#t','80..','execute as @a[tag=!af_stepped'+i+',x='+xpad+',y=64,z='+(i===1?16:14)+',dx=0,dy=1,dz=0] at @s run function af:floor/'+i)))
 }
 live.push(
 iff('#cool','1..','scoreboard players remove #cool af 1'),iff('#panel','1..','scoreboard players remove #panel af 1'))
 F['step/14'].push('kill @e[tag=af_switch]')
 fn('panel',F['use/13'],set('#panel',25))
 fn('use/13','execute unless score #panel af matches 1.. run function af:panel')
 F['time/17_80'].push(say('轮到你了！踩地面的蓝、红、金三块彩砖，顺序跟刚才的灯一致。'))
 for(let i of [0,1])F['beat/'+i].push(say('接拍成功  '+(i+1)+' / 3'))
}
