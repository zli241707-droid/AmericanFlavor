// Soundtrack controller. Only the receiving player is addressed by each command.
module.exports=({button,functions:F,live,pick,fn,cmd,menu,say,when})=>{
 const name='《爱在痛苦后作数》  sctemtwave  ·  prod. Xsoloey'
 const audio=require('./audio/audio.json')
 const ids=['theme','arrival','love_me','boss','corona','intro','petty','recent','change','need']
 const reset=['scoreboard players set @s af_cue 0','scoreboard players set @s af_left 0','scoreboard players set @s af_length 0',
  'tag @s remove af_listening','tag @s remove af_battle_audio','tag @s remove af_stage_audio']
 fn('music/reset',reset)
 live.push('scoreboard players remove @a[scores={af_left=1..}] af_left 1',
  'execute as @a[tag=af_battle_audio,tag=!af_quiet,scores={af_left=0,af_cue=3}] at @s run function af:music/combat',
  'execute as @a[scores={af_left=0,af_cue=1..}] run function af:music/reset')
 F.join.push(cmd('music/reset'))
 for(const [i,key] of ids.entries()){
  const ticks=Math.ceil(audio[key].duration*20)
  fn('music/start/'+key,'scoreboard players set @s af_cue '+(i+1),
   'scoreboard players set @s af_left '+ticks,'scoreboard players set @s af_length '+ticks,'tag @s add af_listening')
 }
 const stop=Object.keys(require('./audio/audio.json')).map(id=>'stopsound @s record af:'+id).concat(cmd('music/reset'))
 const play=cue=>[stop,'stopsound @s music','playsound af:'+cue+' record @s ~ ~ ~ 0.82 1',cmd('music/start/'+cue)]
 // Keep the cue order used by af_cue and Pocket. Scene previews never set story tags.
 const actions=[81,975,84,976,85,970,971,972,973,974]
 const titles={theme:'爱在痛苦后作数',arrival:'机场片段',love_me:'love me',boss:'战斗片段',corona:'Corona'}
 const controls=['','♫  潮汐电台  /  sctemtwave  ·  '+ids.length+' 首']
 for(const [i,key] of ids.entries()){
  const seconds=Math.round(audio[key].duration)
  const time=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
  controls.push(button((titles[key]||audio[key].title)+'  '+time,actions[i]))
  const route=key==='boss'||key==='arrival'?'music/preview/'+key:titles[key]?'music/'+key:'cue/'+key
  if(route.startsWith('music/preview/'))fn(route,play(key))
  pick.push('execute if score @s af_pick matches '+actions[i]+' unless score #q af matches 24 run function af:'+route)
 }
 controls.push(button('停止',82),button('自动播放开关',83))
 fn('music/corona',play('corona'))
 const venue='x=35,y=61,z=5,dx=14,dy=11,dz=13'
 fn('music/stage',stop,'stopsound @s music','playsound af:corona record @s ~ ~ ~ 0.62 1',cmd('music/start/corona'),'tag @s add af_stage_audio','tag @s add af_stage_visit',say('♫  BLUE SEVEN    /    sctemtwave · Corona','@s','gray'))
 fn('music/exit','tag @s remove af_stage_visit','execute if entity @s[tag=af_stage_audio] run function af:music/clear')
 fn('music/clear',stop)
 F.join.push('tag @s remove af_stage_visit','tag @s remove af_stage_audio')
 live.push('execute if score #q af matches 17 as @a[tag=!af_quiet,tag=!af_stage_visit,'+venue+'] at @s run function af:music/stage',
 'execute as @a[tag=af_stage_visit] unless entity @s['+venue+'] run function af:music/exit')
 F.phone.push(menu('♫  潮汐电台',[['点歌',80],['停止',82]]))
 fn('music/love_me',play('love_me'))
 // Full track for combat, short cut for the radio only. Start at the listener
 // after transport. A manual stop removes the battle tag, disabling looping.
 fn('music/boss',play('love_me'),'tag @s add af_battle_audio')
 fn('music/combat',['if score #q af matches 24 if score #night af matches 0','if score #night af matches 21','if score #night af matches 10 if score #cargo af matches 3'].map(test=>
  'execute unless entity @s[tag=af_quiet] '+test+' at @s run function af:music/boss'))
 F['use/23'].push('execute as @a[tag=!af_quiet] at @s run function af:music/boss')
 for(const outcome of ['fail','win'])F[outcome].push('execute as @a[tag=af_battle_audio] run function af:music/clear')
 fn('music/menu','tellraw @s '+JSON.stringify(controls),'execute if entity @s[tag=af_quiet] run '+say('剧情自动播放已关闭','@s','gray'))
 fn('music/arrival',play('arrival'),say('♫  '+name,'@s','gray'))
 fn('music/theme',play('theme'))
 fn('music/stop',stop,say('已停止播放','@s','gray'))
 fn('music/toggle','tag @s add af_flip','execute if entity @s[tag=af_quiet] run tag @s remove af_flip',
 'tag @s remove af_quiet','execute if entity @s[tag=af_flip] run tag @s add af_quiet','tag @s remove af_flip',
 'execute if entity @s[tag=af_quiet] run function af:music/stop',
 'execute if entity @s[tag=af_quiet] run '+say('剧情自动播放已关闭。仍可手动点歌。','@s'),
 cmd('music/combat'),
 'execute unless entity @s[tag=af_quiet] run '+say('剧情自动播放已开启。','@s'))
 for(const [id,key] of [[80,'menu'],[82,'stop'],[83,'toggle']])
  pick.push('execute if score @s af_pick matches '+id+' run function af:music/'+key)
 F['time/16_65'].push('execute as @a[tag=!af_quiet] at @s run function af:music/arrival')
 when(27,75,'execute as @a[tag=!af_quiet] at @s run function af:music/theme')
}
