// After story compilation. Party-owned objectives stay shared. Each spending action runs as its caller.
module.exports=({F,fn,cmd,live,pick,at,iff,inc,set,title,say,menu,sound,txt,J,dist,write,data})=>{
 const fields=['cue','left','length','cash','debt','paid','credit','loan','inflation','delay','settled','remind','fish','skin','earn','spent','prev','change','gift','received','epoch','cd','perm','journal','rent','stock','stockdue','net','last','older','oldest','grill','sear','ticket','okhere']
 const state=(k,n)=>'scoreboard players set @s af_'+k+' '+n
 const own=(k,n,c)=>'execute if score @s af_'+k+' matches '+n+' run '+c
 const asAll=c=>'execute as @a at @s run '+c
 const check=(g,c)=>'execute '+g+' run '+c
 const tap=(i,g,...a)=>{fn('pocket/'+i,a);pick.push(check('if score @s af_pick matches '+i+' '+g,cmd('pocket/'+i)))}
 
 const actor=c=>c.replace(/#(cash|debt|paid|credit|loan|inflation|delay|settled|remind|fish|skin) af\b/g,'@s af_$1')
  .replace(/"name":"#(cash|debt|paid|credit|loan|inflation|delay|settled|remind|fish|skin)","objective":"af"/g,'"name":"@s","objective":"af_$1"')
 const teamPay=new Set(['shiftpaid','shell/win','beat/2','yearwin','paidshow','jack53','east/duetwin','overtimepay','serve','miss','printalbum'])
 // Automatic rewards have no player executor. Pay each online teammate exactly once.
 for(const [name,lines] of Object.entries(F)){
  if(['init','load','nextweek','ending','last/396'].includes(name)||name.startsWith('reply53/'))continue
  F[name]=lines.flat(Infinity).filter(Boolean).map(l=>{
   const changed=actor(l)
   if(changed===l)return l
   if(name==='pulse/16'&&l.includes('actionbar'))return asAll(changed.replace('title @a','title @s'))
   if(teamPay.has(name))return asAll(changed)
   return changed
  })
 }
 for(let i=0;i<pick.length;i++)if(typeof pick[i]==='string')pick[i]=actor(pick[i])
 for(let i=0;i<live.length;i++)if(typeof live[i]==='string'&&(/#(remind|settled) af/.test(live[i])))live[i]=asAll(actor(live[i]))
 F.load.unshift(...fields.map(k=>'scoreboard objectives add af_'+k+' dummy'))
 F.init.push('scoreboard players add #epoch55 af 1',set('#sync55',0),set('#cinema',0),set('#swap55',0),set('#panel55',0))
 fn('pocket/new',fields.filter(k=>k!=='epoch').map(k=>state(k,k==='debt'?300:0)),'scoreboard players operation @s af_epoch = #epoch55 af','tag @s remove af_sender','tag @s remove af_receiver')
 live.unshift('execute as @a unless score @s af_epoch = #epoch55 af run function af:pocket/new')
 F.join.unshift('execute unless score @s af_epoch = #epoch55 af run function af:pocket/new')
 F.join.push(say('M 打开手机 · N 地图 · V 切换字幕。原版可按 1 右键。','@s'))
 F.nextweek.push(asAll(cmd('pocket/new')))
 F['tap/209']=[say('陈嘉乐 · 借款 300   备注「先把房租交了」','@s')]
 const balance=k=>({score:{name:'@s',objective:'af_'+k}})
 const bill=(...parts)=>'tellraw @s '+J(['',...parts.map(p=>typeof p==='string'?txt(p):p)])
 F['tap/209'].push(bill('本周收入 ',balance('earn'),'   支出 ',balance('spent')),bill('最近三笔净变动   ',balance('last'),' / ',balance('older'),' / ',balance('oldest')),bill('送出 ',balance('gift'),'   收到 ',balance('received'),'   当前余额 ',balance('cash')))
 for(const k of ['hundred','full'])F[k]=F[k].filter(l=>!l.includes('af:phone bills'))
 F.thanks=F.thanks.map(l=>l.includes('function af:talk/')?say('陈嘉乐  收到了。周四吃饭？你来就行。','@s'):l)
 F['coat53']=F.coat53.map(l=>l.replace('item replace entity @a','item replace entity @s').replace('tellraw @a','tellraw @s'))
 F.join.push(own('skin',1,cmd('coat53')))
 // A round's ending reads the debt of the voting party, never a stale disconnected wallet.
 fn('pocket/team',set('#debt',0),'execute as @a run scoreboard players operation #debt af += @s af_debt')
 F.ending.unshift(cmd('pocket/team'));live.unshift(cmd('pocket/team'))
 fn('pocket/change','scoreboard players operation @s af_change = @s af_cash','scoreboard players operation @s af_change -= @s af_prev',
  'scoreboard players operation @s af_prev = @s af_cash',
  own('change','1..','scoreboard players operation @s af_earn += @s af_change'),own('change','..-1','scoreboard players operation @s af_spent -= @s af_change'),
  'scoreboard players operation @s af_oldest = @s af_older','scoreboard players operation @s af_older = @s af_last','scoreboard players operation @s af_last = @s af_change')
 live.push('execute as @a unless score @s af_prev = @s af_cash run function af:pocket/change','scoreboard players remove @a[scores={af_cd=1..}] af_cd 1')
 // Ingredients are paid by one operator. Only that operator may process a batch. A returnable stall license expires after departure.
 const role='af_vendor'
 for(const id of [861,862])F['east/order'+(id===861?1:3)].unshift('tag @a remove '+role,'tag @s add '+role,'scoreboard players operation @s af_stockdue = #epoch55 af')
 for(const id of [863,864]){
  const k='again/'+id
  fn('pocket/stall'+id,F[k])
  F[k]=['execute if entity @a[tag=af_vendor] unless entity @s[tag=af_vendor] run '+say('本轮原料由队友采购。等这一单结清后再接。','@s'),'execute unless entity @a[tag=af_vendor] run tag @s add af_vendor','execute if entity @s[tag=af_vendor] run function af:pocket/stall'+id]
 }
 F['east/plate'].push(iff('#stock54',0,'tag @a remove af_vendor'))
 F['pocket/stall864'].push('tag @a remove af_vendor')
 F['pocket/new'].push('tag @s remove af_vendor')
 // Gift recipient is resolved server-side, independent of clickable text. Never transfer to oneself.
 const roaming='if score #night af matches 0 if score #q af matches 6..23 unless score #exam af matches 1..'
 const social='if score #night af matches 0 if score #q af matches 6.. unless score #q af matches 24..26 unless score #exam af matches 1..'
 const select=['tag @a remove af_to55','tag @s add af_from55','tag @a[tag=!af_from55,distance=..6,sort=nearest,limit=1] add af_to55','tag @s remove af_from55','execute unless entity @a[tag=af_to55] run '+say('请和同伴站在六格内。','@s')]
 const friend='@a[tag=af_to55,limit=1]'
 for(const [i,k,n,label] of [[905,'cash',25,'25 元'],[906,'fish',1,'一条银鲈']]){
  tap(i,social,own('cd','1..',say('稍等片刻再送。','@s')),own(k,'..'+(n-1),say('余量不足。','@s')),select,check('if entity '+friend+' if score @s af_cd matches 0 if score @s af_'+k+' matches '+n+'..',cmd('pocket/gift'+i)),'tag @a remove af_to55')
  fn('pocket/gift'+i,'scoreboard players remove @s af_'+k+' '+n,'scoreboard players add '+friend+' af_'+k+' '+n,state('cd',60),i===905?['scoreboard players add @s af_gift 25','scoreboard players add '+friend+' af_received 25']:[],
   'tellraw @s '+J(['',txt('送出 '+label+' 给 '),{selector:friend}]),'tellraw '+friend+' '+J(['',{selector:'@s'},txt(' 送来了'+label)]))
 }
 tap(907,social+' if score #swap55 af matches 0 if score @s af_cd matches 0',select,check('if entity '+friend,cmd('pocket/invite')),'tag @a remove af_to55')
 fn('pocket/invite','tag @a remove af_sender','tag @a remove af_receiver','tag @s add af_sender','tag '+friend+' add af_receiver',state('cd',400),set('#swap55',240),say('换位邀请已发出，十二秒内有效。','@s'),'tellraw '+friend+' '+J(['',{selector:'@s'},txt(' 想和你交换位置。')]),menu('换位邀请',[['同意',908],['拒绝',909]],friend))
 fn('pocket/cancel',set('#swap55',0),'tag @a remove af_sender','tag @a remove af_receiver')
 const match='if entity @s[tag=af_receiver] if score #swap55 af matches 1..'
 tap(908,social+' '+match+' if entity @a[tag=af_sender,distance=..12,limit=1]','summon marker ~ ~ ~ {Tags:["af_swap55"]}','tp @s @a[tag=af_sender,limit=1]','tp @a[tag=af_sender] @e[tag=af_swap55,limit=1]','kill @e[tag=af_swap55]',cmd('pocket/cancel'))
 tap(909,match,cmd('pocket/cancel'))
 live.push(iff('#swap55','1..','scoreboard players remove #swap55 af 1'),iff('#swap55',0,'execute if entity @a[tag=af_sender] run function af:pocket/cancel'))
 F.join.push('tag @s remove af_sender','tag @s remove af_receiver')
 tap(900,'',iff('#night','1..',menu('队伍场景',[['回入口',410],['回城',411]])),iff('#night',0,cmd('phone')))
 tap(901,social,menu('曹子 · 今晚来不来？',[['东岸分店',802],['机场站',7],['日程',102]]))
 tap(902,roaming,menu('万学斌 · 先看卷子再讨论。',[['档案馆',800],['历史博物馆',402]]))
 tap(903,social,menu('陈晓生 · 双人厅还剩两个空位。',[['东岸合奏厅',801],['爵士吧',9]]))
 tap(910,social,iff('#flat54',0,say('买房需 240。回公寓右键床头柜。','@s')),iff('#flat54',1,say('325 已购入。右键床头柜改装修、交备用钥匙。','@s')))
 tap(911,social,'execute unless entity '+dist('pc',5)+' run '+say('请先走到 325 室的电脑前。','@s'),'execute if entity '+dist('pc',5)+' run function af:click/pc')
 // Only our own map stack carries the GUI payload. It is not a command channel.
 write(data+'af/item_modifiers/pocket.json',{function:'minecraft:copy_nbt',source:{type:'minecraft:storage',source:'af:feed'},ops:[{source:'ui',target:'AF55',op:'replace'}]})
 const pack=(k,target,objective)=>'execute store result storage af:feed ui.'+k+' int 1 run scoreboard players get '+target+' '+objective
 const common='q sub night exam race phase finished ready radio54 clock slot trust wan patience case54 seal54 print54 quay54 fare54 walk album speech frame cinema flat54 act12 cleared12 codeA codeB codeC receipt60 verse60 note60 jamFrame jamMask code oven'.split(' ')
 const local='cue left length cash debt paid credit loan inflation delay fish earn spent last older oldest grill sear ticket okhere'.split(' ')
 fn('pocket/private','data modify storage af:feed ui.quiet set value 0','execute if entity @s[tag=af_quiet] run data modify storage af:feed ui.quiet set value 1','data modify storage af:feed ui.free set value 0','execute if entity @s[tag=af_freecam] run data modify storage af:feed ui.free set value 1',local.map(k=>pack(k,'@s','af_'+k)),
  'execute if data entity @s Inventory[{Slot:8b,id:"minecraft:filled_map",tag:{map:327}}] run item modify entity @s hotbar.8 af:pocket','execute if data entity @s Inventory[{Slot:0b,id:"minecraft:carrot_on_a_stick",tag:{CustomModelData:327}}] unless data entity @s Inventory[{Slot:8b,id:"minecraft:filled_map",tag:{map:327}}] run item modify entity @s hotbar.0 af:pocket')
 fn('pocket/update',set('#sync55',0),common.map(k=>pack(k,'#'+k,'af')),'data modify storage af:feed ui.history set from storage af:phone history','data modify storage af:feed ui.line set value ""','data modify storage af:feed ui.line set from storage af:phone history[0]',asAll(cmd('pocket/private')))
 F.init.push('data modify storage af:feed ui set value {shot:""}')
 live.push(inc('#sync55'),iff('#sync55','5..',cmd('pocket/update')))
}
