/**
 * American Flavor · Java 1.20.1 (DataVersion 3465)
 * Offline, dependency-free Anvil writer. Accepts a trusted synchronous build
 * callback. Only point this at an empty staging directory, never a live save.
 */
"use strict";
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib');
const V=3465, AIR='air', minX=-64,maxX=127,minZ=-48,maxZ=63;
const typed=(kind,value)=>({kind,value}), byte=n=>typed(1,n), long=n=>typed(4,n), float=n=>typed(5,n);
const list=(kind,items=[])=>typed(9,{kind,items});
const typeOf=t=>typeof t==='string'?8:typeof t==='number'?3:typeof t.kind==='number'?t.kind:10;
// Java DataInputStream uses modified UTF-8 for NBT strings including surrogate pairs.
function nbt(obj){
 const parts=[];
 function put(n,method,value){const b=Buffer.allocUnsafe(n);b[method](value,0);parts.push(b)}
 const u8=n=>put(1,'writeUInt8',n&255),i32=n=>put(4,'writeInt32BE',n);
 function utf(s){
  let raw=[];
  for(let j=0;j<s.length;j++){
   const i=s.charCodeAt(j);
   if(i>0&&i<128) raw.push(i);
   else if(i<2048) raw.push(192|(i>>6),128|(i&63));
   else raw.push(224|(i>>12),128|((i>>6)&63),128|(i&63));
  }
  put(2,'writeUInt16BE',raw.length);parts.push(Buffer.from(raw));
 }
 function data(t){
  const k=typeOf(t),v=typeof t==='object'&&typeof t.kind==='number'?t.value:t;
  switch(k){
   case 1:u8(v);break;
   case 3:i32(v);break;
   case 4:put(8,'writeBigInt64BE',BigInt.asIntN(64,BigInt(v)));break;
   case 5:put(4,'writeFloatBE',v);break;
   case 7:i32(v.length);parts.push(v);break;
   case 8:utf(v);break;
   case 9:u8(v.kind);i32(v.items.length);
    for(const x of v.items){if(typeOf(x)!==v.kind)throw Error("mixed NBT list");data(x)}
    break;
   case 10:for(const [name,x] of Object.entries(v)){u8(typeOf(x));utf(name);data(x)}u8(0);break;
   case 12:i32(v.length/8);parts.push(v);break;
   default:throw Error("unknown NBT type "+k);
  }
 }
 u8(10);utf('');data(obj);return Buffer.concat(parts)
}
const namespaced=id=>id.includes(':')?id:'minecraft:'+id;
function state(raw) {
 const match=/^([a-z0-9_:]+)(?:\[([a-z0-9_=,.-]+)\])?$/.exec(raw);
 if(!match)throw Error('Expected block or block[property=value], got '+raw);
 const result={Name:namespaced(match[1])};
 if(match[2]){
  result.Properties={};
  for(const pair of match[2].split(',')){
   const [k,v,extra]=pair.split('=');
   if(!k||!v||extra!==undefined)throw Error('Malformed block property '+pair);
   result.Properties[k]=v
  }
 }
 return result;
}
function pack(values,bits) {
 const perWord=Math.floor(64/bits),out=Buffer.alloc(8*Math.ceil(values.length/perWord));
 for(let i=0;i<values.length;i+=perWord){
  let v=0n;
  for(let j=Math.min(perWord,values.length-i)-1;j>=0;j--)v=(v<<BigInt(bits))|BigInt(values[i+j]);
  out.writeBigUInt64BE(v,i/perWord*8);
 }
 return typed(12,out);
}
function serializeLevel(){
 const dim=(id,biomes)=>({type:'minecraft:'+id,generator:{type:'minecraft:noise',settings:'minecraft:'+id.substring(4),biome_source:biomes}});
 const dimensions={
 'minecraft:overworld':{type:'minecraft:overworld',generator:{type:'minecraft:flat',settings:{
  biome:'minecraft:plains',lakes:byte(0),features:byte(0),layers:list(10,[{block:'minecraft:air',height:1}]),structure_overrides:list(8)
 }}},
 'minecraft:the_nether':dim('the_nether',{type:'minecraft:multi_noise',preset:'minecraft:nether'}),
 'minecraft:the_end':dim('the_end',{type:'minecraft:the_end'})
 };
 const GameRules={doMobSpawning:'false',doTraderSpawning:'false',doPatrolSpawning:'false',doDaylightCycle:'false',doWeatherCycle:'false',doFireTick:'false',mobGriefing:'false',keepInventory:'true',doTileDrops:'false',doMobLoot:'false',doEntityDrops:'false',spawnRadius:'0',commandBlockOutput:'false',sendCommandFeedback:'false',doImmediateRespawn:'true',disableRaids:'true'};
 return zlib.gzipSync(nbt({Data:{
 DataVersion:V,version:19133,Version:{Id:V,Name:'1.20.1',Series:'main',Snapshot:byte(0)},
 LevelName:process.env.AF_LEVEL_NAME||'美国风味 · 回声放映室 5.6',GameType:2,hardcore:byte(0),allowCommands:byte(0),Difficulty:byte(2),DifficultyLocked:byte(0),initialized:byte(1),
 SpawnX:0,SpawnY:64,SpawnZ:0,SpawnAngle:float(0),Time:long(9450),DayTime:long(9450),LastPlayed:long(Date.now()),raining:byte(0),thundering:byte(0),
 GameRules,DragonFight:{DragonKilled:byte(0),PreviouslyKilled:byte(0),NeedsStateScanning:byte(1)},DataPacks:{Enabled:list(8,['vanilla','file/af']),Disabled:list(8)},enabled_features:list(8,['minecraft:vanilla']),
 WorldGenSettings:{bonus_chest:byte(0),generate_features:byte(0),seed:long(3270007),dimensions}
 }}));
}
function save(dir,build){
 if(fs.existsSync(path.join(dir,'session.lock')))throw Error('Refusing to replace a played or active world.');
 const chunks=new Map(),signs=new Map(),tiles=new Map(),names=[AIR],ids=new Map([[AIR,0]]);
 const blockEntity=id=>id.match(/^(?:[a-z_]+_)?(bed|shulker_box|barrel|lectern|smoker|brewing_stand|chest|furnace|beacon|campfire)(?:\[|$)/)?.[1];
 const key=(cx,cz)=>cx+','+cz;
 function chunk(cx,cz) {
  const k=key(cx,cz);
  if(!chunks.has(k))chunks.set(k,{cx,cz,sections:new Map(),entities:[]});
  return chunks.get(k)
 }
 const at=(x,y,z)=>(y&15)*256+(z&15)*16+(x&15);
 function get(x,y,z){
  const data=chunks.get(key(x>>4,z>>4))?.sections.get(y>>4);
  return data?names[data[at(x,y,z)]]:AIR;
 }
 function set(x,y,z,raw){
  if(!Number.isInteger(x)||!Number.isInteger(y)||!Number.isInteger(z)||y< -64||y>319||x<minX||x>maxX||z<minZ||z>maxZ)throw Error('Outside American Flavor world '+[x,y,z,raw]);
  raw=raw.replace(/^minecraft:/,'');
  const c=chunk(x>>4,z>>4),sy=y>>4;
  if(!c.sections.has(sy))c.sections.set(sy,new Uint16Array(4096));
  const data=c.sections.get(sy),i=at(x,y,z);
  if(names[data[i]].includes('_sign'))signs.delete([x,y,z].join(','));
  if(blockEntity(names[data[i]]))tiles.delete([x,y,z].join(','));
  const tile=blockEntity(raw);
  if(tile)tiles.set([x,y,z].join(','),{x,y,z,id:'minecraft:'+tile,keepPacked:byte(0)});
  if(!ids.has(raw)){state(raw);ids.set(raw,names.length);names.push(raw)}
  data[i]=ids.get(raw)
 }
 function fill(x,y,z,X,Y,Z,raw){
  for(let i=Math.min(x,X);i<=Math.max(x,X);i++)
   for(let j=Math.min(y,Y);j<=Math.max(y,Y);j++)
    for(let k=Math.min(z,Z);k<=Math.max(z,Z);k++)set(i,j,k,raw)
 }
 function sign(x,y,z,rotation,lines){
  if(lines.length>4)throw Error('Sign overflow '+lines);
  set(x,y,z,'dark_oak_sign[rotation='+((rotation%16+16)%16)+',waterlogged=false]');
  const text={color:'white',has_glowing_text:byte(1),messages:list(8,Array.from({length:4},(_,i)=>JSON.stringify({text:String(lines[i]??'')})))};
  signs.set([x,y,z].join(','),{id:'minecraft:sign',x,y,z,is_waxed:byte(1),front_text:text,back_text:text,keepPacked:byte(0)});
 }
 fill(minX,53,minZ,maxX,53,maxZ,'bedrock');
 fill(minX,54,minZ,maxX,54,maxZ,'sand');
 fill(minX,55,minZ,maxX,62,maxZ,'water[level=0]');
 build(set,fill,sign);
 for(const entity of [...signs.values(),...tiles.values()])chunk(entity.x>>4,entity.z>>4).entities.push(entity);
 const regions=new Map();
 function serialSection(c,Y){
  const sect={Y:byte(Y),biomes:{palette:list(8,['minecraft:plains'])}};
  const raw=c.sections.get(Y);
  if(!raw){sect.block_states={palette:list(10,[state(AIR)])};return sect}
  const map=new Map(),pal=[];
  const values=raw.map(id=>{
   if(!map.has(id)){map.set(id,pal.length);pal.push(state(names[id]))}
   return map.get(id)
  });
  sect.block_states={palette:list(10,pal)};
  if(pal.length>1)sect.block_states.data=pack(values,Math.max(4,Math.ceil(Math.log2(pal.length))));
  return sect;
 }
 for(const c of chunks.values()){
  const {cx,cz}=c,k='r.'+(cx>>5)+'.'+(cz>>5)+'.mca';
  if(!regions.has(k))regions.set(k,{header:Buffer.alloc(8192),records:[],next:2});
  const reg=regions.get(k),index=4*((cx&31)+32*(cz&31));
  // Full chunks with no cached light or heightmaps. Vanilla recalculates both on load.
  const tag={DataVersion:V,xPos:cx,yPos:-4,zPos:cz,Status:'minecraft:full',LastUpdate:long(0),InhabitedTime:long(0),isLightOn:byte(0),
   sections:list(10,Array.from({length:24},(_,i)=>serialSection(c,i-4))),
   structures:{starts:{},References:{}},block_entities:list(10,c.entities),block_ticks:list(10),fluid_ticks:list(10),PostProcessing:list(9,Array.from({length:24},()=>list(2)))};
  const def=zlib.deflateSync(nbt(tag)),count=Math.ceil((def.length+5)/4096);
  if(count>255)throw Error('Oversize chunk '+key(cx,cz));
  const record=Buffer.alloc(count*4096);
  record.writeUInt32BE(def.length+1,0);record[4]=2;def.copy(record,5);
  reg.header.writeUInt32BE(reg.next*256+count,index);
  reg.header.writeUInt32BE(Math.floor(Date.now()/1000),index+4096);
  reg.records.push(record);reg.next+=count;
 }
 fs.mkdirSync(path.join(dir,'region'),{recursive:true});
 fs.mkdirSync(path.join(dir,'datapacks','af'),{recursive:true});
 fs.writeFileSync(path.join(dir,'level.dat'),serializeLevel());
 for(const [filename,region] of regions)fs.writeFileSync(path.join(dir,'region',filename),Buffer.concat([region.header,...region.records]));
 writeGuide(dir,get);
 render(path.join(path.dirname(dir),'WorldMap.png'),get,chunks);
 return {get,signs,blocks:names,chunks:chunks.size}
}
module.exports=save;

// A locked one-pixel-per-block vanilla map. Banner names are client-rendered
// Unicode labels. The map centre is intentionally offset from the runway.
function writeGuide(dir,get){
 const xCenter=57,zCenter=6,colors=Buffer.alloc(16384,48);
 function dot(x,z,c){
  const u=x-xCenter+64,v=z-zCenter+64;
  if(u>=0&&u<128&&v>=0&&v<128)colors[u+128*v]=c
 }
 function rect(x,z,X,Z,c){
  for(let i=x;i<=X;i++)for(let j=z;j<=Z;j++)dot(i,j,c)
 }
 for(let x=-7;x<121;x++)for(let z=-58;z<70;z++){
  const s=get(x,63,z);
  if(s==='air')dot(x,z,(z%9===0&&(x+z*2)%13===0)?49:48);
  else if(s==='grass_block')dot(x,z,5);
  else dot(x,z,35);
 }
 rect(-29,-39,86,-31,86);rect(-29,-36,86,-35,58);
 rect(-13,23,120,30,85);rect(-13,24,120,29,87);
 for(const [x,z,X,Z,col] of [[-3,-21,3,5,34],[-11,7,21,20,126],[25,9,33,18,81],[35,5,49,18,98],[59,7,73,18,114],[77,0,90,17,93],[33,34,52,47,34],[59,35,70,44,53],[94,-10,105,18,61],[108,-9,117,18,98],[94,34,105,46,62],[109,34,117,46,81]]){
  rect(x,z,X,Z,119);rect(x+1,z+1,X-1,Z-1,col);
 }
 rect(0,1,0,18,74);rect(0,18,20,18,74);rect(20,18,20,26,74);
 rect(20,26,113,26,74);rect(66,10,66,26,74);
 for(const x of [42,85,100,113])rect(x,13,x,25,29);
 for(const [x,z] of [[0,0],[0,14],[8,18],[16,18],[20,26],[66,26],[66,18],[66,10],[42,12],[85,10],[43,38],[65,41]])dot(x,z,34);
 rect(-4,-50,-4,-41,34);
 for(let i=0;i<4;i++){dot(-4+i,-50+i,34);dot(-4-i,-50+i,34)}
 const labels=[[100,0,'档案馆','orange'],[113,14,'合奏厅','purple'],[99,41,'货场','yellow'],[114,34,'地铁','green'],[21,35,'曹记','red'],[0,-6,'机舱','cyan'],[0,10,'海关','cyan'],[20,23,'机场站','yellow'],[42,9,'爵士吧','purple'],[66,7,'公寓','red'],[66,23,'公寓站','yellow'],[85,7,'天津职业学院','green'],[43,37,'研究所','cyan'],[65,40,'码头','orange']];
 const banners=list(10,labels.map(([X,Z,text,Color])=>({Pos:{X,Y:64,Z},Color,Name:JSON.stringify({text})})));
 const data={dimension:'minecraft:overworld',xCenter,zCenter,scale:byte(0),locked:byte(1),trackingPosition:byte(1),unlimitedTracking:byte(1),colors:typed(7,colors),banners,frames:list(10)};
 fs.mkdirSync(path.join(dir,'data'),{recursive:true});
 for(const [name,value] of [['map_327',data],['idcounts',{map:327}]])fs.writeFileSync(path.join(dir,'data',name+'.dat'),zlib.gzipSync(nbt({DataVersion:V,data:value})));
}
function render(filename,get,chunks){
 const scale=9,w=(maxX-minX+1)*scale,h=112*scale,row=w*3+1,raw=Buffer.alloc(row*h);
 const color={white:0xeff3e8,light_blue:0x6dc8d5,light_gray:0xadbdb8,gray:0x536273,black:0x283447,brown:0x825645,red:0xcc4e3c,orange:0xed7c42,yellow:0xf6cc59,green:0x719041,lime:0x96bb53,cyan:0x37898d,blue:0x405999,magenta:0xb55488,pink:0xffb0ae,purple:0x814584};
 function shade(s){
  for(const [id,base] of Object.entries(color))if(s.startsWith(id+'_'))return base;
  if(/lantern|glowstone|light|gold/.test(s))return 0xffe197;
  if(/ice|glass|diamond/.test(s))return 0x89ced9;
  if(/grass|moss/.test(s))return 0x94b66c;
  if(/cherry/.test(s))return 0xf5adc1;
  if(/leaves|bamboo|cactus/.test(s))return 0x3e8d67;
  if(/deepslate|blackstone|coal|obsidian/.test(s))return 0x31394e;
  if(/andesite|gravel|cobble|stone_brick/.test(s))return 0x89949d;
  if(/brick|mangrove|terracotta/.test(s))return 0xb66851;
  if(/quartz|snow|bone/.test(s))return 0xeeeadd;
  if(/copper|acacia/.test(s))return 0xd28551;
  if(/prismarine|warped/.test(s))return 0x469990;
  if(/spruce|dark_oak/.test(s))return 0x805747;
  if(/birch|sand/.test(s))return 0xdcca97;
  if(/oak|wood|barrel|jungle/.test(s))return 0xb58756;
  return 0xbac5c8
 }
 const top=new Map;
 for(let z=minZ;z<=maxZ;z++)for(let x=minX;x<=maxX;x++){
  let y=16*(1+Math.max(...chunks.get((x>>4)+','+(z>>4)).sections.keys()))-1;
  while(y>52&&get(x,y,z)==='air')y--;
  top.set(x+z*256,y)
 }
 const at=(x,z)=>top.get(x+z*256)||62;
 for(let z=minZ;z<=maxZ;z++)for(let x=minX;x<=maxX;x++){
  const y=at(x,z),s=get(x,y,z).split('[')[0],sea=s==='water',base=sea?0x1c6683:shade(s);
  let shadow=0;
  for(let i=1;i<10;i++)if(at(x-i,z-i)>y+i)shadow=32-i*2;
  const noise=((x*x*133+z*23+x*z*877)&15)-7;
  let value=sea?(Math.sin(z*0.09+x*0.025)*6+noise/4+(at(x-1,z)>62||at(x,z-1)>62?17:0)) : noise;
  for(let i=0;i<scale;i++)for(let j=0;j<scale;j++){
   const k=1+((z-minZ)*scale+j)*row+((x-minX)*scale+i)*3;
   let d=value-shadow;
   if(sea){if(j===4&&i<6&&noise===0)d+=13}
   else{
    if(j===0||i===0)d+=9;
    if(i===scale-1||j===scale-1)d-=8;
    if(i===0&&at(x-1,z)<y||j===0&&at(x,z-1)<y)d+=19;
    if(i===scale-1&&at(x+1,z)<y||j===scale-1&&at(x,z+1)<y)d-=22;
   }
   for(let c=0;c<3;c++)raw[k+c]=Math.max(0,Math.min(255,((base>>(16-8*c))&255)+d))
  }
 }
 function pngChunk(tag,data){
  const b=Buffer.alloc(data.length+12);b.writeUInt32BE(data.length);b.write(tag,4);data.copy(b,8);
  let sum=-1;for(const v of b.subarray(4,-4)){sum^=v;for(let i=0;i<8;i++)sum=(sum>>>1)^((sum&1)?0xedb88320:0)}
  b.writeUInt32BE((~sum)>>>0,b.length-4);return b
 }
 const dim=Buffer.alloc(13);dim.writeUInt32BE(w);dim.writeUInt32BE(h,4);dim[8]=8;dim[9]=2;
 fs.writeFileSync(filename,Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),pngChunk('IHDR',dim),pngChunk('IDAT',zlib.deflateSync(raw)),pngChunk('IEND',Buffer.alloc(0))]));
 if(process.platform==='win32')labelMap(filename)
}
// Optional Windows system typography. The voxel renderer and NBT writer have no font dependency.
function labelMap(filename){
 const cmd=String.raw`
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Drawing
$b=[Drawing.Bitmap]::FromFile($env:AF_ATLAS)
$img=New-Object Drawing.Bitmap 1728,1008
$g=[Drawing.Graphics]::FromImage($img)
$g.DrawImageUnscaled($b,0,0)
$b.Dispose()
$g.TextRenderingHint='AntiAliasGridFit'
$g.SmoothingMode='AntiAlias'
function ink($s){new-object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml('#'+$s))}
function font($n,$face='Microsoft YaHei'){new-object Drawing.Font $face,$n,([Drawing.FontStyle]::Bold),([Drawing.GraphicsUnit]::Pixel)}
$navy=ink '10263F'
$ivory=ink 'FFF2D9'
$mint=ink '84E1CD'
$sun=ink 'FFBE50'
$rose=ink 'FF8669'
$f=font 18
$sm=font 16
$number=font 18 'Consolas'
$pen=new-object Drawing.Pen $sun,5
$g.FillRectangle($navy,0,0,1728,57)
$g.DrawString('AMERICAN FLAVOR',(font 29 'Consolas'),$ivory,25,12)
$g.DrawString('旅客指南   /   港区导览图',(font 21),$mint,319,13)
$g.DrawString('15 : 27     +17°C     327 ms',(font 21 'Consolas'),$sun,1070,15)
$g.FillRectangle($navy,0,948,1728,60)
$g.DrawString('机场巴士',$f,$sun,23,964)
$g.DrawString('到达厅      —      沿港公路      —      公寓站      —      东岸',$f,$ivory,121,964)
$g.DrawString('北   ↑',$sm,$mint,1331,967)
$g.DrawLine($pen,760,670,1174,670)
function mark($name,$x,$z,$dx,$dz,$fill){
 $px=[int](580+$x*9)
 $py=[int](436+$z*9)
 $width=[int]$g.MeasureString($name,$f).Width+22
 $left=[int]($px+$dx-$width/2)
 $v=$py+$dz
 $g.DrawLine((new-object Drawing.Pen $navy,6),$px,$py,$px+$dx,$v+18)
 $g.DrawLine((new-object Drawing.Pen $fill,3),$px,$py,$px+$dx,$v+18)
 $g.FillEllipse($navy,$px-10,$py-10,20,20)
 $g.FillEllipse($fill,$px-6,$py-6,12,12)
 $g.FillRectangle($navy,$left-2,$v-2,$width+4,40)
 $g.FillRectangle($fill,$left,$v,$width,36)
 $g.DrawString($name,$f,$navy,$left+11,$v+5)
}
mark '档案馆' 100 5 -14 -100 $mint
mark '合奏厅' 113 14 40 -69 $mint
mark '货场' 99 38 -45 68 $sun
mark '零号线' 113 38 35 57 $sun
mark '机舱' 0 0 -93 -60 $ivory
mark '海关' 0 14 -95 -27 $ivory
mark '行李' 8 18 -81 30 $ivory
mark '售票' 16 18 43 -64 $ivory
mark '到达厅站' 20 26 -67 35 $sun
mark '爵士酒吧' 42 12 -40 -108 $mint
mark '公寓' 66 10 -12 -91 $mint
mark '天津职业学院' 85 10 -29 -122 $mint
mark '公寓站' 66 26 100 -48 $sun
mark '研究所' 43 38 -78 60 $mint
mark '曹记生蚝' 21 41 -78 54 $mint
mark '生蚝码头' 65 41 15 57 $mint
$g.Dispose()
$img.Save($env:AF_ATLAS,[Drawing.Imaging.ImageFormat]::Png)
$img.Dispose()
`;
 const run=require('node:child_process').spawnSync('powershell.exe',['-NoProfile','-NonInteractive','-EncodedCommand',Buffer.from(cmd,'utf16le').toString('base64')],{windowsHide:true,encoding:'utf8',env:{...process.env,AF_ATLAS:path.resolve(filename)}});
 if(run.status!==0)console.warn('Optional labels unavailable',run.stderr||run.error);
}
