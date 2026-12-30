// An appeal is played between the visa payment and the itinerary, in the same office.
module.exports=({F,fn,cmd,iff,set,inc,title,sound,say,txt,J})=>{
 const part=(v,c)=>iff('#review55',v,c)
 const phase=(v,c)=>iff('#phase',v,c)
 const gate=b=>'fill 39 40 23 41 43 23 '+b
 const panel=(x,b)=>'fill '+(x-1)+' 39 28 '+(x+1)+' 39 30 '+b
 const pads=[37,40,43],colors=['light_blue_concrete','yellow_concrete','magenta_concrete']
 const cue=['蓝色原件','黄色复印件','紫色回执']
 const stand=(j,c)=>'execute if entity @a[x='+(pads[j]-1)+',y=40,z=28,dx=2,dy=2,dz=2] run '+c
 const init=pads.map((x,i)=>panel(x,colors[i]))
 F.init.push(set('#review55',0),set('#overtime55',0))
 F['room/5'].push(init,part('1..3',gate('iron_bars')),
  'summon villager 44.5 41 25.5 {Tags:["af_prop","nightprop","examiner55"],Invulnerable:1b,Silent:1b,NoAI:1b,Rotation:[26f,0f],VillagerData:{type:"minecraft:snow",profession:"minecraft:librarian",level:4}}',
  'summon text_display 44.5 43.2 25.5 {Tags:["af_prop","nightprop"],billboard:"center",text:'+J(J(txt('审核官 · 最后一个工作日','gold')))+'}',
  pads.map((x,i)=>'summon text_display '+(x+.5)+' 41.8 29.5 {Tags:["af_prop","nightprop"],billboard:"center",text:'+J(J(txt(cue[i],'white')))+'}'))
 fn('review/open',gate('iron_bars'),set('#review55',1),set('#overtime55',1),inc('#deadline',400),'tp @a 40.5 40 32.5 180 14',title('材料不全','听审核官口令，走到对应窗口的色砖上'))
 for(const name of ['normal','tap/541'])F[name].push(cmd('review/open'))
 F.reopen.unshift(set('#review55',0),init)
 const tasks=[[0,1,2],[2,0,1],[1,2,0]]
 const voices=['没有原件，复印件怎么证明自己是复印件？','有了原件，我怎么知道你复印过？','登机口在催了。把回执给我。']
 for(let i=0;i<3;i++){
  const j=tasks[i][0],k=i+1
  fn('review/'+k,
   iff('#overtime55',1,say('审核官  '+voices[i])),
   iff('#overtime55',1,sound('block.iron_door.close')),
   'title @a actionbar '+J(['',txt('第 '+k+' 轮  ·  站上'+cue[j]+'   ','gold'),{score:{name:'#overtime55',objective:'af'}},txt(' / 90 刻')]),
   iff('#overtime55','1..89','particle electric_spark '+(pads[j]+.5)+' 40.3 29.5 0.5 0.2 0.5 0.03 5'),
   iff('#overtime55','10..',stand(j,cmd('review/pass'+k))),
   part(k,iff('#overtime55','90..',cmd('review/miss'))))
  fn('review/pass'+k,sound('block.anvil.use'),set('#review55',k+1),set('#overtime55',0),panel(pads[j],'sea_lantern'),k===3?[gate('air'),title('准予通行','机场 → 札幌 → 小樽'),say('审核官  我签完了。您承诺的返程日期，谁给您签？')]:[])
 }
 fn('review/miss',set('#overtime55',0),'scoreboard players remove #deadline af 40','tp @a 40.5 40 32.5 180 9',sound('block.note_block.bass'),say('叫号过期，扣两秒。从当前窗口重新来。'))
 F['guide/5'].push(part('1..3',inc('#overtime55')),...[3,2,1].map(k=>part(k,cmd('review/'+k))))
 for(let i=0;i<3;i++)F['night/stop5'+i]=F['night/stop5'+i].map(c=>part(4,c))
 // Keep the progress if the group leaves and returns in the middle of the hearing.
 F['enter/5'].push(part('1..3',set('#overtime55',0)))
}
