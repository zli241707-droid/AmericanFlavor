'use strict';
// 16x16 hand-pixelled item sheets. Index 327 selects the story prop.
const fs=require('node:fs'),path=require('node:path'),z=require('node:zlib');
const palette={
 '#':'142036',a:'2c4561',b:'536f8e',c:'91b4bf',d:'dce8de',w:'fff7dc',
 t:'257489',m:'40b8b0',h:'8af6d0',r:'ba3c48',s:'ff7057',p:'ffa896',
 o:'bc6027',y:'ffa62b',l:'ffdc5a',e:'c59874',f:'895141',v:'7268aa',k:'b899e0'
};
const sprites={
 carrot_on_a_stick:`
....#########...
...#dcbbbbbbb#..
...#caa###aaa#..
...#b#tmhhmt##..
...#b#mhhmtt##..
...#b#tttttt##..
...#b#wwwwtt##..
...#b#wwwttt##..
...#b#twtttt##..
...#b#tttttt##..
...#b#ms#lhm##..
...#b#tr#omt##..
...#b#######a#..
...#caaaadaaa#..
....#bbbbbbb#...
....#########...
`,
 tripwire_hook:`
..........####..
.........#wlly#.
........#wl##yy#
........#ly#.yo#
........#ly##yo#
.......#wllyyyo#
......#wllyooo#.
.....#wlly####..
....#wlly#s#....
...#wlly#.##....
..#wlly#........
.#wllyyo#.......
.#lly#oo#.......
..#oyo##........
...#oo#.........
....##..........
`,
 painting:`
................
.##############.
#dccccccccccccb#
#b############a#
#b#tmhhhhhhmt#a#
#b#thwwhhhmmt#a#
#b#tmhhhmmttt#a#
#b#tmmmt##tmt#a#
#b#ttt###t####a#
#b############a#
#baaaaaaaaaaaha#
.##############.
......#bb#......
....##cbbba#....
...#dccccccb#...
....########....
`,
 lantern:`
..........##....
.........#ww#...
........#wlww#..
.......#wllyww#.
......#wyllylw#.
......#abyyly#..
......#cabbya#..
.....#bccaba#...
....#bcc#ba#....
...#bcsra##.....
..#bcraa#.......
.#bcbaa#........
.#cbba#.........
..#ba#..........
...##...........
................
`,
 item_frame:`
................
.##############.
.#wwwwwwwwwwwd#.
.#wttmmmhhhhtd#.
.#wmmhhhwwhhtd#.
.#wmaaatmmaatd#.
.#w####tm###ad#.
.#w#pp#tm#ppad#.
.#wp#ppmtp#ptd#.
.#wteetmmeemtd#.
.#wsssrttyyood#.
.#wrsrrttyyood#.
.#wwwwwwwwwwwd#.
.#wwwwwwwsrswd#.
.#dddddddddddd#.
.##############.
`,
 repeater:`
..############..
.#dddddddddddc#.
.#cbbaaaaaaaab#.
.#ca########ab#.
.#ca#lllyyy#ab#.
.#ca#ll##yy#ab#.
.#ca#l##yyy#ab#.
.#ca#l###yy#ab#.
.#ca#ly#yyy#ab#.
.#ca########ab#.
.#caaaaaaaaaab#.
.#ca#h##s##hab#.
.#ca#m##r##mab#.
.#caaaaaaaaaab#.
.#cbbbbbbbbbbb#.
..############..
`,
 nautilus_shell:`
................
......####......
....##cddc##....
...#cdwwwwcd#...
..#cdwppppwd#...
.#cdwpseeepwc#..
.#dwpewwppspw#..
.#dwpewlpsepw#..
.#cwppeeespwd#..
.#bcdwppppwdc#..
..#bbcdwwwdcab#.
...#aacdddbacc#.
....##abbabcdb#.
......####abc#..
..........###...
................
`,
 paper:`
...##########...
..#wwwwwwwwwd#..
..#wrwwwwwwrd#..
..#wrrrrrrrrd#..
..#wwwwwwwwwd#..
..#weeeeeewwd#..
..#weeeeewwwd#..
..#weeeeeeeed#..
..#wwwwwwwwwd#..
..#weewwrrrwd#..
..#wwwwrslsrd#..
..#wwwwrslsrd#..
..#wwwwwrrrwd#..
..#dcddroyrdd#..
..#ccmcrdcrcc#..
...##########...
`,
 name_tag:`
................
................
................
.##############.
#lllyyyyyyyyyyo#
#y############o#
#y#aaa#lllaaaao#
#y#avv#ya#ccaao#
#y#aa#lyaa#aaao#
#y#allyaaa#aaao#
#y#aa#aaaa#aaao#
#o############o#
#oooooooooooooo#
.##############.
................
................
`
};
function crc32(buf){
 let n=-1;for(const b of buf){n^=b;for(let i=0;i<8;i++)n=(n>>>1)^((n&1)?0xedb88320:0)}
 return (~n)>>>0
}
function png(w,h,pix){
 function chunk(type,data){
  const buf=Buffer.alloc(12+data.length);buf.writeUInt32BE(data.length);buf.write(type,4);data.copy(buf,8);buf.writeUInt32BE(crc32(buf.subarray(4,-4)),buf.length-4);return buf
 }
 const hdr=Buffer.alloc(13);hdr.writeUInt32BE(w);hdr.writeUInt32BE(h,4);hdr[8]=8;hdr[9]=6;
 const raw=Buffer.alloc((4*w+1)*h);
 for(let y=0;y<h;y++)for(let x=0;x<w;x++){
  const p=pix(x,y);
  if(p)raw.writeUInt32BE(Number('0x'+p+'ff'),1+y*(4*w+1)+x*4);
 }
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',hdr),chunk('IDAT',z.deflateSync(raw)),chunk('IEND',Buffer.alloc(0))]);
}
function zip(entries){
 const files=[],dir=[];
 let offset=0;
 for(const [key,val] of Object.entries(entries)){
  const name=Buffer.from(key),data=Buffer.isBuffer(val)?val:Buffer.from(JSON.stringify(val));
  const local=Buffer.alloc(30),cen=Buffer.alloc(46);
  local.writeUInt32LE(0x04034b50);local.writeUInt16LE(20,4);local.writeUInt16LE(0x800,6);local.writeUInt16LE(33,12);
  local.writeUInt32LE(crc32(data),14);local.writeUInt32LE(data.length,18);local.writeUInt32LE(data.length,22);local.writeUInt16LE(name.length,26);
  cen.writeUInt32LE(0x02014b50);cen.writeUInt16LE(20,4);local.copy(cen,6,4,30);cen.writeUInt32LE(offset,42);
  files.push(local,name,data);dir.push(cen,name);offset+=30+name.length+data.length;
 }
 const table=Buffer.concat(dir),end=Buffer.alloc(22);
 end.writeUInt32LE(0x06054b50);end.writeUInt16LE(dir.length/2,8);end.writeUInt16LE(dir.length/2,10);end.writeUInt32LE(table.length,12);end.writeUInt32LE(offset,16);
 return Buffer.concat([...files,table,end])
}
function art(dir){
 const entries={'pack.mcmeta':{pack:{pack_format:15,description:'美国风味 • 越洋行李 / 327'}}};
 const catalog={}
 for(const cue of Object.keys(require('./audio/audio.json'))){
  const audio=fs.readFileSync(path.join(__dirname,'audio',cue+'.ogg'))
  const spec=require('./audio/audio.json')[cue]
  if(audio.toString('ascii',0,4)!=='OggS'||require('crypto').createHash('sha256').update(audio).digest('hex')!==spec.sha256)throw Error('Invalid Vorbis file '+cue)
  entries['assets/af/sounds/'+cue+'.ogg']=audio
  catalog[cue]={subtitle:'af.caption.'+cue,sounds:[{name:'af:'+cue,stream:true,attenuation_distance:512}]}
 }
 entries['assets/af/sounds.json']=catalog
 for(const lang of ['zh_cn','en_us'])entries['assets/af/lang/'+lang+'.json']={'af.caption.theme':'主题曲 · 爱在痛苦后作数','af.caption.arrival':'潮汐港 · 片头间奏','af.caption.love_me':'sctemtwave · love me','af.caption.boss':'跨洋延迟 · love me'}
 for(const lang of ['zh_cn','en_us'])entries['assets/af/lang/'+lang+'.json']['af.caption.corona']='爵士学院 · Corona'
 for(const lang of ['zh_cn','en_us'])for(const [k,v] of Object.entries(require('./audio/audio.json')))if(v.title)entries['assets/af/lang/'+lang+'.json']['af.caption.'+k]=v.title
 const icons=[];
 for(const [name,raw] of Object.entries(sprites)){
  const rows=raw.trim().split('\n').map(x=>x.trim());
  if(rows.length!==16||rows.some(s=>s.length!==16||[...s].some(c=>c!=='.'&&!palette[c])))throw Error('Sprite size/color '+name+' '+rows.filter(s=>s.length!==16));
  icons.push(rows);
  entries['assets/minecraft/models/item/'+name+'.json']={parent:name==='carrot_on_a_stick'?'minecraft:item/handheld_rod':'minecraft:item/generated',textures:{layer0:'minecraft:item/'+name},overrides:[{predicate:{custom_model_data:327},model:'af:item/'+name},{predicate:{custom_model_data:328},model:'af:item/base_'+name}]};
  entries['assets/af/models/item/base_'+name+'.json']={parent:name==='carrot_on_a_stick'?'minecraft:item/handheld_rod':'minecraft:item/generated',textures:{layer0:'minecraft:item/'+name}};
  entries['assets/af/models/item/'+name+'.json']={parent:'minecraft:item/generated',textures:{layer0:'af:item/'+name}};
  entries['assets/af/textures/item/'+name+'.png']=png(16,16,(x,y)=>palette[rows[y][x]]);
 }
 // The custom model on the fridge uses the same front UV (1/4,1/2 to 1/2,1)
 // as the two actors. Both sides face the viewer regardless of display context.
 const roles=['jiale','okie']
 const folder=fs.existsSync(path.join(__dirname,'cast'))?path.join(__dirname,'cast'):path.join(__dirname,'..','Assets','Cast')
 for(const role of roles)
  entries['assets/af/textures/item/photo_'+role+'.png']=fs.readFileSync(path.join(folder,role+'.png'))
 const sides=(texture,uv)=>({north:{texture,uv},south:{texture,uv}})
 const model={ambientocclusion:false,gui_light:'front',
   textures:{base:'af:item/item_frame',particle:'af:item/item_frame',jiale:'af:item/photo_jiale',okie:'af:item/photo_okie'},
   elements:[{from:[0,0,7.75],to:[16,16,8.25],shade:false,faces:sides('#base',[0,0,16,16])}]}
 for(const [i,role] of roles.entries()){
  const x=i?8.33:3.08
  const front={texture:'#'+role,uv:[4,8,8,16]}
  model.elements.push({from:[x,6.48,7.67],to:[x+4.57,11.05,8.33],shade:false,faces:{south:front}},
   {from:[16-x-4.57,6.48,7.67],to:[16-x,11.05,8.33],shade:false,faces:{north:front}})
 }
 entries['assets/af/models/item/item_frame.json']=model
 entries['pack.png']=png(128,128,(x,y)=>palette[icons[0][y>>3][x>>3]]||'167584');
 fs.mkdirSync(dir,{recursive:true});fs.writeFileSync(path.join(dir,'resources.zip'),zip(entries));
 return {entries,preview:()=>png(480,480,(x,y)=>palette[icons[3*Math.floor(y/160)+Math.floor(x/160)][Math.floor(y%160/10)][Math.floor(x%160/10)]]||'687f96')};
}
module.exports=art;
module.exports.zip=zip;

