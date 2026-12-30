// Permanent 327 branch line. Everything here is below the service tunnels.
module.exports=(s,f,sign)=>{
 const box=(x,z,X,Z,b,y=9,Y=y)=>f(x,y,z,X,Y,Z,b)
 const dot=(x,z,b,y=9)=>s(x,y,z,b)
 const light=(x,z)=>{box(x,z,x,z,'dark_oak_fence',9,11);dot(x,z,'lantern',12)}
 // concourse, ticket hall, brass route map and dual platforms
 box(-10,1,19,27,'deepslate_tiles',8,16)
 box(-9,2,18,26,'air',9,15)
 box(-9,2,18,26,'smooth_stone',8)
 for(let z of [4,10,16,22])for(let x=-8;x<=16;x+=6){
  dot(x,z,'sea_lantern',15)
  if(z===4||z===22)box(x,z,x,z,'polished_basalt',9,14)
 }
 for(let z of [14,18]){
  box(-9,z,18,z,'yellow_concrete',8)
  box(-9,z,18,z,'yellow_carpet')
 }
 box(-8,2,10,2,'warped_planks',9,13)
 box(-8,3,-6,9,'waxed_copper_block',9,10)
 box(-8,9,-6,9,'black_stained_glass',11,12)
 box(13,5,18,6,'spruce_stairs[facing=north]')
 for(let [i,x] of [-2,3,8].entries()){
  box(x-1,3,x+1,3,'chiseled_quartz_block',10,13)
  dot(x,3,'red_concrete',11)
  dot(x,7,'polished_blackstone')
  dot(x,8,'cyan_glazed_terracotta',8)
 }
 sign(-5,9,10,0,['失物招领','有人落下了','一个冬天','请往东走 →'])
 sign(12,9,8,0,['北环 327','三灯全亮','方可发车','↓ 检票'])
 box(11,12,11,12,'lodestone')
 // route between the platform and the foot of the village
 box(19,10,55,21,'polished_blackstone_bricks',8,15)
 box(19,11,55,20,'air',9,14)
 for(let x=20;x<55;x+=5){
  box(x,11,x,20,'deepslate_bricks',14)
  box(x,12,x,19,'sea_lantern',13)
  for(let z of [11,20])box(x,z,x,z,'waxed_cut_copper',9,13)
 }
 // A passenger gets their own lane. Rail power is provided by the foundation.
 for(let z=12;z<=19;z++){
  box(17,z,58,z,'redstone_block',8)
  box(17,z,58,z,'powered_rail[shape=east_west,powered=true]')
  dot(16,z,'polished_andesite');dot(59,z,'smooth_quartz')
 }
 // permanent shrouded sky, exposed brick station and a snowbound village
 box(55,-9,92,43,'blue_terracotta',8,23)
 box(56,-8,91,42,'air',9,22)
 box(56,-8,91,42,'snow_block',8)
 for(let z=-6;z<42;z+=6)for(let x=57;x<92;x+=6)dot(x,z,'sea_lantern',22)
 box(55,11,56,20,'air',9,14)
 for(let z=12;z<=19;z++){
  box(55,z,58,z,'redstone_block',8)
  box(55,z,58,z,'powered_rail[shape=east_west,powered=true]')
 }
 box(60,10,65,21,'spruce_planks',8)
 box(60,14,87,16,'packed_mud',8)
 box(72,4,74,28,'packed_mud',8)
 for(let [x,z] of [[61,9],[66,19],[70,12],[76,18],[83,13],[69,25],[77,25],[79,6]])light(x,z)
 for(let [x,z] of [[58,0],[59,5],[78,-5],[88,-4],[60,24],[87,23],[59,37],[89,37],[85,9]]){
  for(let i=0;i<3;i++){let r=3-i;box(x-r,z-r,x+r,z+r,'spruce_leaves[persistent=true]',11+2*i,12+2*i)}
  box(x,z,x,z,'spruce_log',9,16);dot(x,z,'snow_block',17)
 }
 // split roof, two courtyards, open doorway faces the central street
 function house(x,z,b){
  box(x,z,x+10,z+9,b,9,13);box(x+1,z+1,x+9,z+8,'air',9,12)
  box(x,z,x+10,z+9,'dark_oak_planks',8)
  for(let i=0;i<5;i++)box(x-1+i,z-1,x+11-i,z+10,'snow_block',14+i)
  for(let k of [2,8])box(x+k-1,z+9,x+k+1,z+9,'glass',10,11)
  box(x+5,z+9,x+5,z+9,'air',9,11)
  for(let k of [0,10])for(let p of [0,9])box(x+k,z+p,x+k,z+p,'stripped_spruce_log',9,13)
  box(x+1,z+1,x+3,z+3,'bricks');dot(x+2,z+2,'smoker[facing=south]',10)
  box(x+8,z+2,x+9,z+6,'spruce_slab')
  dot(x+5,z+5,'lantern[hanging=true]',12)
  for(let k of [3,7])dot(x+k,z+10,'red_carpet')
 }
 house(62,-4,'bricks');house(78,-3,'stripped_birch_wood')
 dot(67,2,'campfire[lit=false]');dot(83,3,'barrel')
 box(67,9,67,13,'packed_mud',8);box(83,7,83,14,'packed_mud',8)
 sign(63,9,6,0,['老曹砂锅','先借火','后开席',''])
 sign(86,9,7,0,['车站寄存处','礼物请自取','不代发','马上到'])
 // Frozen river underneath a bridge
 box(56,21,91,23,'blue_ice',8)
 box(71,20,75,24,'spruce_planks',8)
 for(let x of [71,75])box(x,20,x,24,'spruce_fence')
 box(68,26,78,36,'polished_deepslate',8)
 for(let x of [69,73,77])for(let z of [27,31,35])dot(x,z,'sea_lantern',8)
 box(71,38,75,39,'nether_bricks',9,10)
 dot(73,38,'carved_pumpkin',11)
 dot(73,25,'note_block')
 for(let z of [29,34])for(let x of [65,81])light(x,z)
 sign(76,9,25,8,['年兽听戏','按音色踩灯','低  中  高','左  中  右'])
}
