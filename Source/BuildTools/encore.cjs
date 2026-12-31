// Re-use both the three pressure pads and the accessible panel.
module.exports=({F,fn,cmd,live,at,iff,set,inc,menu,sound,title,J,txt})=>{
 F['nav/17']=F['nav/17'].map(c=>c.includes('actionbar')?iff('#verse60',0,c):c)
 const colors=['','蓝','红','金']
 const rounds=[
  ['倒放','最后亮的先踩',[3,1,2,3],[3,2,1,3]],
  ['缺席的人','每对灯里，踩没亮的第三色',[[1,3],[2,3],[1,2],[1,3]],[2,1,3,2]],
  ['两岸对答','蓝金互换，红色不变',[1,2,3,2,1],[3,2,1,2,3]]
 ]
 const lights=[39,42,45]
 const panel=(s)=>menu(s,[['蓝',41],['红',42],['金',43]],'@a')
 const dim=lights.map(x=>'setblock '+x+' 68 9 black_concrete')
 const bar=s=>'title @a actionbar '+J(txt(s,'aqua'))
 const action=(v,x)=>iff('#verse60',v,x)
 F['step/17'].push(set('#verse60',0))
 fn('jam/finish',set('#verse60',0),lights.map(x=>'setblock '+x+' 68 9 shroomlight'),F['beat/2'])
 F['beat/2']=[cmd('jam/start1')]
 const base=F.play
 F.play=[action(0,cmd('jam/basic'))]
 fn('jam/basic',base)
 for(const t of [10,34,58,80])F['time/17_'+t]=F['time/17_'+t].map(x=>action(0,x))
 for(let k=1;k<=3;k++){
  fn('jam/orig'+k,F['option/'+(40+k)])
  F['option/'+(40+k)]=['scoreboard players operation #verseOld60 af = #verse60 af',iff('#verseOld60',0,cmd('jam/orig'+k))]
 }
 rounds.forEach(([name,hint,show,answer],i)=>{
  const v=i+1, open=66+show.length*29, label=name+' · '+hint
  const again='jam/start'+v
  fn(again,set('#verse60',v),set('#t',0),set('#note60',0),dim,title(name,hint),sound('block.lever.click'))
  F.play.push(action(v,cmd(again)))
  const beats=[]
  show.forEach((pair,j)=>{
   const t=55+j*29,a=[pair].flat()
   const flash=a.map(k=>'setblock '+lights[k-1]+' 68 9 '+['','blue','red','yellow'][k]+'_stained_glass')
   fn('jam/light'+v+'_'+j,flash,sound('block.note_block.hat'),bar((j+1)+' / '+show.length+'   '+a.map(k=>colors[k]).join(' + ')+'    '+hint))
   beats.push(iff('#t',t,cmd('jam/light'+v+'_'+j)),...dim.map(x=>iff('#t',t+20,x)))
  })
  beats.push(iff('#t',open,panel(label+' · 踩砖或选色，右键阿桑重听')))
  fn('jam/tick'+v,beats)
  live.push(at(17,action(v,cmd('jam/tick'+v))))
  for(let k=1;k<=3;k++){
   const id='jam/press'+v+'_'+k
   F['option/'+(40+k)].push(iff('#verseOld60',v,iff('#t',open+'..',cmd(id))))
   fn(id,'scoreboard players operation #before60 af = #note60 af',answer.map((wanted,j)=>{
    const next=wanted!==k?[sound('block.note_block.bass'),panel('这一拍该踩'+colors[wanted]+' · 前面算数，接着来')]:
      [sound('block.note_block.pling'),inc('#note60'),j+1===answer.length?cmd(v===3?'jam/finish':'jam/start'+(v+1)):panel(label+'   '+(j+1)+' / '+answer.length)]
    return next.map(x=>iff('#before60',j,x))
   }))
  }
 })
}
