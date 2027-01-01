// Five dodges lead into four distinct repairs. The highway snapshot also restores the relay floor.
module.exports=({F,fn,cmd,set,inc,iff,at,live,sound,title,resetRoad,J,txt})=>{
 const lane=(x,z,w=3,h=3)=>[x,z,x+w-1,z+h-1]
 const paint=([x,z,u,v],color)=>'fill '+x+' 63 '+z+' '+u+' 63 '+v+' '+color
 const road=lane(60,24,13,6), L=lane(60,24,4,6),R=lane(69,24,4,6),M=lane(65,24,3,6)
 const A=lane(60,24,4),B=lane(69,27,4),C=lane(60,27,4),D=lane(69,24,4)
 const red=paint(road,'red_concrete')
 const glow=(pad,color='gold_block')=>[paint(pad,color),'particle end_rod '+((pad[0]+pad[2]+1)/2)+' 64.6 '+((pad[1]+pad[3]+1)/2)+' .4 .3 .4 .01 12 force']
 const presence=(pad)=>'@a[x='+pad[0]+',y=63,z='+pad[1]+',dx='+(pad[2]-pad[0])+',dy=4,dz='+(pad[3]-pad[1])+']'
 const stage=(r,c)=>at(24,iff('#round',r,c))
 const bell=sound('block.amethyst_block.chime'),click=sound('block.note_block.hat')
 const restore='scoreboard players operation #life af = #capacity af'
 F['east/fight'].push(set('#first60',0),'scoreboard players operation #capacity af = #life af')
 // Park the station bell and its label below the road, including after a prop reload.
 // The invisible interaction target stays in place for the next attempt.
 const station=(y,dy)=>'execute as @e[tag=af_prop,x=66.5,y='+y+',z=26.5,distance=..0.6] at @s run tp @s ~ ~'+dy+' ~'
 const park=station(65.7,-5)
 F['step/24'].push(park)
 F.props.push(at(24,park))
 for(const path of ['win','fail']){
  const exit=path==='win'?'66.5 64 24.5 180 8':'66.5 64 28.5 180 15'
  F[path].push('tp @a[x=66.5,y=64,z=26.5,distance=..1.8] '+exit,station(60.7,5))
 }
 const plans=[
  ['接通两端','踩金色发信，再到绿格接收。可分头站位。',[[L,R]]],
  ['记住位置','记住金格。熄灯后回到原位，避开紫色假包。',[[D,C]]],
  ['跟着灯走','跟随海晶灯移动。每次变金都要有人接住。',[[R,M,L]]],
  ['五缺一','踩过金格和蓝格，全队回中间。',[[A,B]]]
 ]
 F['nav/24']=F['nav/24'].filter(c=>!c.includes('actionbar'))
 const total=5+plans.length
 fn('relay/miss','scoreboard players remove #life af 1',sound('block.glass.break'),set('#fault60',1))
 for(const [phase,[name,hint,patterns]] of plans.entries()){
  for(const [i,pattern] of patterns.entries()){
   const r=5+phase,[a,b,c]=pattern
   const steps=[]
   const on=(t,...actions)=>actions.flat(Infinity).forEach(x=>steps.push(iff('#t',t,x)))
   const capture=(t,pad,key)=>on(t,'execute if entity '+presence(pad)+' run scoreboard players set #'+key+' af 1')
   const test=(t,pad)=>on(t,'execute unless entity '+presence(pad)+' run scoreboard players set #fault60 af 1')
   const bar=s=>'title @a actionbar '+J(txt(s,'yellow'))
   const span=[112,96,112,148][phase]
   on(1,resetRoad,set('#fault60',0),set('#send60',0),set('#recv60',0),
    'bossbar set af:signal name '+J(txt(name+'  ·  '+(phase+1)+' / 4    剩余信号','aqua')),
    [iff('#first60',0,restore),set('#first60',1),bar(hint)])
   if(phase===0){
    on(12,red,glow(a),glow(b,'oxidized_copper'),bell,bar('发信 · 先踩金格'))
    capture('12..56',a,'send60')
    on(57,red,glow(b,'emerald_block'),click,bar('收信 · 进入绿格'))
    capture('57..109',b,'recv60')
    on(110,iff('#send60',0,set('#fault60',1)),iff('#recv60',0,set('#fault60',1)))
   }else if(phase===1){
    on(12,paint(road,'gray_concrete'),glow(a),bell,bar('记住金格的位置'))
    on(47,paint(road,'gray_concrete'),glow(b,'purple_concrete'),click,bar('留在原来的金格 · 不要追紫色'))
    test(86,a)
    on(87,glow(a),bell)
   }else if(phase===2){
    for(const [j,p] of pattern.entries()){
     const t=10+j*33
     on(t,red,glow(p,'sea_lantern'),click,bar('追光  '+(j+1)+' / 3   ·   变金时站在灯上'))
     on(t+28,glow(p),bell)
     test(t+28,p)
    }
   }else{
    on(8,paint(road,'gray_concrete'),glow(a),glow(b,'diamond_block'),bar('金、蓝各踩一次 · 不限顺序'))
    capture('8..103',a,'send60');capture('8..103',b,'recv60')
    on('9..103',iff('#send60',1,paint(a,'emerald_block')),iff('#recv60',1,paint(b,'emerald_block')))
    on(104,red,glow(M,'sea_lantern'),bell,bar('全队回到中间白线！'),iff('#send60',0,set('#fault60',1)),iff('#recv60',0,set('#fault60',1)))
    on(145,'execute as @a unless entity @s'+presence(M).slice(2)+' run scoreboard players set #fault60 af 1')
   }
   on(span-24,click);on(span-12,click)
   // Reset the timer last. A fault costs at most one signal; replay only this phrase.
   fn('relay/retry'+r,restore,set('#round',r),title('再试一次','只重做这一关 · '+name))
   fn('relay/end'+r,resetRoad,iff('#fault60',1,cmd('relay/miss')),iff('#fault60',0,inc('#round')),i===0?iff('#fault60',0,set('#first60',0)):null,
     iff('#fault60',0,sound('entity.experience_orb.pickup')),iff('#life','..0',cmd('relay/retry'+r)),set('#t',0),
     iff('#round',total,cmd('win')))
   on(span,cmd('relay/end'+r))
   fn('relay/run'+r,steps);live.push(stage(r,cmd('relay/run'+r)))
  }
 }
}
