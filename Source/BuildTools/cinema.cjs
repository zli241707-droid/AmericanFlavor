// Server shots use the same adventure-mode character. No spectator state, anchors or permanent input changes.
module.exports=({F,fn,live,pick,cmd,iff,at,set,inc,title,sound,say,menu,J})=>{
 const gate=(g,c)=>'execute '+g+' run '+c
 const timed=(key,a,b)=>'if score #'+key+' af matches '+a+'..'+b
 const frame=(i,c)=>iff('#t',i,c)
 const seq=[]
 const scene=(id,label,g,k,first,last,from,to,who='@a[tag=!af_freecam]')=>{
  const path=[]
  for(let i=first;i<=last;i++){
   const v=(i-first)/Math.max(1,last-first),u=v*v*(3-2*v)
   const pos=from.map((x,j)=>(x+(to[j]-x)*u).toFixed(3)).join(' ')
   path.push(iff('#'+k,i,'tp '+who+' '+pos))
  }
  fn('lens/'+id,set('#cinema',1),'data modify storage af:feed ui.shot set value '+J(label),path)
  seq.push(gate(g+' '+timed(k,first,last),cmd('lens/'+id)))
 }
 const q=n=>'if score #night af matches 0 if score #q af matches '+n
 const meal=q(0),flight=q(1)+' if score #flight af matches 1',last=q(27)+' if score #finish af matches 1'
 scene('window','曹记生蚝  /  19:26',meal,'t',29,86,[21.35,65,36.50,10,10],[21.78,65,37.63,15,16])
 scene('friends','五个人',meal,'t',87,151,[23.7,64,44.7,143,6],[23.35,64,43.34,119,9])
 scene('empty','六副碗筷',meal,'t',152,198,[23.72,64,39.54,54,10],[22.93,64,39.18,46,16])
 F['time/0_122'].push('tp @e[tag=seat1] 19.5 64.5 43.5 -135 3',sound('block.wooden_button.click_on'))
 F['time/0_182'].push('particle dust 0.88 0.72 0.46 0.6 21.5 65.1 41.5 .19 .1 .18 .01 12')
 F['tap/100'].push('effect give @a blindness 2 0 true',sound('entity.minecart.riding',0.55))
 scene('cabin','太平洋上空  /  07A',flight,'t',34,96,[-.45,64,.48,81,1],[-1.38,64,.48,93,3])
 scene('land','俄克拉荷马州  /  327 ms',flight,'t',129,169,[.5,64,-4.5,4,3],[.5,64,.33,0,1])
 const bus=q(5)
 live.splice(0,live.length,...live.filter(c=>!(typeof c==='string'&&c.includes('~0.125 64 26.5'))))
 // Track the storefronts to the north of the road, then tilt up for the rooftop shield.
 for(const [i,a,b,ya,yb,label,pa,pb] of [
   [0,1,65,213,190,'OKLAHOMA  /  07 环港线',-7,-8],
   [1,66,129,191,152,'五缺一网吧  /  停业第七年',-8,-6],
   [2,130,221,209,151,'陈晓生  /  爵士夜校',-9,-10],
   [3,222,302,211,160,'ROUTE 66  /  红土小馆',-31,-30],
   [4,303,362,211,180,'下一站  /  325 室',-7,-3]
 ]){
  const start=20.5+(a-1)/8,end=20.5+b/8
  scene('bus'+i,label,bus,'t',a,b,[start,64,26.5,ya,pa],[end,64,26.5,yb,pb])
 }
 live.push(at(5,'execute as @a[tag=af_freecam] at @s run tp @s ~0.125 64 26.5'))
 scene('chalk','历史没有如果',q(16)+' if score #sub af matches 1','silence',45,85,[84.65,64,14.4,149,2],[84.65,64,14.4,176,-7],'@a[tag=!af_freecam,x=83,y=64,z=12,distance=..9]')
 scene('look','万学斌',q(16)+' if score #sub af matches 1','silence',4,44,[84.45,64,14.03,149,4],[84.65,64,14.4,149,2],'@a[tag=!af_freecam,x=83,y=64,z=12,distance=..9]')
 F.mock=F.mock.filter(l=>!l.includes('run tp @s'))
 scene('wire','断电  /  终端被拒绝',q(11),'t',1,28,[66.5,64,13.4,180,2],[66.5,64,13.4,129,-5])
 scene('hall','记忆长廊',q(25)+' if score #walk af matches 1','reel55',1,46,[6.5,55,11.5,0,3],[6.5,55,14.5,-9,4])
 F.walk.push(set('#reel55',1))
 scene('back','这次我到了',last,'t',1,70,[21.65,65,36.6,11,12],[21.65,65,37.62,15,18])
 scene('late','19:27',last,'t',71,163,[23.52,64,44.25,129,7],[23.40,64,43.63,123,11])
 scene('table','20:11',last,'t',164,228,[18.20,64,39.48,-43,17],[18.21,64,39.48,-53,11])
 scene('reply','七年前',last,'t',229,311,[22.99,64,39.22,41,19],[22.33,64,39.15,27,14])
 F['last/60'].push('tp @e[tag=seat3] 20.5 64.5 43.5 -141 9',sound('block.wooden_door.close'))
 F['last/116'].unshift('particle smoke 21.5 65.3 41.5 .1 .1 .1 .01 5')
 F['last/155'].push(sound('block.wooden_door.open'))
 F['last/198'].push(sound('block.wooden_door.close'))
 F['last/238'].push(sound('block.note_block.bit',.63))
 F['last/396'].push('tp @a[tag=!af_freecam] 22.5 65 37.5 18 15')
 fn('lens/tick',set('#cinema',0),seq,iff('#reel55','1..46',inc('#reel55')))
 live.push(cmd('lens/tick'))
 F.init.push(set('#reel55',0))
 F.phone.push(menu('镜头设置',[['自由视角',915],['跟随运镜',916]]))
 for(const [id,mode] of [[915,'add'],[916,'remove']])pick.push(gate('if score @s af_pick matches '+id,'tag @s '+mode+' af_freecam'))
 F['time/0_56'].push(iff('#cycle','1..',menu('已看过的开场',[['跳至来电',917]],'@a')))
 pick.push(gate(q(0)+' if score #cycle af matches 1.. if score #t af matches 55..180 if score @s af_pick matches 917',set('#t',181)))
}
