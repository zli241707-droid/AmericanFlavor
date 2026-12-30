const assert=require('node:assert/strict')
module.exports=(P,Q,F,get)=>{
 const report=[],ok=s=>report.push(s),coord=(x,z)=>x+','+z
 const transparent=b=>/^(air|.*sign|.*carpet|.*pressure_plate|iron_door|.*button|short_grass|torch|light)(\[|$)/.test(b)
 const walk=(x,z)=>transparent(get(x,64,z))&&transparent(get(x,65,z))&&!/^(air|water)/.test(get(x,63,z))
 let queue=[[0,0]],reach=new Set(['0,0'])
 for(let [x,z] of queue)for(let [a,b] of [[x+1,z],[x-1,z],[x,z+1],[x,z-1]])if(!reach.has(coord(a,b))&&walk(a,b)){queue.push([a,b]);reach.add(coord(a,b))}
 for(let [k,[x,z]] of Object.entries(P)){
  assert(Number.isInteger(x)&&Number.isInteger(z)&&x>=-64&&x<96&&z>=-48&&z<64)
  assert(reach.has(coord(x,z)),k+' unreachable '+get(x,64,z))
  assert(F['click/'+k]&&F.props.some(l=>l.includes('af_'+k+'"')))
 }
 ok('地图平面可达性 '+Object.keys(P).length+' 个地点，假设门已打开')
 require('./audit.cjs')(get,F,ok)
 const goods=new Set(),seen=new Set(),need={3:'行李',4:'车票',6:'钥匙',12:'手电',13:'照片',16:'信封',18:'工牌',21:'生蚝'}
 const refs=l=>[...l.matchAll(/function af:([a-z0-9_/]+)/g)].map(m=>m[1])
 const graph=Object.fromEntries(Object.entries(F).map(([n,lines])=>[n,lines.flatMap(refs)]))
 const entered=new Set(),stack=new Set()
 function check(n){assert(!stack.has(n),'recursive '+n);if(entered.has(n))return;stack.add(n);assert(graph[n],n);graph[n].forEach(check);stack.delete(n);entered.add(n)}
 for(let n in graph)check(n)
 for(let [i,[k,label,help,event,item]] of Q.entries()){
  assert(P[k]&&event&&label&&help&&F['step/'+i]&&F['use/'+i])
  assert(!seen.has(k+'/'+event),'duplicate event '+event);seen.add(k+'/'+event)
  if(need[i])assert(goods.has(need[i]),need[i])
  if(item){assert(!goods.has(item));goods.add(item)}
  let roots=['use/'+i,...F.pick.filter(l=>l.includes('#old af matches '+i+' ')).flatMap(refs),...F.live.filter(l=>l.includes('#q af matches '+i+' ')).flatMap(refs),...F.phone.filter(l=>l.includes('#old af matches '+i+' ')).flatMap(refs)]
  const visited=new Set(),next=new Set()
  function visit(n){if(visited.has(n))return;visited.add(n);if(n.startsWith('step/'))next.add(+n.slice(5));else graph[n].forEach(visit)}
  roots.forEach(visit)
  if(i<Q.length-1)assert(next.has(i+1),i+' missing next')
  for(let j of next)assert(j===i+1||i===24&&j===23,'unexpected transition '+i+' -> '+j)
  if(i<26)assert(!visited.has('ending'))
 }
 assert(F.ending.includes('function af:step/27'))
 for(let n in F)for(let line of F[n]){
  if(/scoreboard players (add|remove) \S+ \S+ -/.test(line))throw Error(line)
  if(line.includes('function af:ending'))assert.equal(n,'tally')
  if(line.includes('function af:tally'))assert(line.includes('#q af matches 26 '))
 }
 ok('状态入口、前置、分支出口、奖励唯一性、引用闭合、函数无递归、结局入口检查通过')
 ok('动态时序、数值增减及实体交互另需运行测试。静态路径不代表玩家已通关。')
 require('fs').writeFileSync('build/checks.txt',report.join('\n'));console.log(report)
}
