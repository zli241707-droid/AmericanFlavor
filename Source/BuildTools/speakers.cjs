// Keep authored speakers, device panels and narration separate on the wire.
// Older say()/menu() calls encode the speaker as a delimited prefix. Normalize
// those once at build time so the client never has to guess from displayed text.
const actor=/^(美国风味人|风味人|CZW|Okie|陈嘉乐|嘉乐|陈晓生|刘长根|曹子|万学斌|小瑶绪|唐叔|教授|审核官|梅|机长|乘务员|小周|老马|夏|司机|快递员|门外的人|前台|店员|掌柜|房东)[\s：:/]+(.+)$/u
const device=new Map([
 [7,'环港快线'],[21,'macOS'],[22,'国服登录'],[23,'国服登录'],[30,'配电箱'],
 [41,'爵士夜校'],[51,'深海调查'],[61,'回忆'],[81,'潮汐电台'],[101,'手机'],
 [103,'钱包'],[110,'日程'],[130,'历史课堂'],[150,'出租车'],[152,'消息'],
 [209,'钱包'],[327,'公寓门禁'],[410,'队伍'],[500,'macOS'],[510,'macOS'],[516,'macOS'],
 [530,'旅行账单'],[540,'签证申请'],[544,'双人预订'],[546,'消息'],[548,'行程'],[550,'钱包'],
 [570,'航班'],[572,'签证申请'],[586,'行程'],[590,'路线规划'],[592,'路线规划'],[594,'路线规划'],
 [604,'二周目'],[608,'曹记夜班'],[716,'街区'],[740,'取景册'],[800,'东岸'],[822,'排练台'],
 [830,'325 室'],[840,'macOS'],[850,'沿港骑行'],[860,'曹记分店'],[908,'同行'],[915,'镜头'],
 [917,'回看'],[960,'放映室'],[961,'放映室'],[964,'放映室'],[1042,'留言簿'],[1046,'日程'],
 [1091,'零号冷库'],[1161,'学生证'],[1180,'旧志愿表 · 选校'],[1184,'旧志愿表 · 录取']
])
module.exports=(packet,author='')=>{
 let body=packet.body.replace(/[\s↵]+$/u,''), label='', speaker=author
 const id=packet.buttons[0]?.id
 if(speaker==='七年前'||(!speaker&&/^七年前\s/u.test(body))){
  packet.context='七年前'
  speaker=''
  body=body.replace(/^七年前\s+/u,'')
 }
 if(speaker==='录音'||speaker==='朋友圈'){label=speaker;speaker=''}
 if(!speaker&&!label){
  const quote=body.match(actor)
  const source=body.match(/^(录音|朋友圈|临港快讯|气象台|港城论坛|收银条|生日照背面|街区来电|通话回放|史料提示|退回邮件|收件箱|黑板)[\s：:/·]+(.+)$/u)
  if(/^陈嘉乐[\s·]+借款/u.test(body))label='钱包'
  else if(/^(陈嘉乐[\s·]+共同记忆|CZW\s*\/\s*全队)/u.test(body))label='同行'
  else if(/^(万学斌 · 课堂对决后|陈嘉乐 · 合奏厅随时)/u.test(body))label='委托'
  else if(quote){speaker=quote[1];body=quote[2].replace(/^·\s*/u,'')}
  else if(source){label=source[1];body=source[2]}
 }
 if(speaker){
  packet.speaker=['美国风味人','风味人','CZW'].includes(speaker)?'Okie':speaker==='嘉乐'?'陈嘉乐':speaker
  packet.voice=1
 }else{
  packet.label=label||device.get(id)||(id?'选择':'旁白')
 }
 packet.body=body
}
