const assert=require('node:assert/strict')
module.exports=(get,F,ok)=>{
 function trace(start,pass,goals){
  let queue=[start],seen=new Set([start.join()])
  for(const [x,z] of queue)for(let [u,v] of [[1,0],[-1,0],[0,1],[0,-1]]){
   let p=[x+u,z+v],id=p.join()
   if(!seen.has(id)&&pass(...p)){queue.push(p);seen.add(id)}
  }
  for(let [x,z] of goals)assert([[1,0],[-1,0],[0,1],[0,-1]].some(([dx,dz])=>seen.has([x+dx,z+dz].join())), 'blocked '+x+' '+z)
 }
 const walk=(x,z)=>x>=-10&&x<=92&&z>=-9&&z<=43&&get(x,8,z)!=='air'&&[9,10].every(y=>/^(air|.*carpet|.*sign)/.test(get(x,y,z)))
 trace([3,11],walk,[[-2,7],[3,7],[8,7],[11,12]])
 trace([62,15],walk,[[67,2],[83,3],[73,25],[69,31],[73,31],[77,31]])
 for(let z=12;z<=19;z++)for(let x=17;x<59;x++){
  assert(get(x,9,z).includes('powered_rail')&&get(x,8,z)==='redstone_block'&&get(x,10,z)==='air','track '+x+','+z)
 }
 ok('北环车站、雪村、火种、寄存处、过桥及复奏区步行连通。八条车道逐格核对供电和头部净空。')
 const swim=(x,z)=>x>1&&x<80&&z>0&&z<44&&[-30,-29].every(y=>get(x,y,z).startsWith('water'))
 trace([6,22],swim,[[14,16],[21,22],[32,27],[36,22],[47,22],[50,22]])
 trace([57,22],swim,[[58,16],[58,28],[66,22]])
 assert.equal(get(54,-29,22),'blue_ice')
 ok('明天号双格水道、各补氧点、冷柜及共鸣器可达。冰闸关闭时按两个独立舱段检测。')
 const aisle=(x,z)=>x>=95&&x<=119&&z>=-9&&z<=15&&get(x,-53,z)!=='air'&&[-52,-51].every(y=>get(x,y,z)==='air')
 const targets=[[99,-6],[115,-6],[107,-4],[107,-7],[97,1],[117,2],[117,-6],[97,-6],[98,-6],[116,-6],[107,-5],[97,3],[117,3],[107,-6]]
 for(const [x,z] of targets)assert(aisle(x,z),'blocked PvE spawn '+x+','+z)
 trace([107,12],aisle,targets)
 ok('零号冷库蓝灯至所有出生点可步行到达。')
 // Include the blocks placed at runtime by props, even when the world
 // generator leaves their cells empty. G must stop on the intended side.
 const shop=[ [1,9],[-10,8],[-9,-8],[1,-8],[11,-8],[1,-11],[-4,0],[1,0],[6,0] ]
 const stops=[ [1,11],[-8,8],[-9,-6],[1,-6],[11,-6],[1,-9],[-4,2],[1,2],[6,2] ]
 const fixtures=new Set(shop.map(p=>p.join()))
 const inShop=(x,z)=>x>=-12&&x<=14&&z>=-11&&z<=12&&!fixtures.has([x,z].join())&&get(x,-53,z)!=='air'&&[-52,-51].every(y=>get(x,y,z)==='air')
 for(let i=0;i<shop.length;i++){
  const [x,z]=stops[i], [a,b]=shop[i]
  assert(inShop(x,z)&&inShop((x+a)/2,(z+b)/2),'market sight line '+x+','+z)
  assert(F.props.some(c=>c.startsWith('summon interaction '+(a+.5)+' -52 '+(b+.5)+' ')),'missing market interaction '+a+','+b)
 }
 trace([1,11],inShop,stops)
 ok('夜班收银台、电池、三个供电点、卷闸门和三个保温柜的落脚点及正面视线检查通过。')
 for(let y=65;y<=67;y++)assert.equal(get(103,y,0),'air','rota obstructed above lectern')
 const archivePath=(x,z)=>x>=95&&x<=104&&z>=-9&&z<=22&&get(x,63,z)!=='air'&&[64,65].every(y=>/^(air|.*sign)/.test(get(x,y,z)))&&![[96,5],[103,0],[100,14],[100,-8]].some(([a,b])=>x===a&&z===b)
 for(const [x,z,a,b] of [[98,5,96,5],[101,0,103,0],[100,16,100,14],[100,-6,100,-8]]){
  assert(archivePath(x,z)&&archivePath((x+a)/2,(z+b)/2),'archive sight line '+x+','+z)
  assert(F.props.some(c=>c.startsWith('summon interaction '+(a+.5)+' 64 '+(b+.5)+' ')),'missing archive interaction')
 }
 trace([100,21],archivePath,[[98,5],[101,0],[100,16]])
 const openGate=(x,z)=>z===-5&&(x===99||x===100)||archivePath(x,z)
 trace([100,16],openGate,[[100,-6]])
 ok('档案馆两侧证据与借阅机可达。铜门开启后，复写件前可站立并有正面视线。')
 const choices=new Set()
 for(const c of F.pick){
   const m=c.match(/@s af_pick matches (\d+) /)
   if(!m||+m[1]<600)continue
   assert(!choices.has(m[1]),'duplicate input '+m[1]);choices.add(m[1])
 }
 for(const n of [600,601,602,603,604,605])assert(F.pick.find(x=>x.includes('af_pick matches '+n+' ')).includes('#finished af matches 1'))
 assert(F['again/604'].some(x=>x.includes('unless entity @a[scores={af_ok=0}]')))
 const reset=F.nextweek.join('\n')
 for(const k of ['#debt','#finished','#done3','#cargo','#slot','#winter','#voting','#trip'])assert(reset.includes('players reset '+k+' af'))
 for(const k of ['#cycle','#scarf','#ahere','#stamp0'])assert(!reset.includes('players reset '+k+' af'))
 ok('通关入口、重开许可、输入编号以及二周目进度重置和继承字段检查通过。')
}
