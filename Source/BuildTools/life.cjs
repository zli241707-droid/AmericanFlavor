module.exports=({F,live,fn,action,cmd,set,inc,iff,at,line,menu,say,hud,score,J,txt,unlock,sound,dist})=>{
 // Phone history is paged. Never expose an unplayed message.
 const page=i=>'tellraw @s '+J(['',txt('   '),{nbt:'history['+i+']',storage:'af:phone',color:'white'}])
 for(let p=0;p<8;p++){
  const opts=[]
  if(p)opts.push(['较新',200+p-1])
  if(p<7)opts.push(['更早',201+p])
  opts.push(['跳至句末',208])
  fn('page/'+p,...[0,1,2].map(j=>'execute if data storage af:phone history['+(p*3+j)+'] run '+page(p*3+j)),menu('通话回放   '+(p+1)+' / 8',opts))
  action(200+p,'',cmd('page/'+p))
 }
 fn('messages',cmd('page/0'))
 action(208,'if score #speech af matches 1..',set('#frame',34))
 // A single active booking, cancel or show up without a passive reward.
 F.init.push(set('#slot',0),set('#met',0),set('#broken',0),set('#promise',0))
 F.letter.push(set('#slot',1))
 F.shift=[iff('#slot',1,iff('#clock','1..',cmd('ontime'))),iff('#slot',1,set('#clock',0)),iff('#slot',1,set('#slot',0)),...F.shift.slice(2)]
 F['click/club']=F['click/club']||[]
 F.miss.push(inc('#broken'),set('#slot',0))
 const contacts=['曹子','陈晓生','小周','万学斌']
 for(let n=110;n<=115;n++){
  const replies=n>=114?['谢谢你提前说。我把你那份退了。','那我把排练室让给下一组。','收到。我找人来换班。','行，笔记我放在前台。']:['行。信你这一次。','我去把谱架搬出来。','行，冰给你留着。','那我先不锁门。']
  F['tap/'+n]=[...contacts.map((c,i)=>iff('#slot',i+1,line(c,replies[i]))),...(n>=114?[set('#clock',0),set('#cancel',1)]:[set('#promise',n)])]
 }
 F['tap/114'].push(set('#slot',0))
 F['tap/115'].push(set('#slot',0))
 for(let n=110;n<=113;n++)F['tap/'+n].push(iff('#broken','1..',line('陈嘉乐','上次那句马上到，我还没删。')))
 const appointments=[
  ['曹记夜班','cook',0,0],['周四彩排','club',1800,17],['码头交班','pier',2100,19],['档案室见面','school',1800,21]
 ]
 for(let [i,[name,k,time,q]] of appointments.entries()){
  if(!i)continue
  fn('book/'+i,set('#slot',i+1),set('#clock',time),set('#cancel',0),set('#promise',0),say(name+'   ·   '+time/20+' 秒内赴约   /   手机可取消'))
  fn('meet/'+i,inc('#met'),set('#slot',0),set('#clock',0),inc('#credit'),inc('#trust'),inc('#cash',25),say('准时赴约   ·   差旅补贴 25'),unlock('ontime','奇迹发生了'))
  F['click/'+k].unshift(iff('#q',i===1?16:q,iff('#slot',i+1,iff('#clock','1..',cmd('meet/'+i)))))
 }
 F.serve.push(iff('#order',1,cmd('book/1')),'setblock 25 65 43 lantern')
 F['option/46'].push(cmd('book/2'))
 F['option/52'].push(cmd('book/3'))
 fn('tap/102',iff('#slot',0,say('没有待办预约。','@s')),...appointments.map(([s],i)=>iff('#slot',i+1,'tellraw @s '+J(['',txt(s+'  ·  剩余 '),score('seconds'),txt(' 秒')]))),iff('#clock','1..',menu('回复邀请',[['马上到',110],['在路上了',111],['刚出门',112],['快了',113],['今天有事',114],['下次一定',115]])),'tellraw @s '+J(['',txt('准点 '),score('met'),txt('   失约 '),score('broken'),txt('   历史 '),score('history'),txt('   面子 '),score('ego')]))
 F.ontime.push(inc('#met'))
 fn('miss',inc('#late'),inc('#broken'),'scoreboard players remove #credit af 2',iff('#slot',1,cmd('cold')),iff('#slot',2,line('陈晓生','鼓手已经走了。你自己打拍。')),iff('#slot',3,line('小周','我替你垫了冰钱。')),iff('#slot',4,line('万学斌','你又没来。这回我没替你签到。')),iff('#slot',4,set('#wan',-1)),iff('#promise','110..113','scoreboard players remove #trust af 1'),set('#slot',0))
 fn('cold',line('曹子','生蚝凉了。五副碗筷就够了。'),unlock('five','五副碗筷'),'kill @e[tag=dish4]')
 F.hud.push(iff('#clock','1..200','execute if score #speech af matches 0 run title @a actionbar '+J(['',txt('赴约倒计时  ','red'),score('seconds'),txt(' s   ·   手机可取消')])))
 // Service requires finishing a dish in the oven. Wait for steam, deliver before it goes cold.
 F.init.push('data modify storage af:phone bills set value []')
 for(let [k,desc] of [['hundred','分期还款 100'],['full','付清余款']]){
  F[k].unshift('data modify storage af:phone bills prepend value '+J(desc))
 }
 F.account.push(iff('#credit','..-1',say('信用偏低   ·   曹记暂停赊账','@s')),iff('#credit','0..2',say('信用正常   ·   可赊购冰鲜','@s')),iff('#credit','3..',say('信用良好   ·   可赊购冰鲜','@s')),menu('往来明细',[['查看流水',209]]))
 action(209,'',say('最早一笔   陈嘉乐转入 300   备注「先把房租交了」','@s'),...[2,1,0].map(i=>'execute if data storage af:phone bills['+i+'] run tellraw @s '+J(['',txt('→ 陈嘉乐   '),{storage:'af:phone',nbt:'bills['+i+']',color:'green'}])))
 F.init.push(set('#oven',0),set('#mistakes',0))
 fn('tap/143',set('#sub',11),set('#oven',240),'setblock 28 64 40 smoker[facing=west,lit=true]',sound('block.furnace.fire_crackle'),line('曹子','冒白烟就出炉。别等它发黑。'))
 // The oven gauge replaces this actionbar so the player can face the counter.
 F.counter.push(iff('#sub',11,cmd('lift')))
 fn('lift',iff('#oven','191..',say('还没熟。等白烟。','@s')),iff('#oven','1..190',cmd('plate')))
 fn('plate',set('#oven',0),set('#sub',9),'setblock 28 64 40 smoker[facing=west]',line('曹子','端到六号桌。别偷吃。'))
 fn('burn',set('#sub',8),inc('#mistakes'),'setblock 28 64 40 smoker[facing=west]',line('曹子','这盘留给我。再试一次。'),sound('block.fire.extinguish'))
 live.push(iff('#oven','1..','scoreboard players remove #oven af 1'),iff('#oven','1..190','particle minecraft:cloud 27.7 65.2 40.5 0.12 0.15 0.12 0.01 3 force'),iff('#oven',190,sound('block.note_block.bell')),iff('#oven',1,cmd('burn')))
 F.hint=F.hint.filter(l=>!l.includes('matches 16 '))
 F.hint.push(at(16,cmd('current')))
 fn('current',iff('#sub','0..5',say('钟楼内右键万学斌。地砖在教室后排。','@s')),iff('#sub','6..9',say('曹记在机场站南面，找曹子接单。','@s')),iff('#sub',11,say('等烤炉冒白烟，及时右键曹子。','@s')),iff('#sub',10,say('可以继续接单，也可以找陈晓生。','@s')))
 F['step/1'].push('summon text_display 21.5 66.1 39.5 {Tags:["af_table_label"],billboard:"center",alignment:"center",text:\'{"text":"◇ 六号桌","color":"yellow"}\'}')
 F.return.push('kill @e[tag=af_table_label]')
 F['step/27'].push('time set 12000')
 F['last/396'].push(set('#finished',1))
 // Do not grant trust for paying after the decision has already been made.
 F.ending.push('scoreboard players operation #owed af = #debt af','scoreboard players operation #bond af = #trust af')
 F['last/396']=F['last/396'].map(l=>l.replace('#debt af','#owed af'))
 F.friend=F.friend.map(l=>l.replace('#trust af','#bond af'))
 F['tap/123'].push(set('#ego',35))
 F['tap/124'].push(set('#ego',15))
 F['tap/125'].push(set('#ego',55))
 F['tap/126'].push(set('#ego',5))
 F['tap/127'].push(set('#exam',420))
 F.quiz.unshift(iff('#history','2..',say('史料提示   加冕礼比攻占巴士底狱晚十五年。','@s')))
 F['tap/130'].push('scoreboard players remove #exam af 40',iff('#exam','..1',set('#exam',2)))
 F['tap/131'].push(iff('#ego','35..',inc('#exam',200)))
 F.restore.splice(1,2,'setblock 82 63 14 polished_granite','setblock 86 63 14 polished_granite')
 F['step/18'].push('setblock 42 68 19 gold_block')
 F['step/19'].push(iff('#wan',1,line('万学斌','我查了货单。七年前，你们订过六份。')))
 F['tap/132'].push(inc('#trust'))
 F['tap/134'].push('scoreboard players remove #trust af 1')
 F['click/wan'].push(at('18..23',iff('#wan',1,say('万学斌   别再拿历史替自己请假了。','@s'))))
 F.safe[0]=at(0,'tp @s 22.5 65 36.5 21 19')
}
