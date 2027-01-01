// Port street accents. All circulation stays at y=64 except the walk-up and roof.
// The bus dolly owns z=26. The relay fight fills x=60..72, z=24..29.
module.exports=(s,f,sign)=>{
 const post=(x,z,y,Y,b)=>f(x,y,z,x,Y,z,b)
 const floor=(x,z,X,Z,y,b)=>f(x,y,z,X,y,Z,b)
 const note=(x,y,z,rot,lines)=>sign(x,y,z,rot,lines.split('|'))
 const stair=(x,y,z,b,d)=>s(x,y,z,b+'_stairs[facing='+d+']')
 const plant=(x,y,z,kind='fern')=>s(x,y,z,'potted_'+kind)
 const brass='waxed_cut_copper',gold='ochre_froglight',pale='smooth_quartz',black='polished_blackstone'
 // International arrivals. The aisle skirts the customs counter on the right.
 floor(1,12,1,15,63,'blue_concrete')
 s(1,63,13,'sea_lantern')
 for(const z of [11,16])s(1,63,z,'light_blue_concrete')
 for(let x=2;x<=18;x+=2)s(x,63,19,'light_blue_concrete')
 for(const x of [-11,21])for(const z of [10,14,18]){
  post(x,z,67,69+Math.floor(Math.min(z-8,21-z)/2),'chain')
  s(x,66,z,'end_rod[facing=down]')
 }
 // Backlit arrivals board.
 floor(-10,9,-4,9,67,'black_concrete')
 for(const x of [-10,-4]){
  post(x,9,64,68,'polished_basalt')
  s(x,68,9,'sea_lantern')
 }
 for(const x of [-9,-7,-5])s(x,67,9,'cyan_concrete')
 note(-9,68,9,0,'OKLAHOMA|AF 327 天津|已到达|行李带 07')
 note(-7,68,9,0,'AF 120 天津|延误七年|原因|等一位乘客')
 note(-5,68,9,0,'市区接驳|海关 → 行李|→ 售票处|跟随蓝线')
 // Unclaimed baggage, a lost and found office, and the belt motor housing.
 floor(5,9,11,11,64,'light_gray_concrete')
 for(const x of [5,11])post(x,11,65,67,'quartz_pillar')
 floor(5,9,11,11,68,'cyan_terracotta')
 floor(6,11,10,11,67,'orange_concrete')
 for(const [x,b] of [[6,'green'],[8,'orange'],[9,'blue']]){
  s(x,65,11,b+'_concrete')
  s(x,66,11,'stone_button[face=floor]')
 }
 note(7,65,11,0,'失物招领|一支萨克斯|七年前寄存|失主说马上到')
 for(const x of [5,11])for(const z of [13,17])s(x,64,z,'polished_blackstone_bricks')
 floor(14,16,17,16,67,'white_concrete')
 for(const x of [14,16])s(x,67,16,'sea_lantern')
 for(let z=10;z<15;z++){
  stair(20,64,z,'quartz','east')
  s(19,63,z,'smooth_basalt')
 }
 // Shelter on the harbor side. Leave the crosswalk and the restaurant sightline open.
 for(const x of [10,16]){
  post(x,32,64,67,'polished_andesite')
  s(x,67,32,gold)
 }
 floor(10,31,16,32,68,'cyan_stained_glass')
 floor(10,31,16,31,67,'smooth_quartz_slab[type=top]')
 for(let x of [11,12,14,15])stair(x,64,32,'spruce','south')
 note(16,68,32,8,'夜间接驳|07 路|潮汐街 → 东岸|末班 19:27')
 // Tree-lined lay-by. One car is taking six people to dinner.
 floor(4,31,7,46,63,'gray_concrete')
 for(const z of [34,42]){
  floor(7,z,12,z+4,63,'gray_concrete')
  for(const edge of [z,z+4])floor(7,edge,12,edge,63,'white_concrete')
  for(const x of [8,10])s(x,63,z+2,'yellow_concrete')
 }
 floor(7,43,12,45,64,'yellow_concrete')
 floor(8,43,11,45,65,'gray_stained_glass')
 floor(8,43,11,45,66,'smooth_quartz_slab')
 for(const z of [43,45]){
  for(const x of [8,11])s(x,64,z,'black_concrete')
  s(7,64,z,'sea_lantern')
  s(12,64,z,'redstone_block')
 }
 s(12,64,42,'polished_andesite')
 note(12,65,42,8,'曹记接客专车|准载六人|累计空驶里程|327 公里')
 for(let x=7;x<=12;x++)s(x,63,41,'smooth_stone')
 for(let z=34;z<=46;z+=3)s(4,63,z,'white_concrete')
 for(const x of [38,47,80,89]){
  post(x,21,64,65,'polished_blackstone_bricks')
  s(x,66,21,gold)
 }
 note(38,67,21,0,'美国风味 Jazz|舞台入口 →|红毯找陈晓生|先看灯再踩砖')
 note(80,67,21,0,'天津职业学院 →|历史公开课|欢迎旁听|不欢迎旁白')
 // Blue Seven. Lightbox stave on the back wall, projected note on the marquee.
 for(const x of [35,49])for(const z of [7,11,15]){
  f(x,66,z,x,69,z+1,'purple_stained_glass')
  f(x,70,z,x,70,z+1,'waxed_cut_copper')
  s(x===35?36:48,70,z,'pearlescent_froglight')
 }
 for(const y of [66,68,70])f(39,y,6,45,y,6,'waxed_cut_copper')
 for(const [x,y] of [[40,66],[42,68],[44,67]]){
  post(x,6,y,y+2,'gold_block')
  s(x-1,y,6,gold)
  s(x,y,6,gold)
 }
 for(const x of [36,48]){
  post(x,11,64,66,black)
  s(x,64,11,'note_block')
  s(x,66,11,'note_block')
 }
 floor(40,18,44,19,72,black)
 for(const x of [40,44])post(x,19,73,76,'gold_block')
 f(40,76,19,44,76,19,gold)
 for(const x of [40,44])floor(x-1,19,x,19,73,'pearlescent_froglight')
 // Late-night market, with a parcel on hold behind the till.
 floor(51,10,57,17,63,'polished_diorite')
 f(51,64,10,57,67,10,'prismarine_bricks')
 for(const x of [51,57]){
  f(x,64,11,x,67,17,'light_blue_stained_glass')
  for(const z of [12,17])post(x,z,64,67,'quartz_pillar')
 }
 for(const x of [52,56])post(x,17,64,66,'glass')
 floor(51,10,57,18,68,'warped_planks')
 for(let x=51;x<=57;x++){
  s(x,67,17,x%2?'orange_concrete':'white_concrete')
  s(x,67,18,x%2?'orange_wool':'white_wool')
  s(x,69,17,x%2?'warped_slab':'smooth_quartz_slab')
 }
 floor(53,17,55,17,68,'sea_lantern')
 note(54,69,17,0,'午夜便利亭|24 HOURS|不卖时间|晚班有人')
 for(const x of [52,56]){
  post(x,11,64,66,'bookshelf')
  s(x,67,11,'sea_lantern')
  s(x,64,15,'barrel[facing=up]')
 }
 floor(53,12,55,12,64,pale)
 s(53,65,12,'polished_blackstone_pressure_plate')
 s(55,65,12,'flower_pot')
 note(54,65,12,0,'代收快递|六只纸杯|收件人 陈嘉乐|转 零号冷库')
 s(52,65,15,'melon')
 s(56,65,15,'pumpkin')
 floor(53,16,55,16,64,'orange_carpet')

 // Route 66 lunch counter on the market's east window. No obstruction on the sidewalk.
 s(56,64,18,'smoker[facing=south,lit=true]')
 s(56,65,18,'heavy_weighted_pressure_plate')
 s(57,64,18,'red_terracotta')
 note(57,65,18,0,'66 号洋葱堡|学生餐两份|一人一份|别把朋友忘了')
 s(55,66,18,'lantern[hanging=true]')
 for(const x of [51,57])post(x,16,69,74,brass)
 const digits=['1110111','1000100','1110111','1010101','1110111']
 for(let r=0;r<5;r++)for(let i=0;i<7;i++)
  s(51+i,75-r,16,digits[r][i]==='1'?gold:'red_terracotta')
 for(const x of [51,57])s(x,76,16,'redstone_torch')
 note(53,69,17,0,'ROUTE 66|俄克拉荷马州|红土小馆|洋葱多加一倍')
 // Dorm 325. A wool cot does not alter the party's respawn point or advance global time.
 floor(62,11,63,11,64,'smooth_quartz_slab[type=top]')
 s(62,65,11,'white_carpet')
 s(63,65,11,'cyan_carpet')
 s(61,65,11,'flower_pot')
 s(72,64,8,'dark_oak_planks')
 plant(72,65,8,'bamboo')
 floor(69,17,72,17,67,'dark_oak_slab[type=top]')
 f(59,68,18,73,68,18,'polished_andesite')
 for(const x of [59,73])for(let y=64;y<=74;y+=2)s(x,y,18,'polished_granite')
 s(66,67,19,'sea_lantern')
 // An actual return stair with a landing on each level, ending on the shared roof.
 for(let i=0;i<5;i++){
  stair(74,64+i,8+i,'polished_andesite','south')
  if(i)post(74,8+i,63+i,63+i,'gray_concrete')
 }
 floor(74,13,75,14,68,'polished_andesite')
 f(73,69,13,73,71,13,'air')
 for(let i=0;i<6;i++){
  stair(75,69+i,12-i,'polished_andesite','north')
  s(75,68+i,12-i,'gray_concrete')
  s(76,69+i,12-i,'polished_andesite')
  s(76,70+i,12-i,'iron_bars')
 }
 for(const [x,z] of [[74,14],[75,14],[75,6],[73,6]]){
  post(x,z,64,z===14?68:74,'polished_andesite')
 }
 floor(72,6,75,6,74,'polished_andesite')
 s(72,75,7,'air')
 f(72,75,5,75,75,5,'iron_bars')
 f(74,68,15,75,68,15,'polished_andesite')
 f(74,69,15,75,69,15,'iron_bars')
 note(74,64,6,0,'天台看桥|沿外梯上楼|今晚不收票|请自带愿望')
 note(75,69,14,8,'二层  /  排练室|转身上天台|请轻声上楼|楼下在熬夜')
 floor(63,12,72,13,69,'cyan_carpet')
 f(66,69,8,66,72,11,'stripped_spruce_log')
 f(66,69,14,66,72,17,'stripped_spruce_log')
 floor(66,12,66,13,72,'stripped_spruce_log')
 // The band rehearsed upstairs. The last row was always free.
 floor(60,8,64,8,69,'polished_blackstone')
 f(60,70,8,64,70,8,'note_block')
 floor(60,8,64,8,71,'polished_blackstone_slab')
 for(const x of [61,63])stair(x,69,10,'dark_oak','south')
 for(const x of [60,64]){
  post(x,16,69,70,'bookshelf')
  s(x,71,16,'lantern')
 }
 s(62,69,16,'lectern[facing=north]')
 note(63,69,16,8,'留言簿  /  嘉乐|你演出那晚|我坐最后一排|那排不收钱')
 for(const x of [68,71]){
  s(x,69,9,'barrel[facing=up]')
  s(x,70,9,'note_block')
  s(x,69,16,'dark_oak_planks')
  s(x,70,16,black)
  stair(x,69,15,'dark_oak','north')
 }
 for(const [x,z] of [[64,10],[64,14],[68,10],[71,14]])s(x,73,z,gold)
 // Roof seats face the bridge, close enough for two people to watch the same sky.
 for(const x of [64,66])stair(x,75,12,'spruce','south')
 s(65,75,12,'barrel[facing=up]')
 s(65,76,12,'lantern')
 note(67,75,12,8,'两张票根|AF 327|07A  已登机|07B  空座')
 for(const x of [60,70])for(const z of [8,16]){
  s(x,75,z,'composter')
  post(x,z,76,77,'azalea_leaves[persistent=true]')
 }
 // Campus reading hall. Clerestory walls, end archives and paired display cases.
 for(const x of [77,90]){
  for(const z of [2,6,10,13]){
   f(x,66,z,x,70,z+1,'light_blue_stained_glass')
   f(x,65,z,x,65,z+1,'smooth_quartz')
   f(x,71,z,x,71,z+1,'dark_prismarine')
  }
  post(x,17,64,70,'quartz_pillar')
 }
 for(const x of [79,88]){
  post(x,1,64,69,'bookshelf')
  s(x,70,1,gold)
 }
 f(81,69,1,87,69,1,'stripped_dark_oak_log')
 floor(81,1,87,1,64,'dark_oak_planks')
 for(const x of [81,87])s(x,65,2,'lectern[facing=south]')
 floor(82,3,86,3,63,brass)
 floor(84,11,84,17,63,'stripped_spruce_wood')
 note(84,65,9,0,'公开课  /  历史|请按年份作答|史料有分歧时|先查原稿')
 for(const x of [79,87]){
  s(x,64,19,'polished_granite')
  s(x,65,19,'composter')
  s(x,66,19,'azalea_leaves[persistent=true]')
  s(x,67,19,'flowering_azalea_leaves[persistent=true]')
 }
 // Low guide lights trace the lab and pier paths, away from the combat road.
 for(let z=35;z<46;z+=3)for(const x of [41,45])s(x,63,z,'sea_lantern')
 for(const x of [35,49]){
  floor(x,45,x+2,45,64,'polished_andesite')
  s(x,65,45,'brewing_stand')
  s(x+1,65,45,'tinted_glass')
  s(x+2,65,45,'lectern[facing=north]')
 }
 note(47,64,45,8,'实验记录 07B|另一端没有断线|只是有人|没有接听')
 for(let z=35;z<49;z+=3)for(const x of [64,66])s(x,63,z,'ochre_froglight')
 note(67,64,44,8,'潜水区|沿栈桥走到底|看水底的灯|铜拱门后是金台')
}
