// The letter is a transition, not an invitation to open every unlocked app.
module.exports=({F,fn,cmd,set,inc,iff,say,sound,J,txt,pick})=>{
 const pos=F.phone.findIndex(c=>c.includes('function af:letter'))
 if(pos<0)throw Error('Letter handler missing')
 fn('market/apps',F.phone.splice(pos+1))
 F.phone.push('execute unless score #old af matches 15 run function af:market/apps')
 // Keep the legacy trigger for using the handheld item. A dedicated inbox action
 // is idempotent even when two clients open the same message on the same tick.
 pick.push('execute if score @s af_pick matches 1110 if score #q af matches 15 if score #night af matches 0 run function af:letter')
 F['step/16']=F['step/16'].filter(c=>!c.includes('tellraw '))
 F.letter=F.letter.filter(c=>!c.includes('tellraw ')&&!c.includes('function af:talk/'))
 F.letter.push('data modify storage af:phone history prepend value '+J('陈嘉乐  借你的三百是我那个月的生活费。夜班缺人，别又只回个「到」。'),
  'data remove storage af:phone history[24]',sound('block.note_block.bit'))
 F['long/12']=F['long/12'].map(c=>c.startsWith('title @a subtitle')?'title @a subtitle '+J(txt('第一份兼职  /  右键收银台接班','white')):c)
 F['entry/pass14']=F['entry/pass14'].filter(c=>!c.includes('tellraw '))
 F['entry/pass14'].push(say('曹子  门口那封信湿透了。手机上给你发了张照片。'))
 F.init.push(set('#receipt60',0),'kill @e[tag=af_openbox]')
 // Optional clue. The always-open sign costs one of the two live circuits.
 const clue='19:27 取餐。嘉乐总怕凉，提前一分钟寄存。'
 const off='kill @e[tag=af_bill60]'
 const resetLights=[-9,1,11].map(x=>'fill '+(x-1)+' -49 -12 '+(x+1)+' -49 -12 redstone_lamp')
 F.init.push(off,...resetLights)
 F.gridfail.push(off,...resetLights)
 for(const [j,x] of [-9,1,11].entries()){
  const lamp='fill '+(x-1)+' -49 -12 '+(x+1)+' -49 -12 '
  const code='#code'+'ABC'[j]
  F['part/flip'+j].push(iff(code,1,lamp+'ochre_froglight'),iff(code,0,lamp+'redstone_lamp'))
 }
 fn('market/neon',off,sound('block.note_block.chime'),
  'summon text_display 1.5 -48.6 -10.8 {Tags:["af_bill60"],background:-14601907,billboard:"center",text:'+J(J(txt(clue,'gold')))+'}',
  iff('#receipt60',0,set('#receipt60',1)),iff('#receipt60',1,say('收银条  '+clue)))
 F['part/flip1'].push(iff('#codeB',1,cmd('market/neon')),iff('#codeB',0,off))
 F['part/blackout'].push(say('曹子  电池只够两路。急冻和出口得亮。招牌背面有张小票。'))
 for(let i=0;i<3;i++){
  const wrong=i===0?'刚落地那趟航班的餐盒。时间太早了。':'这是取餐时间。找他寄存的那一分钟。'
  fn('market/box'+i,iff('#receipt60',0,say('保温柜  寄存凭证在招牌背面。通电才能看清。','@s')),
   iff('#receipt60',2,say('保温柜  第六份饭已经取走。','@s')),
   iff('#receipt60',1,i===1?cmd('market/rice'):say(wrong,'@s')))
 }
 fn('market/rice',set('#receipt60',2),inc('#trust'),sound('block.barrel.open'),
  'setblock 1 -52 0 campfire[lit=false]','summon item_display 1.5 -51.35 0.5 {Tags:["af_openbox"],billboard:"center",item:{id:"minecraft:mushroom_stew",Count:1b}}',
  'data modify storage af:phone history prepend value '+J('陈嘉乐  我只点了白饭。你那份没放葱，记得趁热吃。'),
  'data remove storage af:phone history[24]',say('陈嘉乐  我只点了白饭。你那份没放葱。'))
 // One message after the room changes. Do not bury it under an obsolete hint.
 F['leave/12']=F['leave/12'].filter(c=>!c.includes('tellraw '))
 F['leave/12'].push(iff('#cleared12',0,say('曹子  东西给你留着。手机地图可以回超市。')))
 F['finish/12']=F['finish/12'].filter(c=>!c.includes('tellraw '))
 F['finish/12'].push(off,sound('entity.villager.yes'),say('曹子  夜班八十，收好。快去钟楼，万学斌点名了。'))
 F['last/155'].push(iff('#receipt60',2,'summon item_display 22.1 65.37 40.85 {Tags:["lastSet"],billboard:"center",item:{id:"minecraft:mushroom_stew",Count:1b}}'))
}
