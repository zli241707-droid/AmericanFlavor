module.exports=({F,fn,cmd,iff,set,pick})=>{
 const cues=['intro','petty','recent','change','need']
 for(const [i,key] of cues.entries()){
  fn('cue/'+key,cmd('music/clear'),'stopsound @s music','playsound af:'+key+' record @s ~ ~ ~ 0.62 1',cmd('music/start/'+key))
  pick.push('execute if score @s af_pick matches '+(970+i)+' if score #night af matches 0 unless score #q af matches 24 run function af:cue/'+key)
 }
 const play=k=>'execute as @a[tag=!af_quiet] at @s run function af:cue/'+k
 F.init.push(set('#intro56',0),set('#petty56',0))
 F['step/5'].push(play('recent'))
 F.class.unshift(iff('#intro56',0,play('intro')),set('#intro56',1))
 F['enter/6'].push(iff('#petty56',0,play('petty')),set('#petty56',1))
 F['enter/7'].unshift('execute as @a[scores={af_cue=7}] run function af:music/clear')
 F.toast.push(play('change'))
 F.walk.push(play('need'))
 F['step/26'].unshift('execute as @a[scores={af_cue=10}] run function af:music/clear')
}
