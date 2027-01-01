// Port of Elsewhere | hand-authored voxel set, Java 1.20.1
module.exports=(set,fill,sign)=>{
 const Q='smooth_quartz',I='iron_block',C='cyan_terracotta',G='gray_concrete',A='air',L='sea_lantern',Y='yellow_concrete',W='white_concrete',B='bricks',D='deepslate_tiles',F='light_blue_stained_glass',P='spruce_planks',M='polished_andesite',S='smooth_stone',O='orange_concrete',T='dark_oak_planks',K='black_concrete',R='red_concrete'
 const strip=(x,z,X,Z,b,h=63)=>fill(x,h,z,X,h,Z,b)
 const pier=(x,z,X,Z,b)=>{fill(x,60,z,X,62,Z,'stone');strip(x,z,X,Z,b)}
 const post=(x,z,y,b,start=64)=>fill(x,start,z,x,y,z,b)
 function rim(x,z,X,Z,y,b,H=y){fill(x,y,z,X,H,z,b);fill(x,y,Z,X,H,Z,b);fill(x,y,z,x,H,Z,b);fill(X,y,z,X,H,Z,b)}
 const stair=(b,d='north',u='bottom')=>b+'_stairs[facing='+d+',half='+u+']'
 const seat=(x,z,d,b='spruce',y=64)=>set(x,y,z,stair(b,d))
 const pot=(x,z,y=65,f='fern')=>set(x,y,z,'potted_'+f)
 const note=(x,z,lines,y=64,dir=0)=>sign(x,y,z,dir,lines.split('|'))
 const panel=(x,y,z,lines,b=C,rot=0)=>{fill(x-1,y,z,x+1,y,z,b);set(x,y,z,L);note(x,z,lines,y+1,rot)}
 function tree(x,z,h=5,leaf='oak'){post(x,z,63,'rooted_dirt',63);for(let j=-2;j<=1;j++){let r=j<0?2:1;for(let i=-r;i<=r;i++)for(let k=-r;k<=r;k++)if(Math.abs(i)+Math.abs(k)<2*r)set(x+i,h+64+j,z+k,leaf+'_leaves[persistent=true]')}post(x,z,h+63,'oak_log')}
 function lamp(x,z,d=1){post(x,z,67,'polished_blackstone_wall');set(x,64,z,D);fill(x,68,Math.min(z,z+d),x,68,Math.max(z,z+d),D);set(x,68,z+d,L);fill(x,69,Math.min(z,z+d),x,69,Math.max(z,z+d),'polished_blackstone_slab')}
 // Seawall, arterial road and pedestrian crossings
 pier(-14,7,90,33,S);pier(22,-13,90,7,'grass_block');pier(-6,33,54,49,'grass_block');pier(77,34,90,49,'grass_block')
 pier(-7,-41,21,7,'gray_concrete');strip(-13,23,90,30,G)
 for(let z of [23,30])strip(-13,z,90,z,'light_gray_concrete')
 for(let x=-13;x<89;x+=6)strip(x,27,x+1,27,Y)
 for(let x of [19,42,65,83])for(let z=24;z<=30;z+=2)strip(x-1,z,x+1,z,'white_concrete')
 for(const x of module.exports.roadLamps)lamp(x,22)
 for(let x of [13,37,49,59,72,87])lamp(x,31,-1)
 // Two low wildflower beds leave the Route 66 sign visible from a seated bus.
 for(const x of [51,57]){
  strip(x-1,21,x+1,21,'grass_block')
  set(x-1,64,21,'allium');set(x,64,21,'orange_tulip');set(x+1,64,21,'azure_bluet')
 }
 for(let x of [28,74]){strip(x-1,20,x+1,22,'grass_block');tree(x,21,5,x===74?'cherry':'oak')}
 // Across the bay: double-deck highway and red cable bridge
 for(let x=-54;x<=86;x+=10){fill(x,59,-36,x+1,70,-34,M);fill(x,69,-39,x+1,70,-31,M)}
 strip(-55,-40,90,-30,G,71);for(let z of [-40,-30])strip(-55,z,90,z,'stone_brick_wall',72)
 for(let x=-54;x<=86;x+=5)strip(x,-35,x+2,-35,W,71)
 for(let tx of [-30,14,58]){
  for(let z of [-40,-30]){
   fill(tx-1,60,z,tx+1,90,z,R)
   for(let i=-22;i<=22;i++){let y=76+Math.round(13*(1-Math.abs(i)/22)**2);set(tx+i,y,z,O);if(i%4===0&&i!==0)post(tx+i,z,y-1,'iron_bars',73)}
   set(tx,91,z,'redstone_block')
  }
  for(let y of [82,88])fill(tx-1,y,-40,tx+1,y+1,-30,R)
 }
 // Cargo terminal and gantry
 pier(-55,-19,-34,34,M)
 for(let x of [-53,-48,-43])for(let z of [-15,-4,7,18]){
 const h=(x+z+100)%3+1
 for(let i=0;i<h;i++){let b=[C,R,Y,W][(x+z+100+i)%4];fill(x,64+i*3,z,x+3,66+i*3,z+8,b);fill(x,64+i*3,z+9,x+3,66+i*3,z+9,I);for(let dz of [1,3,5,7])post(x+3,z+dz,66+i*3,'gray_terracotta',64+i*3)}
 }
 for(let z of [-8,20]){
  for(let x of [-40,-35])fill(x,64,z,x+1,80,z+1,O)
  fill(-46,79,z,-19,80,z+1,Y);fill(-41,81,z,-38,86,z+1,O);fill(-38,77,z,-36,78,z+1,F)
  for(let i=0;i<18;i++)set(-38+i,86-Math.floor(i/3),z,'iron_bars')
  for(let x of [-26,-23])post(x,z,78,'chain',71)
  fill(-27,70,z,-22,70,z+1,K)
 }
 for(let z=-28;z<35;z+=7)set(-18,62,z,z%2===0?R:L)
 // Plane, tail and boarding collar
 strip(-2,-22,2,8,'light_gray_wool')
 for(let z=-21;z<=6;z++){
 for(let x of [-3,3]){post(x,z,66,W,63);set(x,65,z,Math.abs(z)<=1?'glass':z%3===0?F:'blue_concrete');set(x,67,z,stair('quartz',x<0?'east':'west'));set(x,62,z,'blue_concrete')}
 strip(-2,z,2,z,Q,67);if(z%4===0)set(0,67,z,L)
 if(z%3===1||z%3===-2)for(let x of [-2,-1,1,2])if(z!==1||x>0)seat(x,z,'north','dark_oak')
 for(let x of [-2,2])set(x,66,z,'smooth_quartz_slab[type=top]')
 }
 fill(-2,64,-22,2,66,-22,W);fill(-1,67,-21,1,72,-18,'blue_concrete');for(let j=0;j<5;j++)fill(0,73+j,-22,0,73+j,-18-j,O)
 for(let i=0;i<=11;i++)for(let d of [-1,1]){let x=d*(4+i),z=-10-Math.floor(i/2);strip(x,z,x,z+6-Math.floor(i/3),I,63);set(x,64,z,'light_gray_carpet');if(i===11)post(x,z,65,R)}
 for(let x of [-7,7]){fill(x-1,62,-8,x+1,64,-4,Q);set(x,63,-3,K)}
 fill(-3,64,6,3,67,6,Q);fill(-1,64,6,1,66,8,A)
 for(let x of [-2,2])fill(x,64,6,x,67,8,F)
 strip(-1,6,1,8,I,67);strip(0,1,0,8,'blue_concrete',63);set(0,63,0,'blue_wool')
 note(1,5,'AF 327|入境 ARRIVALS|沿蓝线前行|海关 9 m',64,8)
 // Terminal: vaulted glass hall, saw-toothed steel rafters
 strip(-12,8,22,21,'polished_diorite');rim(-12,8,22,21,64,F,70)
 for(let x=-12;x<=22;x+=2)for(let z of [8,21])post(x,z,70,x%6===0?I:'gray_stained_glass')
 for(let z=8;z<=21;z++){
 let y=70+Math.floor(Math.min(z-8,21-z)/2)
 strip(-12,z,22,z,z%2===0?F:I,y)
 for(let x of [-12,-5,4,12,22]){set(x,y-1,z,Q);if(z===12||z===18)set(x,y-2,z,L)}
 for(let x of [-12,22])post(x,z,y,M,70)
 }
 fill(-1,64,8,1,66,8,A);fill(18,64,21,20,67,21,A)
 strip(-1,8,1,11,'blue_concrete');strip(0,11,0,18,'blue_concrete');strip(0,18,19,18,'blue_concrete');strip(19,18,19,22,'blue_concrete')
 for(let p of [[0,10],[0,15],[4,18],[12,18],[19,20]])set(p[0],63,p[1],L)
 fill(-2,68,13,2,69,13,'blue_concrete');panel(0,67,13,'01|海关|CUSTOMS|↓',C,8)
 strip(-2,13,0,13,C,64);set(0,64,13,L);note(-1,13,'入境申报|请说明来意|严禁携带|未申报的乡愁',65)
 for(let z of [11,12,14,15])for(let x of [-3,3])set(x,64,z,'polished_blackstone_wall')
 for(let x of [-9,-8,-7])for(let z of [11,15,19])seat(x,z,'north','quartz')
 for(let z of [10,17]){set(-11,64,z,'barrel');pot(-11,z,65,'azalea_bush')}
 strip(5,13,11,17,'polished_blackstone',64);strip(6,14,10,16,I,64)
 for(let x of [6,8,10]){set(x,65,14,x===8?O:R);set(x,66,14,'polished_blackstone_button[face=floor]')}
 set(8,64,17,'blue_concrete');note(6,17,'02|行李转盘|天津 → 俄州|蓝箱请核对姓名',65)
 fill(14,64,16,17,66,16,'blue_concrete')
 for(let x of [14,16]){set(x,65,16,L);set(x,64,17,'barrel[facing=south]')}
 note(14,17,'03|车票 07 路|单程票|不出售返程',65)
 for(let x of [16,21])post(x,22,68,Q)
 strip(15,21,22,23,'cyan_stained_glass',69)
 note(21,23,'04 • 07 路|机场 → 潮汐街|候车请向南|站台在斑马线',64)
 // Waterfront: mooring piles, launch and lobster shack
 pier(59,33,70,44,P);strip(63,45,67,50,P)
 for(let x of [59,70])for(let z of [35,39,44]){post(x,z,64,'stripped_spruce_log',59);set(x,65,z,'lantern')}
 for(let x of [63,67])for(let z of [46,50])post(x,z,64,'stripped_spruce_log',59)
 for(let x of [60,63])for(let z of [36,40])post(x,z,67,'spruce_log')
 strip(59,35,64,41,'warped_slab',68);strip(60,36,63,37,'barrel',64)
 for(let x of [60,61,62])set(x,64,40,'barrel[facing=up]')
 note(61,40,'俄州内河港|驳船换卡车|生蚝涨 327%|限购半只',65)
 for(let x of [72,76])strip(x,36,x,46,W,63);strip(73,35,75,47,'dark_oak_planks',63);strip(74,34,74,48,R,63)
 fill(73,64,40,75,65,43,Q);strip(73,40,75,43,F,65);strip(72,39,76,44,O,66);post(74,42,70,'iron_bars',67);set(74,71,42,L)
 // Boarded-up internet cafe
 strip(25,9,33,18,'birch_planks');rim(25,9,33,18,64,B,68)
 strip(25,9,33,18,D,69);fill(26,65,18,32,66,18,'black_stained_glass')
 for(let x of [26,27,29,31,32])set(x,x%2+65,18,'spruce_trapdoor[facing=north,open=true]')
 fill(27,64,18,28,66,18,A);strip(25,19,33,19,'dark_oak_slab',67)
 for(let x of [27,29,31]){set(x,64,11,T);set(x,65,11,K);seat(x,13,'south','dark_oak')}
 for(let z of [10,14,16])set(26,64,z,'cobweb')
 note(30,19,'五缺一网吧|停业第七年|遗失会员卡|请到港口认领')
 panel(29,69,18,'我的天津职业学院|俄州异地招生|专业服从调剂|年份也是')
 // Jazz theatre, gold relief, suspended marquee, stage and upright piano
 strip(35,5,49,18,T);rim(35,5,49,18,64,'purple_terracotta',71);strip(35,5,49,18,D,72)
 for(let x of [35,37,39,45,47,49]){post(x,19,71,'polished_blackstone_bricks');post(x,19,70,'ochre_froglight',68);set(x,71,19,'gold_block')}
 for(let x of [36,38,46,48])post(x,18,67,'magenta_stained_glass',65)
 fill(40,64,18,44,67,18,A);strip(39,18,45,20,D,68)
 for(let x=39;x<=45;x++)set(x,68,20,x%2?L:'gold_block')
 panel(42,69,19,'BLUE • SEVEN|爵士学院|七年制|包教不包脱单','purple_concrete')
 strip(41,12,43,20,'red_wool');for(let [i,b] of ['blue','red','yellow'].entries())set(40+i*2,63,i===1?16:14,b+'_concrete')
 strip(36,6,48,10,'cherry_planks',64)
 for(let x of [36,37,38,46,47,48])post(x,6,70,x%2?R:'red_terracotta',65)
 for(let x of [39,42,45]){post(x,9,71,'chain',69);set(x,68,9,'shroomlight');set(x,65,10,'note_block')}
 fill(37,65,8,39,66,8,K);for(let x=37;x<40;x++)seat(x,9,'north','quartz',65)
 set(42,64,11,'polished_blackstone_wall');set(42,65,11,'end_rod')
 for(let x of [38,46])for(let z of [12,16]){seat(x-1,z,'west','crimson');seat(x+1,z,'east','crimson');set(x,64,z,'barrel');set(x,65,z,'lantern')}
 note(40,19,'招生中|美国风味 Jazz|第一课免费|先听完再吹')
 // Brick walk-up, bay windows, fire escape and tiled kitchen
 strip(59,7,73,18,'birch_planks');rim(59,7,73,18,64,B,74);strip(59,7,73,18,S,68);strip(59,7,73,18,D,74)
 rim(59,7,73,18,75,B)
 for(let y of [64,69]){
 for(let x of [60,63,68,71]){fill(x,y+1,18,x+1,y+3,18,F);fill(x,y+1,7,x+1,y+3,7,F);strip(x,19,x+1,19,'brick_slab',y)}
 for(let z of [9,14])for(let x of [59,73])fill(x,y+1,z,x,y+3,z+1,F)
 }
 fill(66,64,18,66,65,18,A);set(66,66,18,'chiseled_stone_bricks');strip(65,19,67,19,'brick_slab',67)
 note(67,19,'潮汐街 • 325|合租公寓|门禁故障|请使用钥匙')
 for(let x of [60,69])for(let z of [9,14]){strip(x,z,x+2,z+2,'red_carpet',69);set(x,73,z,L);set(x+2,69,z,'bookshelf')}
 // Noodles, fridge, kettle, desk, jazz scores, bed, suitcase, photo
 strip(60,8,62,10,'polished_diorite');strip(60,8,62,8,'quartz_pillar',64)
 set(60,65,8,'smoker[facing=south]');set(61,65,8,'flower_pot');set(62,65,8,'light_weighted_pressure_plate');note(62,8,'泡面|江西拌粉味|海关留样|勿食',66)
 set(60,64,9,'cauldron');set(60,64,11,'bookshelf');set(61,64,11,'barrel[facing=south]')
 strip(64,9,68,9,T,64);set(66,65,9,K);set(66,66,9,'black_carpet');set(65,65,9,'stone_pressure_plate');pot(68,9,65,'cactus')
 seat(66,11,'south','dark_oak');post(69,8,66,'bookshelf');set(68,64,8,'lectern[facing=south]');note(64,9,'自学爵士|从入门到|互删好友|第七版',65)
 set(60,64,12,'smooth_quartz_slab');set(60,64,13,'warped_slab')
 set(71,64,11,M);set(71,65,11,'observer[facing=south]');set(72,65,11,'ochre_froglight')
 strip(64,13,68,16,'cyan_carpet',64);for(let x=63;x<=65;x++)seat(x,17,'south','birch')
 set(69,64,16,'blue_concrete');set(70,64,16,'light_gray_concrete');post(72,16,65,'oak_leaves[persistent=true]');set(72,64,16,'composter')
 strip(60,15,62,15,I,64);post(60,15,65,I);note(60,16,'相纸收据|双人快照|拍摄者未知|补印两张',64,10);pot(60,15,65,'red_tulip')
 for(let [x,z] of [[66,13],[62,10],[70,16]])set(x,68,z,L)
 // The US flavor laboratory, North entrance
 strip(33,34,52,47,Q);rim(33,34,52,47,64,'white_stained_glass',69);strip(33,34,52,47,Q,70);strip(32,33,53,34,C,69)
 for(let x of [33,37,40,46,49,52])post(x,34,69,Q)
 fill(42,64,34,44,67,34,A);strip(42,33,44,45,'cyan_concrete')
 panel(43,69,33,'美国风味人研究所|招本地人|无需本地经验|入职即送故乡',C,8)
 for(let x of [36,39,47,50])for(let z of [37,43]){post(x,z,69,'cyan_stained_glass');set(x,64,z,I);set(x,68,z,L);set(x,69,z,I);set(x,65,z,'lime_stained_glass')}
 strip(41,40,45,40,C,64);set(43,64,40,L);set(41,65,40,'brewing_stand');set(45,65,40,'lectern')
 for(let x of [35,40,45,50]){set(x,70,41,L);post(x,46,66,'bookshelf')}
 for(let x of [36,49]){rim(x,39,x+2,41,71,I,72);set(x+1,72,40,'iron_trapdoor')}
 // Campus: clock, colonnade and examination hall
 strip(77,0,90,17,'polished_granite');rim(77,0,90,17,64,'granite',72);strip(77,0,90,17,'dark_prismarine',73)
 for(let x of [78,81,87,89]){post(x,18,70,'quartz_pillar');set(x,64,18,Q);set(x,70,18,Q);post(x,17,69,F,65)}
 fill(83,64,17,86,68,17,A);strip(77,18,90,19,Q,71)
 for(let i=0;i<=5;i++)strip(78+i,18,89-i,19,'dark_prismarine',72+i)
 fill(82,73,9,87,82,16,B);strip(81,8,88,17,'dark_prismarine',83);strip(82,9,87,16,'dark_prismarine',84);strip(83,10,86,15,'dark_prismarine',85)
 fill(83,77,16,86,80,16,'ochre_froglight');fill(84,78,16,84,80,16,K);set(85,78,16,K)
 panel(84,71,19,'天津职业学院|西岸校区|第 327 考场|迟到七年内有效',B)
 for(let z of [4,8,12,15]){for(let x of [79,80,88]){set(x,64,z,'lectern[facing=south]');seat(x,z+1,'south','dark_oak');set(x,71,z,L)}post(78,z,68,'bookshelf');post(89,z,68,'bookshelf')}
 fill(81,65,1,87,68,1,'green_terracotta');strip(82,9,86,9,T,64);set(85,65,9,'lectern[facing=south]');pot(82,9)
 for(let x of [81,85])for(let z of [6,13]){post(x,z,72,'chain',70);set(x,69,z,'lantern[hanging=true]')}
 for(let x of [25,31,39,45,55,61,70,81,88])tree(x,-8,5,'cherry')
 for(let x of [-4,3,8,18,24,29,80,87])tree(x,39,6)
 require('./streets.cjs')(set,fill,sign)
}
// Read by the blackout sequence as well. Keep both poles out of the Route 66 shot.
module.exports.roadLamps=Object.freeze([24,34,46,60,76,88])


