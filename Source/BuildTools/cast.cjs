// Villagers don't render their off hand. A synced prop there makes identity
// explicit even after teleport, chunk unload or a different client joining.
// No player inventory, generic villager skins or hitboxes are changed.
const actors=new Map([['万学斌','wan'],['陈晓生','xiao'],['陈嘉乐','jiale']])
const card=id=>'{id:"minecraft:paper",Count:1b,tag:{AFRole:"'+id+'"}}'
exports.hand=name=>actors.has(name)?'HandItems:[{},'+card(actors.get(name))+'],HandDropChances:[0f,0f],':''
exports.bind=({F,fn,cmd,iff})=>{
 const give=(sel,id)=>'execute as @e[type=villager,'+sel+'] unless data entity @s HandItems[1].id run data modify entity @s HandItems[1] set value '+card(id)
 // Only resident shopkeepers and teachers turn. Dinner guests and
 // performed shots retain their blocking. There is no player teleport here.
 const nearby='@p[distance=0.7..5,gamemode=adventure]'
 F.hud.push('execute if score #night af matches 0 unless score #cinema af matches 1.. as @e[type=villager,tag=af_host] at @s if entity '+nearby+' anchored eyes run tp @s ~ ~ ~ facing entity '+nearby+' eyes')
 const guests=[['seat0','wan'],['seat3','xiao'],['seat5','jiale']]
 fn('cast/set',guests.map(([tag,id])=>give('tag=guest,tag='+tag,id)))
 F.cast.push(iff('#q',0,cmd('cast/set')))
 // The prologue is in China. Clear the snapshot identities on the cut to the US.
 F['step/1'].push('execute as @e[tag=guest,type=villager] if data entity @s HandItems[1].tag.AFRole run data modify entity @s HandItems[1] set value {}')
 F.ending.push(cmd('cast/set')) // seat5 is already gone at this point.
 // Previous QA saves have static cast without role cards. Touch only authored
 // villagers at the fixed anchors, and never replace a non-empty hand.
 F['labels/refresh'].push(...['83.5 64 12.5','42.5 64 12.5','0.5 64 14.5','16.5 64 18.5','24.5 64 41.5','43.5 64 38.5','65.5 64 41.5','85.5 64 10.5']
    .map(pos=>'execute positioned '+pos+' run tag @e[type=villager,tag=af_prop,tag=!guest,distance=..0.2] add af_host'),
   give('tag=af_prop,x=83.5,y=64,z=12.5,distance=..0.2','wan'),
   give('tag=af_prop,x=42.5,y=64,z=12.5,distance=..0.2','xiao'),
   iff('#q',0,cmd('cast/set')),iff('#q',27,cmd('cast/set')))
}
