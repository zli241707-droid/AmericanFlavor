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
}
