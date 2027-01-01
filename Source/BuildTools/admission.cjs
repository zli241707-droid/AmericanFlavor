// The suitcase opens a flashback. Only the signed offer releases the shared ticket.
module.exports=({F,fn,pick,cmd,set,menu,say,sound,dist,J})=>{
 const options=[['浙江音乐学院',1180],['星海艺术学院',1181],['国美艺术学院',1182],['下一页',1183]]
 const memory=body=>menu(body,options)
 const page=n=>'scoreboard players set @s af_apply '+n
 F.load.unshift('scoreboard objectives add af_apply dummy')
 F['step/2'].push('scoreboard players set @a af_apply 0')
 const claim=F['use/2']
 F['use/2']=[page(1),sound('item.book.page_turn'),memory('七年前的群聊  /  Okie：这三所我都能去。↵陈嘉乐：那你点开录取结果，给大伙看看？')]
 const respond=(id,from,...steps)=>{
  fn('apply/'+id,steps)
  pick.push('execute if score #old af matches 2 if score #q af matches 2 if score #night af matches 0 if score @s af_apply matches '+from+' if score @s af_pick matches '+id+' if entity '+dist('bag',6)+' run function af:apply/'+id)
 }
 const reasons=[
  '浙江音乐学院 · 未录取↵Okie：就差几分。四舍五入，我已经在杭州了。',
  '星海艺术学院 · 未录取↵Okie：我把名额让给好兄弟了。陈嘉乐：哪位兄弟？',
  '国美艺术学院 · 未录取↵Okie：一考排名没达标。群里那张图，我裁掉了名次。'
 ]
 reasons.forEach((s,i)=>respond(1180+i,1,memory(s)))
 respond(1183,1,page(2),menu('陈嘉乐：你发的截图底下，怎么还有个页码？↵第二页只有一封录取通知书。',[['天津职业学院',1184],['上一页',1185]]))
 respond(1185,2,cmd('use/2'))
 respond(1184,2,'scoreboard players set @a af_apply 0',claim,
  'data modify storage af:phone history prepend value '+J('陈嘉乐  天津职业学院录取了！报到差的三百，我先借你。'),
  'data remove storage af:phone history[24]')
 F['step/3'].push('title @a times 4 38 8','title @a subtitle '+J({text:'七年前 · 录取通知书'}),'title @a title '+J({text:'天津职业学院',color:'gold'}))
}
