module.exports=(s,f,sign)=>{
 f(0,54,10,12,61,33,'black_concrete')
 f(1,55,11,11,60,32,'air')
 f(5,54,11,7,54,32,'polished_blackstone')
 for(let z=12;z<32;z+=2)s(6,54,z,'pearlescent_froglight')
 for(let z of [15,21,27])for(let x of [3,9]){
  s(x,55,z,'dark_oak_planks');s(x,56,z,'white_carpet')
  s(x,55,z-1,'spruce_stairs[facing=north]');s(x,55,z+1,'spruce_stairs[facing=south]')
  s(x,60,z,'chain');s(x,59,z,'soul_lantern[hanging=true]')
 }
 s(6,55,31,'dark_oak_stairs[facing=south]')
 const bar=(x,y,z,X,Y,Z,b)=>f(x,y,z,X,Y,Z,b)
 bar(13,64,34,30,75,48,'air')
 bar(14,63,35,29,63,47,'spruce_planks')
 for(let z of [35,47])bar(14,64,z,29,68,z,'bricks')
 for(let x of [14,29])bar(x,64,35,x,68,47,'dark_oak_planks')
 for(let x of [15,23])bar(x,65,35,x+4,67,35,'orange_stained_glass')
 bar(20,64,35,22,67,35,'air');bar(21,64,36,22,64,37,'spruce_planks');s(20,64,37,'spruce_stairs[facing=east]')
 bar(13,69,34,30,69,48,'deepslate_tiles')
 bar(15,70,36,28,70,46,'dark_prismarine')
 for(let x of [15,19,23,28]){
  s(x,67,34,'lantern[hanging=true]');s(x,68,34,'red_concrete')
  for(let z of [38,44])s(x,68,z,'shroomlight')
 }
 bar(20,68,34,22,68,34,'stripped_mangrove_log')
 sign(21,69+1,34,8,['曹记生蚝','营业到最后一位','客人离开','夜班招工'])
 bar(19,64,41,21,64,42,'stripped_dark_oak_log')
 for(let x of [19,20,21])for(let z of [40,43]){
  s(x,64,z,'spruce_stairs[facing='+(z===40?'north':'south')+']')
  s(x,65,z===40?41:42,'white_carpet')
 }
 bar(25,64,39,25,64,45,'polished_andesite')
 for(let z=37;z<=45;z++)s(28,64,z,['barrel','smoker','cauldron'][z%3])
 for(let z of [38,41,45]){s(15,64,z,'bookshelf');s(15,65,z,'flower_pot')}
 for(let x of [17,23,26])s(x,68,42,'lantern[hanging=true]')
 sign(25,65,40,4,['今晚限定','一人一只','迟到者','自备柠檬'])
 // Counter sightline is from the north-east. Keep the table and camera dolly clear.
 for(const x of [15,16,17,18,19,23,24,25,26,27,28]){
  s(x,68,34,x%2?'red_wool':'orange_wool')
  s(x,68,33,x%2?'red_wool':'orange_wool')
 }
 for(const x of [15,17,25,28]){
  s(x,64,36,'stripped_mangrove_log')
  s(x,65,36,x%2?'potted_red_tulip':'lantern')
 }
 for(const x of [15,18,22,26,28]){
  bar(x,64,47,x,68,47,'stripped_spruce_log')
  s(x,67,46,'lantern[hanging=true]')
 }
 bar(15,68,46,28,68,46,'dark_oak_planks')
 bar(19,65,47,21,67,47,'orange_stained_glass')
 bar(23,65,47,25,67,47,'orange_stained_glass')
 bar(15,64,42,15,66,43,'iron_block')
 s(15,65,43,'light_blue_stained_glass')
 sign(15,67,43,12,['请勿代领','七月底一定见','只为一个人','留到下一年'])
 bar(28,66,37,28,66,45,'spruce_slab[type=top]')
 for(const z of [38,40,42,44])s(28,67,z,z===42?'brewing_stand':'flower_pot')
 s(25,65,44,'sea_pickle[pickles=3,waterlogged=false]')
 s(25,65,39,'lantern')
 s(26,64,46,'barrel[facing=up]')
 bar(27,65,46,28,67,46,'bookshelf')
 bar(15,71,40,28,71,43,'dark_prismarine_slab')
 bar(27,69,44,27,73,44,'bricks')
 s(27,74,44,'brick_slab')
}
