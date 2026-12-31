// Shot list uses world-space eye lines. The client blends back to the player's actual view.
module.exports=({F,fn,cmd,iff,set,inc,sound,J,live,at})=>{
 const shots=[
 ['use/1','入境目的',[0,65,14],[1,66,14],'block.wooden_button.click_on'],
 ['step/3','一个箱子，两份家乡',[8,64,18],[16,65,18],'item.bundle.insert'],
 ['step/4','单程票',[16,65,18],[20,65,26],'block.bell.use'],
 ['step/6','潮汐街 327',[66,68,18],[66,64,18],'entity.minecart.riding'],
 ['step/7','七年租约',[66,65,10],[61,65,16],'block.wooden_door.open'],
 ['step/9','跨洋握手',[66,65,9],[66,65,10],'block.note_block.bit'],
 ['step/10','晚了不到一秒',[66,65,9],[71,65,12],'block.note_block.bass'],
 ['step/12','一张旧照片',[61,64,12],[61,65,16],'item.flintandsteel.use'],
 ['step/13','相纸背面',[61,65,16],[71,65,12],'item.book.page_turn'],
 ['step/14','一短，两长',[71,65,12],[66,65,18],'block.wooden_door.close'],
 ['step/15','来自七年前的录取信',[66,64,18],[66,64,18],'ambient.underwater.enter'],
 ['step/17','七年爵士，一场空',[42,66,12],[42,68,9],'block.note_block.chime'],
 ['use/18','研究所的暗号',[43,65,38],[43,64,40],'block.beacon.activate'],
 ['step/20','冷链寄件人',[65,65,41],[65,64,44],'entity.fishing_bobber.splash'],
 ['step/21','从未签收',[65,64,41],[79,67,40],'block.chest.close'],
 ['use/22','档案的另一面',[85,65,10],[83,66,2],'item.book.page_turn'],
 ['step/23','不存在的站名',[83,68,15],[90,67,17],'block.bell.use'],
 ['step/25','回家的路',[66,67,18],[66,65,18],'block.amethyst_block.chime'],
 ['use/26','这次谁先到',[66,65,9],[61,65,16],'block.note_block.bit'],
 ['step/27','这次我到了',[66,65,10],[66,65,18],'entity.experience_orb.pickup'],
 ['shift','曹记的第一晚',[24,65,41],[21,65,42],'block.smoker.smoke'],
 ['serve','六号桌没有退单',[21,65,41],[24,65,41],'entity.generic.eat'],
 ['tap/132','同一张签到表',[83,65,12],[85,65,9],'item.book.page_turn'],
 ['tap/133','学术交流',[83,65,12],[84,66,2],'block.lectern.book_put'],
 ['tap/134','掀桌之后',[83,65,12],[82,63,14],'block.wood.break'],
 ['enter/1','被遗忘的网吧',[40,41,25],[32,41,30],'block.note_block.bit'],
 ['enter/2','万学斌的另一面',[40,42,23],[45,42,28],'block.copper.step'],
 ['enter/3','今晚还有生蚝吗',[34,41,27],[40,41,25],'block.piston.extend'],
 ['enter/4','午夜到达厅',[47,41,31],[33,41,31],'block.iron_door.open'],
 ['enter/5','反正以后不去了',[33,41,31],[40,41,25],'item.book.page_turn'],
 ['enter/6','一个人的双人旅行',[33,41,29],[47,41,26],'entity.item.pickup'],
 ['enter/7','七月底一定见',[33,41,30],[46,41,33],'block.chest.open'],
 ['enter/8','最后一瓶精酿',[33,41,30],[38,41,21],'block.glass.place'],
 ['branch/enter','末班车之后',[7,10,11],[14,10,15],'entity.minecart.riding'],
 ['cargo/board','沉没的明天号',[11,-29,22],[16,-28,22],'ambient.underwater.enter'],
 ['again/630','宿舍里多出的一分钟',[25,-4,12],[36,-4,11],'block.wooden_door.open'],
 ['long/12','最后一家通宵超市',[1,-51,9],[-10,-51,8],'block.note_block.bit'],
 ['long/13','无人赴约的演唱会',[35,-51,8],[35,-51,-9],'block.note_block.harp'],
 ['long/14','跨太平洋实验',[69,-51,7],[64,-51,10],'block.beacon.activate'],
 ['long/15','最后一个在线的人',[1,-51,40],[1,-51,33],'block.bell.use'],
 ['long/16','星期四的鱼市',[29,-51,38],[35,-51,24],'block.water.ambient'],
 ['long/17','第七街的灯',[69,-51,40],[69,-51,26],'block.note_block.pling'],
 ['east/depart','零号线',[106,35,30],[106,34,30],'entity.minecart.riding'],
 ['migrate','没说出口的日期',[106,-23,42],[101,-24,35],'entity.parrot.fly'],
 ['night/recording','双人包夜',[40,41,17],[40,41,20],'block.ender_chest.open'],
 ['night/crate','最后一箱冰',[40,40,18],[40,42,16],'block.glass.break'],
 ['night/parcel','迟到的生日礼物',[40,41,17],[40,42,17],'item.bundle.drop_contents'],
 ['night/lastcall','如果北海道消失了',[38,41,21],[40,41,22],'block.glass.place'],
 ['night/gift','七月的冰箱',[33,41,30],[43,41,33],'item.bundle.remove_one'],
 ['budget','没有曹子的攻略',[33,41,18],[40,41,18],'item.book.page_turn'],
 ['arrive','没有回程票的雪乡',[69,10,15],[73,11,22],'entity.player.small_fall'],
 ['yearwin','借一场雪',[73,11,25],[73,14,20],'block.amethyst_block.chime'],
 ['east/penread','透过纸看他的字',[96,64,5],[103,65,0],'item.book.page_turn'],
 ['east/manifest','不肯收下的钱',[104,65,42],[102,66,44],'block.chain.place'],
 ['east/hoist','六只保温袋',[102,65,40],[102,68,40],'block.chain.break'],
 ['east/duetwin','存档有了第二个名字',[112,65,6],[110,65,5],'block.note_block.chime'],
 ['east/onair','收件人终于上线',[113,74,6],[113,80,-6],'weather.rain'],
 ['east/airend','下一次由我们来',[113,74,6],[103,77,17],'block.bell.use'],
 ['east/spare','一把备用钥匙',[70,65,16],[66,65,18],'block.iron_door.open'],
 ['isolated','跑调的那句',[35,-51,-9],[35,-51,-4],'block.note_block.bit'],
 ['part/cache53','代替你回信的人',[61,-51,-5],[69,-51,-10],'block.beacon.deactivate'],
 ['shell/win','水面上的生日蜡烛',[65,64,41],[65,66,44],'ambient.underwater.exit'],
 ['recover','第三声敲门',[66,65,10],[66,65,18],'block.wooden_door.open'],
 ['birdpass/0','那桌饭',[106,-23,27],[100,-24,20],'block.note_block.chime'],
 ['birdpass/1','那份试卷',[106,-23,12],[112,-24,5],'item.book.page_turn'],
 ['birdpass/2','那场演出',[106,-23,-3],[106,-23,-8],'block.note_block.harp'],
 ['group53','第六张合影',[21,65,41],[24,65,41],'block.tripwire.click_on']
 ]
 const shot=(key,name,a,b,fx)=>{
  const id='frame/s'+shotsIndex++
  fn(id,inc('#cut56'),'data modify storage af:feed ui.focus set value '+J({name,ax:a[0],ay:a[1],az:a[2],bx:b[0],by:b[1],bz:b[2]}),set('#sync55',5),sound(fx,.84))
  if(key){if(!F[key])throw Error('Scene anchor '+key);F[key].push(cmd(id))}
  return cmd(id)
 }
 let shotsIndex=0
 for(const row of shots)shot(...row)
 for(const [t,name,a,b] of [[2,'十二月，曹记',[24,65,41],[21,65,41]],[114,'不办签证了',[21,65,41],[21,65,35]],[229,'风铃响过两次',[21,66,35],[21,65,39]],[347,'去年那几瓶',[24,65,41],[21,65,42]],[408,'所以这次我买了',[21,65,41],[21,65,40]]])
  live.push(iff('#night',0,iff('#dinner',t,shot(null,name,a,b,t===229?'block.bell.use':'block.glass.place'))))
 F.toast.push('summon item_display 20.5 65.48 41.45 {Tags:["af_prop","af_box56"],item:{id:"minecraft:honey_bottle",Count:1b},billboard:"center"}')
 live.push(iff('#dinner',408,'summon item_display 20.95 65.48 41.45 {Tags:["af_prop","af_box56"],item:{id:"minecraft:honey_bottle",Count:1b},billboard:"center"}'),iff('#dinner',470,'kill @e[tag=af_box56]'))
 F['east/onair'].push('particle end_rod 113 78 -6 3 1 1 .02 23 force')
 F['east/hoist'].push('particle dust 0.4 0.7 1.0 0.9 102 66 40 .8 .4 .8 .01 31 force')
 F['step/15'].push('particle dripping_water 66 66 18 1 .2 .3 .01 24')
 F['step/27'].push('time set 12000')
}
