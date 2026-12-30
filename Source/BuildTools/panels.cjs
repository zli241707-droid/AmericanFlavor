// Compile story output into individual UI packets. Only numeric af_pick actions can be emitted.
module.exports=({F,fn,cmd,iff,set,inc,J})=>{
 const storage='storage af:feed '
 const slots=Array.from({length:8},(_,i)=>i+1)
 const own=(i,c)=>'execute if score @s af_box matches '+i+' run '+c
 const write=(path,json)=>'data modify '+storage+path+' set value '+J(json)
 F.load.unshift('scoreboard objectives add af_box dummy')
 F.init.push(set('#cut56',0),set('#serial56',0),inc('#story56'),slots.map(i=>write('box'+i,[])))
 fn('panel/link','scoreboard players set @s af_box 0',slots.map(i=>'execute if score @s af_box matches 0 unless entity @a[scores={af_box='+i+'}] run scoreboard players set @s af_box '+i),slots.map(i=>own(i,write('box'+i,[]))))
 F.join.unshift(cmd('panel/link'))
 F.live.unshift('scoreboard players set @a[scores={af_leave=1..}] af_box 0','execute as @a unless score @s af_box matches 1..8 run function af:panel/link')
 F['pocket/private'].unshift(write('ui.panels',[]),...slots.map(i=>own(i,'data modify '+storage+'ui.panels set from '+storage+'box'+i)))
 F['pocket/update'].unshift('execute store result storage af:feed ui.story56 int 1 run scoreboard players get #story56 af','execute store result storage af:feed ui.cut56 int 1 run scoreboard players get #cut56 af')
 // The list is newest first. A phone request can deliver multiple cards within one game tick.
 fn('panel/push',inc('#serial56'),'execute store result storage af:feed packet.id int 1 run scoreboard players get #serial56 af',
  'execute store result storage af:feed packet.scene int 1 run scoreboard players get #q af',
  'execute store result storage af:feed packet.room int 1 run scoreboard players get #night af',
  slots.flatMap(i=>[own(i,'data modify '+storage+'box'+i+' prepend from '+storage+'packet'),own(i,'data remove '+storage+'box'+i+'[24]')]),set('#sync55',5))
 let serial=0
 const cache=new Map()
 function emit(who,json,voice=false){
  const key=J([json,voice])
  if(!cache.has(key)){
   const steps=[],packet={body:'',buttons:[],voice:voice?1:0}
   let part=0
   function add(c){
    if(Array.isArray(c)){c.forEach(add);return}
    if(typeof c==='string'){packet.body+=c;return}
    if(!c)return
    if(c.clickEvent){
      const m=c.clickEvent.value.match(/^\/trigger af_pick set (\d+)$/)
      if(!m)throw Error('Unsupported panel action '+c.clickEvent.value)
      packet.buttons.push({id:Number(m[1]),name:c.text.replace(/^\s*\[\s*|\s*\]\s*$/g,'')})
    }else if(c.score||c.storage){
      const k='v'+part++
      packet.body+='{'+k+'}'
      if(c.score)steps.push('execute store result storage af:feed packet.'+k+' int 1 run scoreboard players get '+c.score.name+' '+c.score.objective)
      else steps.push('data modify storage af:feed packet.'+k+' set from storage '+c.storage+' '+c.nbt)
    }else if(c.selector)packet.body+=c.selector==='@s'?'队友':'附近队友'
    else if(c.text)packet.body+=c.text
    if(c.extra)add(c.extra)
   }
   add(json)
   packet.body=packet.body.replace(/\r?\n/g,'↵').trim().replaceAll('按 T 点击','点击').replaceAll('按 T 选择','选择').replaceAll('按 T','在对话面板').replaceAll('聊天按钮','界面按钮').replaceAll('聊天框','对话面板')
   if(!packet.body&&!packet.buttons.length)return 'scoreboard players add #serial56 af 0'
   const n='panel/item'+(++serial)
   fn(n,write('packet',packet),steps,cmd('panel/push'))
   cache.set(key,n)
  }
  return 'execute as '+who+' run '+cmd(cache.get(key))
 }
 for(const [key,lines] of Object.entries(F)){
  if(key.startsWith('panel/'))continue
  F[key]=lines.flat(Infinity).filter(Boolean).map(c=>{
   const m=c.match(/^(.*?)tellraw (\S+) (.+)$/)
   if(!m)return c.replaceAll('按 T 选择','在面板选择').replaceAll('按 T','打开面板')
   return m[1]+emit(m[2],JSON.parse(m[3]))
  })
  if(key.startsWith('talk/')){
   const source=F[key].find(c=>c.startsWith('data modify storage af:phone history prepend value '))
   if(source)F[key].push(emit('@a',JSON.parse(source.split(' prepend value ')[1]),true))
  }
 }
 // A scene change is also an invalidation boundary for old buttons.
 F['pocket/private'].unshift('execute store result storage af:feed ui.epoch int 1 run scoreboard players get @s af_epoch')
}
