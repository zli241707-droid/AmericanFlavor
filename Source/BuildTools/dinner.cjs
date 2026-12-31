'use strict'
// Extend the shared cellar scene after camera and music registration, before panel compilation.
module.exports = ({F, fn, set, inc, iff, cmd, say, sound, menu, J, txt, live, pick}) => {
  const phase = (n, c) => iff('#phase', n, c)
  const active = 'if score #night af matches 8 if score #done8 af matches 0'
  const near = (x, z) => 'if entity @s[x=' + x + '.5,y=40,z=' + z + '.5,distance=..4]'
  const guard = (n, x, z, c) => 'execute ' + active + ' if score #phase af matches ' + n +
    ' ' + near(x, z) + ' run ' + c
  const advance = n => [set('#phase', n), set('#save8', n), set('#sync55', 5)]
  const chair = '@e[type=armor_stand,tag=af_chair60,limit=1]'
  const item = (id, x, z) => 'summon item_display ' + x + ' 41.3 ' + z +
    ' {Tags:["nightprop","af_table60"],item:{id:"minecraft:' + id + '",Count:1b},billboard:"center"}'
  const hint = s => iff('#speech', 0, 'title @a actionbar ' + J(txt(s, 'gold')))
  const start = F['tap/555']
  // Re-use the original five answers and the cellar recording prerequisite.
  F['night/lastcall'][0] = F['night/lastcall'][0].replace('如果北海道消失了，你还会想我吗？',
    '曹子  如果明天北海道消失了，如果你再也不需要办理日本签证，如果我也不知道任何旅游攻略，你还会给我发那句想你了吗？')
  F['tap/555'] = [
    ...advance(7), 'execute as @a run function af:music/clear',
    ...start.filter(c => typeof c === 'string' && c.includes('#done3')),
    sound('block.lever.click', .7), 'time set 12800',
    say('屏幕暗了。纸袋底下压着一张去年的小票。先去左边拿纸袋，再去右边搬椅子。'),
    cmd('dinner/set')
  ]
  F.init.push(set('#kept60', 0), set('#dinner', 0), set('#after', 0))
  // Interactions are guarded on the server, including after simultaneous clicks and reloads.
  F['night/bag51'] = [guard(7, 34, 21, cmd('dinner/bag'))]
  fn('dinner/bag', advance(8), sound('item.bundle.remove_one'),
    say('曹子  那天我打了两张小票。一张拿去报销，一张拿来垫桌脚。'),
    say('CZW  难怪我一来，这桌子就晃。'), cmd('dinner/set'))
  F['night/seat51'] = [guard(8, 46, 21, cmd('dinner/pull'))]
  fn('dinner/pull', advance(9), sound('block.piston.extend', .65),
    say('把椅子搬到了曹子对面。坐下之前，想好你要问他什么。'), cmd('dinner/set'))
  // Rebuild the same arrangement on re-entry. The invisible seat has a single passenger.
  fn('dinner/set', 'kill @e[tag=af_table60]',
    'setblock 40 41 22 lantern',
    phase('8..', item('bowl', 39.5, 22.4)), phase('8..', item('mushroom_stew', 41.5, 22.4)),
    phase('9..', 'setblock 46 40 21 air'),
    phase('9..', 'kill @e[tag=af_seat51]'),
    phase('9..', 'kill @e[tag=af_seatlabel60]'),
    phase('9..', 'setblock 42 40 21 spruce_stairs[facing=east]'),
    phase('9..', 'summon armor_stand 42.5 40.5 21.5 {Tags:["nightprop","af_table60","af_chair60"],Invisible:1b,NoGravity:1b,Invulnerable:1b,Small:1b,Marker:1b,Rotation:[90f,0f]}'),
    phase('9..', 'summon interaction 42.5 40 21.5 {Tags:["af_prop","nightprop","af_table60","af_sit60"],width:1.35f,height:1.8f,response:1b}'),
    phase('9..', 'summon text_display 42.5 42 21.5 {Tags:["nightprop","af_table60"],billboard:"center",text:'+J(J(txt('坐下 · 六号桌','gold')))+'}'))
  F['room/8'] = F['room/8'].filter(c => !c.includes('brewing_stand')).map(c =>
    c.includes('拉开椅子') ? c.replace('["nightprop"]','["nightprop","af_seatlabel60"]') : c)
  F['room/8'].push(phase('7..10',cmd('dinner/set')))
  F.interact.unshift('execute if entity @s[tag=af_sit60] on target at @s run function af:dinner/sit')
  const mounted = ['scoreboard players set @s af_sit60 0',
    'execute on vehicle if entity @s[tag=af_chair60] on passengers run scoreboard players set @s af_sit60 1']
  F.load.push('scoreboard objectives add af_sit60 dummy')
  fn('dinner/sit', guard('9..10',42,21,cmd('dinner/mount')))
  fn('dinner/mount', set('#occupied60', 0),
    'execute as '+chair+' on passengers run '+set('#occupied60',1),
    iff('#occupied60',0,'ride @s mount '+chair), mounted,
    'execute if score @s af_sit60 matches 1 run function af:dinner/listen',
    'execute unless score @s af_sit60 matches 1 run '+say('有人坐着。等他起身，或者一起听。','@s'))
  fn('dinner/listen',
    phase(9,menu('曹子  我生日那晚，有个骑手进来问，这儿是不是有人叫「马上到」。',[
      ['他送的什么？',980],['那晚你怎么过的？',981]])),
    phase(10,cmd('dinner/reply')))
  fn('dinner/reply',menu('曹子  姑娘把地址填错了。蛋糕送到隔壁。我追出去，问她能不能借我一根蜡烛。',[
    ['把纸袋里的蜡烛点上',982],['先起身，待会再聊',983]]))
  const offline = []
  for (const [id,n,body] of [
    [980,9,[set('#kept60',1),say('CZW  外卖总比我准时。')]],
    [981,9,[set('#kept60',2),say('CZW  我翻完那晚的消息，发现我连你吃了什么都没问。')]],
    [982,10,[cmd('dinner/finish')]],
    [983,10,['ride @s dismount',say('椅子给你留着。','@s')]]
  ]) {
    offline.push('execute if score @s af_pick matches '+id+' run '+guard(n,42,21,cmd('dinner/check'+id)))
    fn('dinner/check'+id, mounted, 'execute if score @s af_sit60 matches 1 run function af:dinner/answer'+id)
    fn('dinner/answer'+id, body, n===9 ? [advance(10),cmd('dinner/reply')] : [])
  }
  fn('dinner/finish',advance(11),'ride @s dismount',sound('item.flintandsteel.use'),
    'particle flame 40.5 41.6 22.5 .03 .04 .03 0 6 force',cmd('toast'))
  // Do not mint rewards on a repeated toast. Keep the v5.6 dinner sequence and ending test.
  fn('dinner/toast',F.toast)
  F.toast = ['execute '+active+' if score #phase af matches 11 run function af:dinner/toast']
  F['click/cook'].push(iff('#done8',1,iff('#kept60',2,say('曹子  那晚吃的是炒饭。今天给你留了一碗，没放葱。','@s'))))
  F['guide/8'] = F['guide/8'].filter(c=>!c.includes('左边拿纸袋')&&!c.includes('右边拉开椅子'))
  for(const [n,label] of [[7,'拿左侧的纸袋'],[8,'搬右侧的椅子'],[9,'右键桌边的椅子坐下'],[10,'坐回桌边继续 · R 重开选项']])
    F['guide/8'].push(phase(n,hint('手机已关 · '+label+'  |  手持手机右键可暂离')))
  F['backstreet'].unshift(iff('#night',8,'scoreboard players operation #save8 af = #phase af'))
  F['join'].push(iff('#night',8,'tp @s 40.5 40 33.5 180 5'))
  // Isolate phone commands while at the table. Keep recovery, camera and physical dialogue.
  const exceptions = [410,411,900,915,916].map(id=>'unless score @s af_pick matches '+id).join(' ')
  fn('dinner/offline',offline,'execute '+exceptions+' run scoreboard players set @s af_pick 0')
  pick.unshift('execute '+active+' if score #phase af matches 7..10 run function af:dinner/offline')
}
