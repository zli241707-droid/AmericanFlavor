// Soundtrack controller. Only the receiving player is addressed by each command.
module.exports=({functions:F,live,pick,fn,cmd,menu,say,when})=>{
 const name='《爱在痛苦后作数》  sctemtwave  ·  prod. Xsoloey'
 const stop=['arrival','theme','boss','love_me','corona'].map(id=>'stopsound @s record af:'+id).concat(['tag @s remove af_listening','tag @s remove af_battle_audio','tag @s remove af_stage_audio'])
 const play=cue=>[stop,'stopsound @s music','playsound af:'+cue+' record @s ~ ~ ~ 0.82 1','tag @s add af_listening']
 const controls=menu('♫  潮汐电台  /  sctemtwave\n01  爱在痛苦后作数   02:47\n02  love me   03:08\n03  Corona   02:31',[['主题曲',81],['战斗曲',84],['爵士学院',85],['停止',82],['自动播放开关',83]])
 fn('music/corona',play('corona'),menu('♫  sctemtwave · Corona',[['停止',82]]))
 const venue='x=35,y=61,z=5,dx=14,dy=11,dz=13'
 fn('music/stage',stop,'stopsound @s music','playsound af:corona record @s ~ ~ ~ 0.62 1','tag @s add af_listening','tag @s add af_stage_audio','tag @s add af_stage_visit',say('♫  BLUE SEVEN    /    sctemtwave · Corona','@s','gray'))
 fn('music/exit','tag @s remove af_stage_visit','execute if entity @s[tag=af_stage_audio] run function af:music/clear')
 fn('music/clear',stop)
 F.join.push('tag @s remove af_stage_visit','tag @s remove af_stage_audio')
 live.push('execute if score #q af matches 17 as @a[tag=!af_quiet,tag=!af_stage_visit,'+venue+'] at @s run function af:music/stage',
 'execute as @a[tag=af_stage_visit] unless entity @s['+venue+'] run function af:music/exit')
 F.phone.push(menu('♫  潮汐电台',[['点歌',80],['停止',82]]))
 fn('music/love_me',play('love_me'),menu('♫  sctemtwave · love me',[['停止',82]]))
 fn('music/boss',play('boss'),'tag @s add af_battle_audio',say('♫  sctemtwave · love me  /  跨洋延迟','@s','gray'))
 F['step/24'].push('execute as @a[tag=!af_quiet] at @s run function af:music/boss')
 F.join.push('execute if score #q af matches 24 unless entity @s[tag=af_quiet] at @s run function af:music/boss')
 for(const outcome of ['fail','win'])F[outcome].push('stopsound @a[tag=af_battle_audio] record af:boss','tag @a[tag=af_battle_audio] remove af_listening','tag @a remove af_battle_audio')
 fn('music/menu',controls,'execute if entity @s[tag=af_quiet] run '+say('剧情自动播放已关闭','@s','gray'))
 fn('music/arrival',play('arrival'),say('♫  '+name,'@s','gray'))
 fn('music/theme',play('theme'),menu('♫  '+name,[['停止',82]]))
 fn('music/stop',stop,say('已停止播放','@s','gray'))
 fn('music/toggle','tag @s add af_flip','execute if entity @s[tag=af_quiet] run tag @s remove af_flip',
 'tag @s remove af_quiet','execute if entity @s[tag=af_flip] run tag @s add af_quiet','tag @s remove af_flip',
 'execute if entity @s[tag=af_quiet] run function af:music/stop',
 'execute if entity @s[tag=af_quiet] run '+say('剧情自动播放已关闭。仍可手动点歌。','@s'),
 'execute unless entity @s[tag=af_quiet] run '+say('剧情自动播放已开启。','@s'))
 for(const [i,key] of ['menu','theme','stop','toggle','love_me','corona'].entries())pick.push('execute if score @s af_pick matches '+(80+i)+' run function af:music/'+key)
 F['time/16_65'].push('execute as @a[tag=!af_quiet] at @s run function af:music/arrival')
 when(27,75,'execute as @a[tag=!af_quiet] at @s run function af:music/theme')
}
