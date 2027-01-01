package af.pocket;

import java.util.*;
import net.minecraft.client.Minecraft;
import net.minecraft.client.Screenshot;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.network.chat.Component;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.client.event.InputEvent;
import net.minecraftforge.client.event.RenderGuiOverlayEvent;
import net.minecraftforge.client.gui.overlay.VanillaGuiOverlay;
import net.minecraftforge.client.event.RenderGuiEvent;
import net.minecraftforge.event.TickEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod;

@Mod("afpocket")
public final class Pocket {
 static Minecraft mc(){return Minecraft.m_91087_();}
 static CompoundTag state(){
  var p=mc().f_91074_;
  if(p==null)return null;
  var t=p.m_150109_().m_8020_(8).m_41783_();
  if(t==null||!t.m_128441_("AF55"))t=p.m_150109_().m_8020_(0).m_41783_();
  return t==null||!t.m_128441_("AF55")?null:t.m_128469_("AF55");
 }
 static boolean atDinner(CompoundTag t){
  if(t==null||get(t,"night")!=8)return false;
  int phase=get(t,"phase");
  return phase>=7&&phase<=10;
 }
 static void openPhone(){
  if(atDinner(state())){
   Stage.notice("手机已关 · 可暂离，回来继续");
   send(900);
  }else mc().m_91152_(new Phone(get(state(),"q")==15?1:0));
 }
 static int get(CompoundTag t,String k){return t.m_128451_(k);}
 static final int INK=0xff101928,SEA=0xff77ead3,WHITE=0xfff7f5ef,GRAY=0xffa6bccd,GOLD=0xffffca73,PINK=0xffff9688;
 static int shutter,previous=-1;
 static boolean map=true,full=false;
 static void rect(GuiGraphics g,int x,int y,int w,int h,int c){if(w>0&&h>0)g.m_280509_(x,y,x+w,y+h,c);}
 static void label(GuiGraphics g,String s,int x,int y,int c){g.m_280056_(mc().f_91062_,s,x,y,c,false);}
 static String cut(String s,int w){return mc().f_91062_.m_92834_(s,w);}
 static int width(String s){return mc().f_91062_.m_92895_(s);}
 static void middle(GuiGraphics g,String s,int x,int y,int c){label(g,s,x-width(s)/2,y,c);}
 static void send(int n){if(mc().m_91403_()!=null)mc().m_91403_().m_246623_("trigger af_pick set "+n);}
 static final String[] GOALS={"等曹子摆好碗筷","海关 · 回答梅","蓝箱 · 旧志愿表","找唐叔买票","乘坐机场巴士","入城","325 室 · 开门","右键电脑","登录国服","重连","校园专线","床头抽屉","调查合影","修复配电箱","门外来客","M · 读门外来信","历史课与夜班","陈晓生 · 接拍","研究所 · 夏","码头 · 小周","挑选生蚝","货场 · 查单","刘长根 · 答辩","地铁 · 检票","按灯光修复线路","公寓合影","电脑前投票","曹记 · 六号桌"};
 static final int[][] POINTS={{21,39},{0,14},{8,18},{16,18},{20,26},{66,26},{66,18},{66,10},{66,10},{66,10},{66,10},{61,12},{61,16},{71,12},{66,18},{66,18},{83,12},{42,12},{43,38},{65,41},{65,41},{100,36},{85,10},{113,39},{66,26},{61,16},{66,10},{21,39}};
 static final String[] NIGHT={"港区","旧网吧","历史博物馆","曹记地窖","午夜机场","签证处","双人旅行","改签风波","地下酒窖","北环线","沉船","宿舍","夜班超市","原声带","实验室","最后一通电话","周四夜市","游乐厅","零号线","失约之桥","回声放映室","零号冷库"};
 static final String[] marketNames={"收银台 · 接班","黄线 · 取电池","关闭招牌","给急冻柜供电","接通出口","卷闸门 · 交班"};
 static final int[][] marketPoints={{1,9},{-10,8},{1,-8},{-9,-8},{11,-8},{1,-11}};
 static int marketGoal(CompoundTag t){
  int act=get(t,"act12");if(act<2)return Math.max(0,act);
  return get(t,"codeB")==1?2:get(t,"codeA")==0?3:get(t,"codeC")==0?4:5;
 }
 static String goal(CompoundTag t){
  int q=get(t,"q"),n=get(t,"night"),s=get(t,"sub");
  if(n==12)return marketNames[marketGoal(t)];
  if(n>0)return n<NIGHT.length?NIGHT[n]:"剧情中";
  if(get(t,"finished")==1)return "散场后 · 自由探索";
  if(q==16){
   if(get(t,"cleared12")==0)return "M 地图 · 续班";
   if(s<6)return s==3?"《独立宣言》":s==4?"攻占巴士底狱":s==2?"黑板答辩":s==5?"回去找万学斌":"钟楼 · 万学斌";
   if(get(t,"case54")==1)return get(t,"seal54")==0?"西架 · 查试卷":get(t,"print54")==0?"东架 · 值班表":"借阅机 · 核对";
   if(get(t,"case54")==2)return "铜门 · 复写件";
   return s==10?"爵士 · 陈晓生":s==9?"六号桌 · 上菜":s==11?"曹子 · 看火候":"曹记 · 找曹子";
  }
  if(q==21&&get(t,"quay54")==3)return "刘长根 · 交信";
  if(q==23&&get(t,"fare54")==1)return "公寓站 · 接入";
  if(q==25&&get(t,"walk")==1)return "走向空椅子";
  return q>=0&&q<GOALS.length?GOALS[q]:"潮汐港";
 }
 static boolean archive(CompoundTag t){
  return get(t,"q")==16&&get(t,"night")==0&&get(t,"sub")==6&&get(t,"case54")>=1&&get(t,"case54")<=2;
 }
 static boolean inStacks(CompoundTag t){
  if(!archive(t))return false;
  var p=mc().f_91074_;
  return p!=null&&p.m_20185_()>=94&&p.m_20185_()<106&&p.m_20189_()>=-10&&p.m_20189_()<23;
 }
 static int[] target(CompoundTag t){
  int q=get(t,"q"),s=get(t,"sub");
  if(get(t,"night")==12)return marketPoints[marketGoal(t)];
  if(q==16){
   if(get(t,"cleared12")==0)return new int[]{66,14};
   if(s<6)return POINTS[16];
   if(get(t,"case54")==1)return get(t,"seal54")==0?new int[]{96,5}:get(t,"print54")==0?new int[]{103,0}:new int[]{100,14};
   if(get(t,"case54")==2)return new int[]{100,-8};
   return s==10?POINTS[17]:s==9?POINTS[27]:new int[]{24,41};
  }
  if(q==21&&get(t,"quay54")==3)return POINTS[22];
  if(q==23&&get(t,"fare54")==1)return POINTS[24];
  return POINTS[Math.max(0,Math.min(27,q))];
 }
 static void atlas(GuiGraphics g,int x,int y,int w,CompoundTag t){
  int h=w/2;
  rect(g,x,y,w,h,0xff123348);
  rect(g,x+2,y+2,w-4,h-5,0xff244656);
  if(get(t,"night")==12){
   for(int sx:new int[]{-7,-2,4,9})for(int sz:new int[]{-6,2})
    rect(g,x+(sx+13)*w/30,y+(sz+14)*h/28,Math.max(2,w/30),5*h/28,0xff557784);
   rect(g,x+3*w/30,y+22*h/28,11*w/30,1,0xffe1b254);
   rect(g,x+3*w/30,y+6*h/28,1,16*h/28,0xffe1b254);
   for(int i=0;i<3;i++){
    int xx=x+(4+10*i)*w/30;
    rect(g,xx-2,y+6*h/28-2,5,5,get(t,new String[]{"codeA","codeB","codeC"}[i])==1?SEA:GRAY);
    rect(g,x+(9+5*i)*w/30-2,y+h/2-1,4,3,0xffee8138);
    if(w>=225)middle(g,new String[]{"急冻","招牌","出口"}[i],xx,y+6*h/28-15,WHITE);
   }
   var p=mc().f_91074_;int[] dest=target(t);
   rect(g,x+(dest[0]+13)*w/30-2,y+(dest[1]+14)*h/28-2,5,5,GOLD);
   if(p!=null){
    int px=x+(int)((p.m_20185_()+12.5)*w/30),pz=y+(int)((p.m_20189_()+13.5)*h/28);
    rect(g,px-2,pz-2,5,5,INK);rect(g,px-1,pz-1,3,3,SEA);
   }
   return;
  }
  if(inStacks(t)){
   // Floor plan. Use the same aisle spacing and gate state as the physical archive.
   int u=Math.max(1,h/34),ox=x+w/2-6*u,oy=y+u;
   rect(g,ox,oy,12*u,32*u,0xff325365);
   rect(g,ox+5*u,oy+2*u,2*u,29*u,0xff984e48);
   for(int dz:new int[]{7,13,19})for(int sx:new int[]{1,7})
    rect(g,ox+sx*u,oy+dz*u,4*u,u,0xffa88d68);
   rect(g,ox+u,oy+5*u,10*u,u,0xff784e37);
   if(get(t,"case54")==2)rect(g,ox+5*u,oy+5*u,2*u,u,SEA);
   var player=mc().f_91074_;
   int[] dest=target(t);
   int px=ox+(int)((player.m_20185_()-94)*u),pz=oy+(int)((player.m_20189_()+10)*u);
   rect(g,ox+(dest[0]-94)*u-1,oy+(dest[1]+10)*u-1,u+2,u+2,GOLD);
   rect(g,px-1,pz-1,3,3,SEA);
   if(w>=220){
    label(g,"西 / 试卷",x+8,y+12,GRAY);
    label(g,get(t,"seal54")==0?"未拓印":"5.07 纸上压痕",x+8,y+28,get(t,"seal54")==0?GRAY:SEA);
    label(g,"东 / 值班表",x+w-84,y+12,GRAY);
    label(g,get(t,"print54")==0?"未翻阅":"5.08 机器补印",x+w-84,y+28,get(t,"print54")==0?GRAY:SEA);
    label(g,"绿点  你",x+8,y+h-20,SEA);
    label(g,"金色  目标",x+w-84,y+h-20,GOLD);
   }else{
    label(g,"西",x+3,y+h/2-4,GRAY);label(g,"东",x+w-13,y+h/2-4,GRAY);
   }
   return;
  }
  rect(g,x,y+h*34/64,w,3,0xff719598);
  int[][] lots={{0,11,15,10},{20,39,15,11},{42,11,16,15},{65,11,14,13},{84,9,12,17},{100,9,10,18},{113,9,9,18},{43,40,18,12},{66,40,12,8},{100,40,10,11},{113,40,8,9}};
  for(int[] a:lots)rect(g,x+(a[0]+7-a[2]/2)*w/128,y+(a[1]+8-a[3]/2)*h/64,Math.max(2,a[2]*w/128),Math.max(2,a[3]*h/64),0xff476579);
  if(w>=128){label(g,"机场",x+1,y+8,WHITE);label(g,"曹记",x+w/6,y+h-18,WHITE);label(g,"爵士",x+w*31/100,y+9,WHITE);label(g,"学院",x+w*64/100,y+6,WHITE);label(g,"东岸",x+w-23,y+h-16,WHITE);}
  var p=mc().f_91074_;
  if(p==null||get(t,"night")>0)return;
  int[] a=target(t);
  if(get(t,"finished")==0&&!trial(t))rect(g,x+(a[0]+7)*w/128-2,y+(a[1]+8)*h/64-2,5,5,GOLD);
  int px=x+Math.max(2,Math.min(w-3,(int)((p.m_20185_()+7)*w/128))),py=y+Math.max(2,Math.min(h-3,(int)((p.m_20189_()+8)*h/64)));
  rect(g,px-2,py-2,5,5,INK);rect(g,px-1,py-1,3,3,SEA);
 }
 // Follow a route on the current floor only. Never interact, skip a puzzle or teleport.
 static boolean trial(CompoundTag t){
  return t!=null&&get(t,"q")==16&&get(t,"night")==0&&get(t,"exam")>0&&(get(t,"sub")==3||get(t,"sub")==4);
 }
 static String timeLeft(CompoundTag t){return ((get(t,"exam")+19)/20)+" 秒";}
 static final class Years extends Screen{
  final int stage;
  static final int[][] pads={{82,14},{86,14},{84,16}};
  static final String[] years={"1776","1789","1804"};
  Years(int stage){super(Component.m_237113_("历史更新了"));this.stage=stage;}
  @Override public boolean m_7043_(){return false;}
  void choose(int i){
   var t=state();m_7379_();
   if(trial(t)&&get(t,"sub")==stage&&Guide.allowed(t))Guide.start(t,pads[i]);
  }
  @Override public boolean m_7933_(int k,int scan,int mods){
   if(k>=49&&k<=51){choose(k-49);return true;}
   return super.m_7933_(k,scan,mods);
  }
  int hit(double x,double y){
   double u=x-f_96543_/2+117,v=y-f_96544_/2;
   return u>=0&&u<234&&u%78<74&&v>=0&&v<24?(int)(u/78):-1;
  }
  @Override public boolean m_6375_(double x,double y,int b){
   int i=hit(x,y);if(i<0||b!=0)return false;choose(i);return true;
  }
  @Override public void m_88315_(GuiGraphics g,int mx,int my,float dt){
   var t=state();if(!trial(t)||get(t,"sub")!=stage){m_7379_();return;}
   int x=f_96543_/2,y=f_96544_/2;
   rect(g,x-128,y-47,256,98,0xf0101c2b);
   label(g,"历史更新了    /    "+(stage-2)+" · 2",x-117,y-37,SEA);
   label(g,timeLeft(t),x+82,y-37,get(t,"exam")<=100?PINK:GOLD);
   middle(g,goal(t)+"发生在哪一年？",x,y-19,WHITE);
   for(int i=0;i<3;i++){
    int a=x-117+78*i,col=i==0?GOLD:i==1?SEA:PINK;
    boolean hover=hit(mx,my)==i;
    rect(g,a,y,74,24,hover?col:0xff21394c);
    rect(g,a,y,74,2,col);
    middle(g,(i+1)+"   "+years[i],a+37,y+8,hover?INK:col);
   }
   middle(g,"选年份后步行前往  ·  Esc 自己走",x,y+34,GRAY);
  }
 }
 static final class Guide {
  record Cell(int x,int z){}
  static final java.util.ArrayDeque<Cell> route=new java.util.ArrayDeque<>();
  static int scene=-1,stall,level,room,attempt;
  static Cell goal;
  static double height(int x,int y,int z){
   var w=mc().f_91073_;var pos=new net.minecraft.core.BlockPos(x,y,z);
   var shape=w.m_8055_(pos).m_60812_(w,pos);
   return shape.m_83281_()?0:shape.m_83297_(net.minecraft.core.Direction.Axis.Y);
  }
  static boolean road(Cell c){
   int x=c.x,z=c.z;if(x< -12||x>120||z< -12||z>46)return false;
   if(level==-52&&(x< -12||x>14||z< -11||z>12))return false;
   double floor=height(x,level-1,z);
   return floor>=.96 && floor<=1.01 && height(x,level,z)<=.13 && height(x,level+1,z)==0;
  }
  static boolean allowed(CompoundTag t){
   if(t==null||get(t,"finished")!=0||get(t,"cinema")!=0||get(t,"exam")>0&&!trial(t))return false;
   if(get(t,"night")!=0)return get(t,"night")==12;
   if(get(t,"q")==16)return get(t,"cleared12")==1 && (get(t,"sub")<=1||trial(t)||get(t,"sub")>=5&&get(t,"sub")<=10);
   int q=get(t,"q");
   return q>=1&&q<=4||q==6||q==7||q==11||q==12||q==13||q==14||q==18||q==19||q==22||q==26||q==27;
  }
  static void stop(){scene=-1;route.clear();}
  static void toggle(CompoundTag t){
   var p=mc().f_91074_;
   if(scene>=0){stop();return;}
   room=t==null?0:get(t,"night");level=room==12?-52:64;
   if(p==null||!allowed(t)||Math.abs(p.m_20186_()-level)>.2){Stage.notice("此处请手动探索");return;}
   if(trial(t)){mc().m_91152_(new Years(get(t,"sub")));return;}
   start(t,target(t));
  }
  static void start(CompoundTag t,int[] dest){
   var p=mc().f_91074_;if(p==null)return;
   attempt=trial(t)?get(t,"sub"):0;
   goal=new Cell(dest[0],dest[1]);
   var here=new Cell((int)Math.floor(p.m_20185_()),(int)Math.floor(p.m_20189_()));
   var prev=new java.util.HashMap<Cell,Cell>();var queue=new java.util.ArrayDeque<Cell>();
   prev.put(here,null);queue.add(here);
   while(!queue.isEmpty()){
    var v=queue.removeFirst();
    int dx=goal.x-v.x,dz=goal.z-v.z;
    boolean atSwitches=get(t,"q")==13;
    boolean inFront=goal.z==8 ? dx==-2&&dz==0 : dx==0&&dz==-2;
    boolean archiveStop=goal.x==96 ? dx==-2&&dz==0 : goal.x==103 ? dx==2&&dz==0 : dx==0&&dz==-2;
    if(attempt>0 ? dx==0&&dz==0 : archive(t) ? archiveStop : room==12 ? inFront : atSwitches ? dx==0 && (dz==-3||dz==-4) : dx*dx+dz*dz<=5 && (Math.abs(dx)<2||height(v.x+Integer.signum(dx),65,v.z)==0)
        && (Math.abs(dz)<2||height(v.x,65,v.z+Integer.signum(dz))==0)){
     while(prev.get(v)!=null){route.addFirst(v);v=prev.get(v);}
     scene=get(t,"q");stall=0;Stage.notice("沿路步行 · 按方向键或 G 停下");return;
    }
    for(var next:new Cell[]{new Cell(v.x+1,v.z),new Cell(v.x-1,v.z),new Cell(v.x,v.z+1),new Cell(v.x,v.z-1)}){
     if(attempt>0&&!next.equals(goal)&&((next.z==14&&(next.x==82||next.x==86))||(next.z==16&&next.x==84)))continue;
     if(!prev.containsKey(next)&&road(next)){prev.put(next,v);queue.addLast(next);}
    }
   }
   Stage.notice("暂时不通 · N 查看地图");
  }
  static void walk(net.minecraftforge.client.event.MovementInputUpdateEvent e){
   if(scene<0)return;
   var p=mc().f_91074_;var t=state();var in=e.getInput();
   if(p==null||!allowed(t)||room!=get(t,"night")||scene!=get(t,"q")||mc().f_91080_!=null||!mc().m_91302_()||
      in.f_108566_!=0||in.f_108567_!=0||in.f_108572_||in.f_108573_||++stall>30){stop();return;}
   if(attempt!=(trial(t)?get(t,"sub"):0)){stop();return;}
   if(room==12||scene==16&&attempt==0){int[] dst=target(t);if(dst[0]!=goal.x||dst[1]!=goal.z){stop();return;}}
   double x=p.m_20185_(),z=p.m_20189_();
   while(!route.isEmpty()&&Math.hypot(route.peek().x+.5-x,route.peek().z+.5-z)<.24){
    route.removeFirst();stall=0;
   }
   var next=route.isEmpty()?goal:route.peek();
   double dx=next.x+.5-x,dz=next.z+.5-z;
   if(!route.isEmpty()&&(!road(next)||Math.hypot(dx,dz)>2)){stop();Stage.notice("前方有障碍 · 请手动绕行");return;}
   double yaw=Math.IEEEremainder(Math.toDegrees(Math.atan2(-dx,dz))-p.m_146908_(),360);
   p.m_146922_((float)(p.m_146908_()+Math.max(-18,Math.min(18,yaw))));
   p.m_146926_(route.isEmpty()?(scene==13?6f:12f):3f);
   if(Math.abs(yaw)>20)return;
   if(route.isEmpty()){stop();if(attempt==0)Stage.notice("已抵达 · 右键互动");return;}
   in.f_108567_=Math.hypot(dx,dz)<.5?.54f:1f;
  }
 }
 @Mod.EventBusSubscriber(modid="afpocket",value=Dist.CLIENT)
 public static final class Hooks {
  @SubscribeEvent public static void walk(net.minecraftforge.client.event.MovementInputUpdateEvent e){Guide.walk(e);}
  @SubscribeEvent public static void use(InputEvent.InteractionKeyMappingTriggered e){
   if(!e.isUseItem()||mc().f_91080_!=null||state()==null)return;
   var p=mc().f_91074_;
   if(p==null||!p.m_6144_())return;
   var tag=p.m_21205_().m_41783_();
   if(tag==null||tag.m_128451_("CustomModelData")!=327)return;
   e.setCanceled(true);e.setSwingHand(false);openPhone();
  }
  @SubscribeEvent public static void key(InputEvent.Key e){
   if(e.getAction()!=1||mc().f_91080_!=null||state()==null)return;
   if(e.getKey()==71)Guide.toggle(state());
   if(e.getKey()==77)openPhone();
   if(e.getKey()==78){
    if(atDinner(state()))Stage.notice("手机已关 · 按 M 暂离");
    else mc().m_91152_(new BigMap());
   }
   if(e.getKey()==86)full=!full;
   if(e.getKey()==66&&atDesk()&&get(state(),"q")>=8)mc().m_91152_(new Desk());
  }
  @SubscribeEvent public static void tick(TickEvent.ClientTickEvent e){
   if(e.phase!=TickEvent.Phase.END)return;
   var status=state();int q=status==null?-1:get(status,"q");
   Griddle.sync(status);
   if(atDinner(status)&&(mc().f_91080_ instanceof Phone||mc().f_91080_ instanceof BigMap)){
    mc().m_91152_(null);
   }
   if(q==8&&previous==7&&mc().f_91080_==null&&atDesk())mc().m_91152_(new Desk());
   if(q==13&&previous==12&&mc().f_91080_==null&&get(status,"night")==0){
    var p=mc().f_91074_;
    if(p!=null&&Math.abs(p.m_20186_()-64)<3&&Math.hypot(p.m_20185_()-61.5,p.m_20189_()-16.5)<5.75)
     mc().m_91152_(new Keepsake(false));
   }
   previous=q;
   if(shutter<=0)return;
   if(mc().f_91074_==null||mc().f_91080_!=null||state()==null){shutter=0;return;}
   if(--shutter==0){Screenshot.m_92289_(mc().f_91069_,mc().m_91385_(),c->mc().execute(()->{if(mc().f_91074_!=null)mc().f_91074_.m_5661_(c,false);}));send(740);}
  }
  @SubscribeEvent public static void trim(RenderGuiOverlayEvent.Pre e){
   var a=e.getOverlay();var t=state();if(t==null)return;
   if((Stage.active!=null||mc().f_91080_ instanceof Stage.Dialog||get(t,"speech")>0)&&a==VanillaGuiOverlay.RECORD_OVERLAY.type())e.setCanceled(true);
   if(Stage.credits()){e.setCanceled(true);return;}
   if(get(t,"cinema")==0||get(t,"free")==1)return;
   if(a==VanillaGuiOverlay.HOTBAR.type()||a==VanillaGuiOverlay.PLAYER_HEALTH.type()||a==VanillaGuiOverlay.CROSSHAIR.type()||a==VanillaGuiOverlay.FOOD_LEVEL.type()||a==VanillaGuiOverlay.ARMOR_LEVEL.type()||a==VanillaGuiOverlay.EXPERIENCE_BAR.type()||a==VanillaGuiOverlay.ITEM_NAME.type())e.setCanceled(true);
  }
  @SubscribeEvent public static void overlay(RenderGuiEvent.Post e){
   CompoundTag t=state();if(t==null||mc().f_91080_!=null||shutter>0)return;
   GuiGraphics g=e.getGuiGraphics();int w=g.m_280182_(),h=g.m_280206_();
   if(Stage.credits())return;
   if(get(t,"cinema")!=0&&get(t,"free")==0){
    int b=Math.max(9,h/13);rect(g,0,0,w,b,0xff03070b);rect(g,0,h-b,w,b,0xff03070b);
    label(g,"AF   /   "+t.m_128461_("shot"),9,Math.max(1,b/2-4),GRAY);
   }else if(rehearsal(t)){
    scoreStrip(g,w,h,t);
   }else if(get(t,"night")==0&&get(t,"q")==16&&get(t,"sub")==11){
    int left=get(t,"oven"),x=w-128;
    rect(g,x,6,122,37,0xeb0b1824);
    label(g,left>190?"等白烟 · 还没熟":"右键曹子 · 现在出炉",x+6,12,left>190?GRAY:SEA);
    rect(g,x+6,28,110,5,0xff374755);rect(g,x+6,28,Math.min(110,Math.max(0,left*110/240)),5,left<50?PINK:GOLD);
   }else if(get(t,"night")==0&&get(t,"q")==16&&get(t,"exam")>0){
    int x=w-136;
    rect(g,x,6,130,48,0xeb0b1824);
    label(g,trial(t)?"历史更新了":"限时答辩",x+6,12,SEA);
    label(g,timeLeft(t),x+90,12,get(t,"exam")<=100?PINK:GOLD);
    label(g,trial(t)?goal(t)+"是哪年？":"右键万学斌继续",x+6,26,WHITE);
    label(g,trial(t)?(Guide.scene>=0?"G 停下":"踩年份砖 · G 选择"):"答错扣 2 秒",x+6,40,GRAY);
   }else if(map&&get(t,"q")>0&&(get(t,"night")==0||get(t,"night")==12)&&get(t,"walk")==0){
    int x=w-98;rect(g,x,6,92,69,0xcb0b1824);atlas(g,x+3,9,86,t);
    label(g,cut(goal(t),87),x+3,54,GOLD);
    var p=mc().f_91074_;int[] a=target(t);int d=(int)Math.round(Math.hypot(p.m_20185_()-a[0]-.5,p.m_20189_()-a[1]-.5));
    label(g,get(t,"q")==15?"打开手机":get(t,"q")==5?"环港线 · 乘车中":get(t,"finished")==1?"M 手机   N 地图":archive(t)&&!inStacks(t)&&Guide.scene<0?"M 叫车 · G 走":d+" m  "+(Guide.scene>=0?"G 停下":Guide.allowed(t)?"G 带路":d>40?"手机叫车":"步行"),x+3,65,WHITE);
   }
  }
 }
 // A server cue is shown only while the stage is playing. The world lamps
 // can be out of frame at the front row. Keep the sightline to Xiao clear.
 static final int[] BEATS={3,4,4,5}, LAMP_INK={0xff8bd6ff,0xffff958d,0xffffce67};
 static final String[] RULES={"照亮灯顺序接拍","从最后一拍倒着来","每对灯选没亮的颜色","蓝金互换，红色不变"};
 static final String[] PADS={"1  蓝","2  红","3  金"};
 static boolean rehearsal(CompoundTag t){
  return get(t,"q")==17&&get(t,"night")==0&&get(t,"jamFrame")>0;
 }
 static void scoreStrip(GuiGraphics g,int w,int h,CompoundTag t){
  int v=Math.min(3,Math.max(0,get(t,"verse60"))),count=BEATS[v];
  int step=Math.min(count,Math.max(0,get(t,"jamFrame")-1)),mask=get(t,"jamMask");
  // The in-world sign occupies the upper middle when standing at the rail.
  int x=w-108,y=Math.max(6,h/2-62);
  rect(g,x,y,102,57,0xf20b1824);
  label(g,"陈晓生",x+6,y+5,Cast.XIAO.color);
  label(g,step==0?"预备":step+" / "+count,x+64,y+5,GOLD);
  label(g,RULES[v],x+6,y+18,WHITE);
  for(int i=0;i<3;i++){
   boolean on=step>0&&(mask&(1<<i))!=0;
   rect(g,x+6+i*31,y+31,29,14,on?LAMP_INK[i]:0xff22394d);
   middle(g,PADS[i],x+20+i*31,y+34,on?INK:GRAY);
  }
  for(int i=0;i<count;i++){
   int a=i*92/count,b=(i+1)*92/count;
   rect(g,x+6+a,y+49,b-a-2,3,i>=step?0xff34485a:SEA);
  }
 }
 static boolean atDesk(){
  var p=mc().f_91074_;if(p==null)return false;
  return Math.abs(p.m_20186_()-64)<3&&Math.hypot(p.m_20185_()-66.5,p.m_20189_()-10.5)<5.75;
 }
 static final class BigMap extends Screen{
  BigMap(){super(Component.m_237113_("潮汐港地图"));}
  @Override public boolean m_7043_(){return false;}
  @Override public void m_88315_(GuiGraphics g,int a,int b,float dt){
   var t=state();if(t==null){m_7379_();return;}
   int w=Math.min(f_96543_-20,2*(f_96544_-70)),x=(f_96543_-w)/2,y=(f_96544_-w/2)/2;
   rect(g,0,0,f_96543_,f_96544_,0xee0a1725);atlas(g,x,y,w,t);
   if(get(t,"night")==12){
    label(g,"北 ↑   夜班超市  /  "+goal(t),x,y-19,WHITE);
    label(g,get(t,"receipt60")==1?"19:27 取餐，提前一分钟寄存。":"橙色 · 保温柜      金色 · 当前目标",x,y+w/2+10,GOLD);
    return;
   }
   if(inStacks(t)){
    label(g,"北 ↑   东岸档案馆  /  "+goal(t),x,y-19,WHITE);
    label(g,get(t,"case54")==2?"铜门已开，沿红毯向北走。":"先查两侧原件，再回南侧借阅机。",x,y+w/2+10,GOLD);
    return;
   }
   if(trial(t)){label(g,goal(t)+" · 返回后按 G 选年份",x,y-19,GOLD);return;}
   label(g,"北 ↑   潮汐港 · OK   /   "+goal(t),x,y-19,WHITE);
   label(g,"绿点 你     金色 目标     点击打开叫车",x,y+w/2+10,SEA);
  }
  @Override public boolean m_6375_(double x,double y,int b){if(trial(state())||inStacks(state()))m_7379_();else mc().m_91152_(new Phone(3));return true;}
 }
 static final class Desk extends Screen {
  int tab=0,file=-1,offX,offY,dx,dy,x,y;
  boolean drag;
  final String[] apps={"访达","国服","邮件","日历","钱包","地图","旅行","相册"};
  final String[] names={"我的天津职业学院","美国独立战争最终版","最终版 2.pptx","北海道攻略 · 曹子","嘉乐欠款处理方案","七年爵士学习成果","广州巡演行程表","杭州紧急学术交流","签证没必要办.pdf","最高档加急付款.pdf","以后一定会还.xlsx"};
  final String[] notes={"选修课退课失败。","第二页是嘉乐来电。","来电已静音。","新千岁、札幌、小樽。","打开第二份演示。","试音顺序：低、高、中。","七月十四，月底搬酒。","不许带萨克斯。","有效期至收到邀请。","已归档到特殊情况。","当前文件存在循环引用。"};
  Desk(){super(Component.m_237113_("325 / macOS"));Stage.pending=false;}
  @Override public boolean m_7043_(){return false;}
  void button(GuiGraphics g,int top,String s){rect(g,x+92,y+top,150,18,0xff1c746f);middle(g,s,x+167,y+top+5,WHITE);}
  @Override public void m_88315_(GuiGraphics g,int a,int b,float dt){
   var t=state();if(t==null||!atDesk()){m_7379_();return;}
   int w=f_96543_,h=f_96544_,q=get(t,"q");
   rect(g,0,0,w,h,0xff173954);
   for(int u=0;u<w;u+=3){
    int top=(int)(h*(.58+.06*Math.sin(u*.025)+.12*Math.sin(u*.012)));
    rect(g,u,top,3,h-top,0xff215c73);
    int z=(int)(h*(.76+.11*Math.cos(u*.014)));
    rect(g,u,z,3,h-z,0xff228181);
   }
   rect(g,0,0,w,16,0xbf0b1828);label(g,"AF    macOS    /    "+apps[tab],8,4,WHITE);label(g,"Okie / CZW   15:27",w-108,4,WHITE);
   x=Math.max(0,Math.min(w-254,(w-254)/2+offX));y=Math.max(17,Math.min(h-183,(h-170)/2+offY));
   rect(g,x+3,y+4,254,150,0x40000000);rect(g,x,y,254,150,0xff142333);rect(g,x,y,254,17,0xff304759);
   for(int i=0;i<3;i++)rect(g,x+6+10*i,y+6,6,6,new int[]{PINK,GOLD,SEA}[i]);
   middle(g,apps[tab],x+128,y+5,WHITE);
   rect(g,x,y+17,80,133,0xff203547);
   for(int i=0;i<8;i++){if(i==tab)rect(g,x+3,y+20+i*16,74,14,0xff34656b);label(g,apps[i],x+11,y+23+i*16,i==tab?SEA:WHITE);}
   int p=x+91,r=y+27;
   switch(tab){
    case 0->{
     if(file<0){for(int i=0;i<names.length;i++)label(g,cut(names[i],149),p,r+10*i,(b>=r+10*i&&b<r+10*i+10&&a>=p&&a<x+254)?GOLD:WHITE);}
     else{label(g,names[file],p,r,GOLD);label(g,notes[file],p,r+22,WHITE);button(g,112,"返回 Macintosh HD");}
    }
    case 1->{label(g,"国服连接器",p,r,SEA);if(q==8)Cast.JIALE.draw(g,p+111,r+2,29);label(g,q==8?"陈嘉乐邀请你加入":q==9?"327 ms · 未响应":q==10?"999 ms · 路由异常":q>=27?"30 ms · 已连接":"校园专线暂不可用",p,r+22,WHITE);if(q>=8&&q<=10)button(g,112,q==8?"登录":q==9?"重新连接":"天津职业学院专线");}
    case 2->{label(g,"未投递 / 生日邀请",p,r,GOLD);label(g,get(t,"radio54")==0?"先调谐屋顶电台":"来自七年前的附件",p,r+24,WHITE);button(g,112,get(t,"radio54")==1?"下载附件":"查收邮件");}
    case 3->{label(g,"12 月 · 广州巡演归档",p,r,WHITE);label(g,"1 月 · 曹子放假",p,r+18,WHITE);label(g,"7 月底 · 曹记见面",p,r+36,GOLD);button(g,112,"日程管理");}
    case 4->{label(g,"现金  "+get(t,"cash"),p,r,SEA);label(g,"嘉乐  "+get(t,"debt"),p,r+20,WHITE);label(g,"旅行  "+get(t,"loan"),p,r+40,WHITE);button(g,112,"转账与还款");}
    case 5->{atlas(g,p,r,148,t);button(g,112,"呼叫出租车");}
    case 6->{label(g,"新千岁  /  12.29",p,r,WHITE);label(g,"双人房  ·  返程未定",p,r+17,GOLD);label(g,q==16||get(t,"finished")==1?"可办理签证":"夜班后开放旅行",p,r+37,SEA);button(g,112,"北海道没有回程票");}
    case 7->{label(g,"城市取景  "+get(t,"album")+" / 5",p,r,WHITE);
     if(q>=13){Keepsake.pair(g,p,r+15,32);label(g,"七年前",p+103,r+34,GOLD);}
     button(g,112,"打开随身相机");}
   }
   int base=(w-240)/2;rect(g,base-3,h-29,246,27,0xbb16283f);
   if(tab!=1&&q>=8&&q<=10){rect(g,base+30,h-29,28,3,GOLD);rect(g,x+4,y+37,3,12,GOLD);}
   for(int i=0;i<8;i++){rect(g,base+i*30,h-26,28,21,i==tab?SEA:0xff344d66);middle(g,apps[i],base+i*30+14,h-19,i==tab?INK:WHITE);}
  }
  @Override public boolean m_6375_(double a,double b,int key){
   int u=(int)a-x,v=(int)b-y,base=(f_96543_-240)/2;
   if(b>=f_96544_-29&&a>=base&&a<base+240){tab=(int)(a-base)/30;file=-1;return true;}
   if(u<0||u>=254||v<0||v>=150)return false;
   if(v<17){if(u<16)m_7379_();else{drag=true;dx=(int)a;dy=(int)b;}return true;}
   if(u<80&&v>=20&&v<148){tab=(v-20)/16;file=-1;return true;}
   if(tab==0&&file<0&&u>=90&&v>=27&&v<137){file=(v-27)/10;return true;}
   if(u<92||u>242||v<112||v>=130)return false;
   var t=state();if(t==null)return false;int q=get(t,"q");
   if(tab==0){file=-1;return true;}
   if(tab==1){if(q>=8&&q<=10){send(21+q-8);if(q==10)m_7379_();}return true;}
   if(tab==2){m_7379_();send(get(t,"radio54")==1?846:840);return true;}
   if(tab==6){if(q==16||get(t,"finished")==1){m_7379_();send(405);}return true;}
   mc().m_91152_(new Phone(tab==3?4:tab==4?2:tab==5?3:6));return true;
  }
  @Override public boolean m_7979_(double a,double b,int k,double aa,double bb){if(!drag)return false;offX+=(int)a-dx;offY+=(int)b-dy;dx=(int)a;dy=(int)b;return true;}
  @Override public boolean m_6348_(double a,double b,int key){drag=false;return true;}
 }


 static final class Phone extends Screen {
  record Hit(int x,int y,int w,int h,int action){}
  final List<Hit> buttons=new ArrayList<>();
  int page,offset,ox,oy,dragX,dragY;
  boolean dragging=false;
  GuiGraphics g;int mx,my,x,y;
  Phone(int p){super(Component.m_237113_("潮汐港 · 随身终端"));page=p;}
  @Override public boolean m_7043_(){return false;}
  void box(int a,int b,int w,int h,int c){rect(g,x+a,y+b,w,h,c);}
  void text(int a,int b,String s,int c){label(g,s,x+a,y+b,c);}
  void btn(int a,int b,int w,int h,String s,int action,int color){
   boolean on=mx>=a&&mx<a+w&&my>=b&&my<b+h;
   box(a,b,w,h,on?0xff466078:0xff203447);box(a,b,2,h,on?WHITE:color);
   middle(g,cut(s,w-5),x+a+w/2,y+b+(h-8)/2,on?WHITE:color);
   buttons.add(new Hit(a+x,b+y,w,h,action));
  }
  static final String[] tracks={"已停止","爱在痛苦后作数","机场片段","love me","战斗片段","Corona","自我介绍","Petty","近况","changeonce","I Need U"};
  static final int[] trackActions={81,975,84,976,85,970,971,972,973,974};
  static String stamp(int ticks){
   int s=ticks/20;
   return (s/60)+":"+(s%60<10?"0":"")+s%60;
  }
  void playback(CompoundTag t){
   int cue=get(t,"cue"),len=get(t,"length"),left=get(t,"left");
   int elapsed=Math.max(0,len-left);
   String name=cue>0&&cue<tracks.length?tracks[cue]:tracks[0];
   text(10,153,cut(name,68),SEA);
   if(len>0)text(81,153,stamp(elapsed)+" / "+stamp(len+10),WHITE);
   box(10,166,142,3,0xff354654);
   if(len>0)box(10,166,Math.min(142,142*elapsed/len),3,SEA);
  }
  static final Cast[] yearbook={Cast.OKIE,Cast.JIALE,Cast.WAN,Cast.XIAO};
  int profile;
  void contact(int line,Cast face,String title,int action){
   int top=36+line*23;
   int ink=face==null?GRAY:face.color;
   btn(33,top,119,21,title,action,ink);
   if(face==null){
    box(10,top,21,21,0xff223a4e);
    middle(g,title.substring(0,1),x+20,y+top+6,ink);
   }else{
    box(10,top,21,21,mx>=10&&mx<31&&my>=top&&my<top+21?WHITE:ink);
    face.draw(g,x+11,y+top+1,19);
    buttons.add(new Hit(x+10,y+top,21,21,-120-face.ordinal()));
   }
  }
  void profile(CompoundTag t){
   Cast who=yearbook[profile];
   int c=who.color;
   box(10,36,142,86,0xff213649);
   box(10,36,142,2,c);
   who.draw(g,x+15,y+43,52);
   text(73,45,who.name,c);
   String job=switch(who){
    case OKIE->"美国风味人";
    case JIALE->"五缺一发起人";
    case WAN->"历史课同桌";
    case XIAO->"夜校领奏";
   };
   text(73,61,job,WHITE);
   text(73,78,switch(who){
    case OKIE->"俄克拉荷马州";
    case JIALE->"借款 "+get(t,"debt");
    case WAN->get(t,"wan")==1?"同组作证":"钟楼教室";
    case XIAO->"BLUE SEVEN";
   },GRAY);
   text(15,105,switch(who){
    case OKIE->"天津 → 俄州  /  325 室";
    case JIALE->get(t,"grill")==8?"那份留着。周四我来。":"别让他一个人点两份。";
    case WAN->"我举的是手，又不是白旗。";
    case XIAO->get(t,"grill")==7?"汉堡收到了，给你留了座。":"听见空拍，别急着补上。";
   },WHITE);
   int index=0;
   for(Cast p:yearbook){
    int left=10+36*index++;
    box(left,125,34,26,p==who?c:0xff203447);
    p.draw(g,x+left+6,y+127,22);
    buttons.add(new Hit(x+left,y+125,34,26,-120-p.ordinal()));
   }
   btn(10,154,142,19,switch(who){
    case OKIE->"学生证 · 66 号洋葱堡";
    case JIALE->"打开钱包";
    case WAN->"约自习";
    case XIAO->"去听演出";
   },switch(who){case OKIE->1160;case JIALE->-2;case WAN->902;case XIAO->903;},c);
  }
  // Journal comes from the shared checkpoint, never from a subtitle timer.
  static String recap(CompoundTag t){
   int q=get(t,"q"),s=get(t,"sub"),n=get(t,"night");
   if(n==21)return "嘉乐的包裹被扣在零号冷库。先打掉紫台哨兵，封箱员的盾才会消失。";
   if(n==12)return "你欠嘉乐三百块。他把超市夜班让给了你。先修好冷柜，交班后去钟楼查签到表。";
   if(n==13)return "嘉乐听过你第一场演出。把掌声关掉，留下人声和电话，听清那晚他说了什么。";
   if(n==14)return "签到表和回信上都有你的名字。去发件箱核对时间，找出哪句是机器代发的。";
   if(n==18)return "嘉乐把一封没寄到的信留在了零号线。按顺序到三站换乘，最后取信。";
   if(n==19)return "嘉乐想知道你还记不记得自己做过的事。先听留言，再选符合当时经历的一边。";
   if(n==15)return "嘉乐接了电话。按他说的顺序走到对应座位，这次让他听到你自己的回答。";
   if(q<=2)return "你跟朋友说马上到，人却上了天津飞俄州的航班。落地后找梅，去蓝箱翻翻旧志愿表。";
   if(q<=6)return "七年前，嘉乐借你三百块去天津职业学院报到。今天你到了俄州读书，欠款也跟着来了。";
   if(q<=10)return "嘉乐在等你打国服。普通线路连不上，再试试你俩在天津读书时用过的专线。";
   if(q<=14)return "旧校园网一接通，整条街就断电了。冰箱上那张合影背后写着合闸顺序。";
   if(q==15)return "离校七年，你昨天竟然还签了到。先读手机里的信，拿工牌替嘉乐值班。";
   if(q==16){
    if(get(t,"cleared12")==0)return "嘉乐把超市夜班让给你赚还款的钱。去手机地图续班，交班后再查签到记录。";
    if(s<6)return "你昨天还在天津，怎么会在俄州上课？钟楼里有一份点名册，万学斌知道是谁签的。";
    if(get(t,"case54")<3)return "万学斌认出了嘉乐的笔迹，可日期对不上。去档案馆拿原卷和值班表对照。";
    if(s==10)return "嘉乐没吃晚饭就去录你的演出。找陈晓生，听听嘉乐那晚录下了什么。";
    return "签到表是补印的。原卷背面有订桌单。去曹记帮忙上菜，问问嘉乐那晚来没来。";
   }
   if(q==17)return "陈晓生收着老演出的原带。跟他合奏完，进后台找嘉乐被掌声盖住的那句话。";
   if(q<=20)return "嘉乐把录音带寄进了曹记的冷链。向夏出示工牌，再找小周查活蚝箱的运单。";
   if(q==21)return "录音里嘉乐说，他怕你为了三百块躲他。去东岸吊起蓝箱，把里面的汇款单拿给刘长根。";
   if(q==22)return "旧校园网替你回了七年的「马上到」。刘长根要你说出最先报告故障的人。";
   if(q==23)return get(t,"fare54")==1?"信拿回来了。回公寓站修好线路，才有机会亲口回答嘉乐。":"嘉乐报告过自动回复的故障。去东岸坐零号线，取回那封退信。";
   if(q==24)return "先躲五次红线，再按提示接通两端、记位、追光、回中。失误只重做当前修复。";
   if(q==25)return "线路修好了。回去翻合影，想想那晚嘉乐到底在等一局游戏，还是等你一起吃饭。";
   if(q==26)return "现在你能亲自回消息了。坐到电脑前，决定这次怎么答复嘉乐。";
   return get(t,"finished")==1?"六号桌的故事已经结束。你还可以回城探访朋友，或者从夜班页开始下一周目。":"周四的约还算数。去机场站旁的曹记生蚝，亲自到六号桌赴约。";
  }
  void row(int n,String s,int a){btn(10,36+19*n,142,17,s,a,n%2==0?SEA:WHITE);}
  void pair(int n,String a,int i,String b,int j){btn(10,36+19*n,69,17,a,i,WHITE);btn(82,36+19*n,70,17,b,j,SEA);}
  void icon(int n,String s){
   int a=10+(n%3)*48,b=39+(n/3)*34,c=new int[]{SEA,GOLD,PINK,0xffa9bfff}[n%4];
   boolean over=mx>=a&&mx<a+46&&my>=b&&my<b+32;
   box(a,b,46,32,over?0xff43647a:0xff1a3044);
   String[] bits={"01110111111111101000","01110101011111110001","01010111110101001010","11111101011111100100","01100100101111001001","11111100011010111111","00111001010010111000","01110101011111101110","11011111110111000100","01110110111111111011","00100011101111100100","11111100011000111111"};
   for(int i=0;i<20;i++)if(bits[n].charAt(i)=='1')box(a+16+(i%5)*3,b+4+i/5*3,3,3,c);
   middle(g,s,x+a+23,y+b+20,WHITE);buttons.add(new Hit(a+x,b+y,46,32,-n-1));
  }
  @Override public void m_88315_(GuiGraphics gr,int m,int v,float dt){
   var t=state();if(t==null){m_7379_();return;}
   g=gr;buttons.clear();int w=f_96543_,h=f_96544_;
   x=Math.max(0,Math.min(w-162,(w-162)/2+ox));y=Math.max(0,Math.min(h-202,(h-202)/2+oy));mx=m-x;my=v-y;
   rect(g,0,0,w,h,0x7705111d);box(0,3,162,196,0xff59768a);box(3,0,156,202,0xff59768a);box(2,4,158,194,INK);box(5,2,152,198,INK);
   text(10,8,"15:27",WHITE);box(62,7,38,6,0xff05090d);text(118,8,"AF  5G",SEA);
   String[] names={"潮汐港","消息","钱包","地图","日程","委托","相机","音乐","联系人","同行","公寓","设置","夜班","同学录","事情经过"};
   text(10,22,names[page],GOLD);text(89,22,cut("余额 "+get(t,"cash"),63),GRAY);
   int n=get(t,"night"),q=get(t,"q"),fin=get(t,"finished");
   switch(page){
    case 0->{for(int i=0;i<12;i++)icon(i,names[i+1]);}
    case 1->{
     if(q==15){
      text(10,40,"曹子  /  门口捡到的信",GOLD);
      text(10,58,"天津职业学院 · 档案复核",WHITE);
      text(10,72,"离校七年，昨天还在签到？",WHITE);
      Cast.JIALE.draw(g,x+10,y+87,18);text(33,93,"陈嘉乐",SEA);
      text(10,110,"当年借你的三百，先别急。",WHITE);
      text(10,124,"拿信里的工牌，替我值夜班。",WHITE);
      row(6,"收下工牌 · 全队去超市",1110);
      break;
     }
     var log=t.m_128437_("history",8);int idx=offset*4;
     for(int i=0;i<4&&idx+i<log.size();i++){
      String s=log.m_128778_(idx+i);
      Cast sender=Cast.author(s);
      if(sender!=null){
       sender.draw(g,x+10,y+36+28*i,21);
       s=sender.name+"  "+s.substring(s.indexOf("  ")+2);
      }
      int left=sender==null?11:35,room=151-left;
      String head=cut(s,room);
      text(left,36+28*i,head,sender!=null?sender.color:i%2==0?SEA:GOLD);
      String rest=s.substring(head.length());
      text(left,47+28*i,width(rest)>room?cut(rest,room-10)+"…":rest,WHITE);
     }
     if(log.isEmpty())text(10,42,"还没有新消息",GRAY);
     pair(6,"更新",-101,"更早",-102);
    }
    case 2->{
     text(10,39,"嘉乐  "+get(t,"debt")+"    已还 "+get(t,"paid"),WHITE);
     text(10,55,"旅行  "+get(t,"loan")+"    信用 "+get(t,"credit"),SEA);
     pair(2,"还 100",103,"结清嘉乐",104);pair(3,"旅行还 60",530,"查流水",209);
     pair(4,"下个月",105,"讲历史",106);row(5,"转给最近队友 25",905);
     text(10,154,"收入 "+get(t,"earn")+"  支出 "+get(t,"spent"),GRAY);
    }
    case 3->{atlas(g,x+10,y+36,142,t);
     if(n==12){
      text(10,114,goal(t),SEA);
      text(10,128,get(t,"receipt60")==1?"19:27 取餐，提前一分钟存":"橙色标记是保温柜",WHITE);
      pair(6,"回入口",410,"全队回城",411);break;
     }
     if(q==16&&n==0&&get(t,"cleared12")==0){row(4,"返回夜班超市",712);row(5,"回到安全点",2);break;}
     pair(4,"机场",7,"公寓",8);pair(5,"档案馆",800,"合奏厅",801);pair(6,"货场",802,"地铁",803);}
    case 4->{text(10,40,"约定倒计时 "+(get(t,"clock")/20)+" 秒",WHITE);row(1,"日程详情",102);pair(2,"马上到",110,"在路上",111);pair(3,"刚出门",112,"快了",113);pair(4,"今天有事",114,"下次一定",115);row(5,"查看来电与邀请",900);}
    case 14->{
     text(10,40,"上回说到",GOLD);
     var summary=Stage.wrap(recap(t),138);
     for(int i=0;i<Math.min(7,summary.size());i++)text(10,55+i*12,summary.get(i),WHITE);
     text(10,141,cut(goal(t),140),SEA);
     pair(6,"返回委托",-5,"打开地图",-3);
    }
    case 5->{text(10,40,cut(goal(t),141),SEA);
     if(archive(t)){
      text(10,60,"东岸档案馆  /  代签记录",GOLD);
      text(10,80,get(t,"seal54")==1?"5.07   原卷压痕":"西   原卷待查",WHITE);
      text(10,96,get(t,"print54")==1?"5.08   系统补印":"东   排班待查",WHITE);
      text(10,114,get(t,"case54")==2?"铜门已开，取回原件。":"N 查看馆内平面图",SEA);
      row(4,"事情经过",-14);row(5,"叫车去档案馆",800);row(6,"返回安全点",2);break;
     }
     row(1,"当前任务",1);pair(2,"事情经过",-14,"更多入口",900);row(3,"东岸委托",805);row(4,"返回安全点",n>0?410:2);if(n>0)row(5,"离开当前场景",411);if(q==0&&get(t,"ready")==1)row(5,"回复：马上到",100);if(q==15)row(5,"读取门外的信",-1);if(fin==1)row(6,"已解锁结局",601);}
    case 6->{text(10,45,"关闭终端后拍摄当前画面",WHITE);text(10,61,"保存到 screenshots",GRAY);row(2,"拍照并尝试地标打卡",-103);row(3,"取景册 "+get(t,"album")+" / 5",741);if(q>=13)row(4,"七年前 · 冰箱上的合影",-106);}
    case 7->{
     int current=get(t,"cue");
     for(int i=0;i<trackActions.length;i++){
      int col=i%2;
      btn(10+72*col,36+19*(i/2),69+col,17,tracks[i+1],trackActions[i],current==i+1?GOLD:col==0?WHITE:SEA);
     }
     pair(5,"停止",82,get(t,"quiet")==1?"自动关":"自动开",83);
     playback(t);
    }
    case 8->{
     contact(0,Cast.OKIE,"Okie · 我的学生证",-120-Cast.OKIE.ordinal());
     contact(1,Cast.JIALE,"陈嘉乐 · 共同记忆 "+get(t,"trust"),4);
     contact(2,null,"曹子 · 耐心 "+get(t,"patience"),901);
     contact(3,Cast.WAN,"万学斌 · 约自习",902);
     contact(4,Cast.XIAO,"陈晓生 · 演出",903);
     contact(5,null,"小瑶绪 · 账单",101);
    }
    case 13->profile(t);
    case 9->{row(0,"送最近队友 25",905);row(1,"送最近队友一条鱼",906);row(2,"邀请最近队友换位",907);row(3,"同意换位",908);row(4,"拒绝换位",909);text(10,143,"近距离有效，换位需双方同意",GRAY);}
    case 10->{row(0,"回公寓站",804);row(1,"查看购房与装修",910);row(2,"桌面程序",911);row(3,"个人收支",209);if(fin==1)row(4,"结局后生活",602);}
    case 11->{row(0,map?"隐藏小地图":"显示小地图",-104);row(1,full?"逐字对白":"整句对白",-105);row(2,"关闭手机",-99);pair(3,"自由视角",915,"跟随运镜",916);text(10,120,"M 手机   N 地图   V 字幕",GRAY);text(10,137,"拖动顶栏可移动窗口",WHITE);}
    case 12->{if(n==21){row(0,"返回蓝灯",410);row(1,"全队撤回城市",411);text(10,91,"蓝灯每 13 秒充能",SEA);text(10,111,"手持盾按 F 装入副手",WHITE);text(10,131,"右键举盾 · 离开红圈",GOLD);}else if(n>0){row(0,"返回入口",410);row(1,"回到城市",411);}else if(q==16||fin==1){pair(0,"旧网吧",401,"博物馆",402);pair(1,"地窖",403,"午夜机场",404);row(2,"北海道没有回程票",405);pair(3,"夜市",716,"游乐厅",717);if(fin==0)row(4,"零号冷库 · PvE",1090);if(fin==1){pair(4,"北环线",600,"冷库 PvE",1090);row(5,"提议下一周目",603);row(6,"回声放映室",960);}}else{row(0,"当前可玩活动",900);}}
   }
   btn(10,179,69,15,page==0?"关闭":page==13?"联系人":"主屏",page==0?-99:page==13?-8:-100,GRAY);btn(82,179,70,15,q==15?"门外的信":"快捷菜单",q==15?-1:900,SEA);
  }
  @Override public boolean m_6375_(double a,double b,int mouse){
   if(mouse!=0)return false;
   for(Hit hit:buttons)if(a>=hit.x&&a<hit.x+hit.w&&b>=hit.y&&b<hit.y+hit.h){
    int id=hit.action;
    if(page==7&&id>0&&id!=900){
     var t=state();
     if(t!=null&&id!=82&&id!=83&&(get(t,"night")>0||get(t,"q")==24))Stage.notice("场景音乐优先 · 可停止播放");
     else send(id);
     return true;
    }
    if(id<=-120&&id>=-123){
     for(int i=0;i<yearbook.length;i++)if(yearbook[i].ordinal()==-120-id)profile=i;
     page=13;return true;
    }
    if(id==-99)m_7379_();else if(id==-100){page=0;offset=0;}else if(id==-101)offset=Math.max(0,offset-1);
    else if(id==-102){var t=state();if(t!=null&&t.m_128437_("history",8).size()>4*(offset+1))offset++;}
    else if(id==911&&atDesk()&&get(state(),"q")>=8){mc().m_91152_(new Desk());}else if(id==-103){m_7379_();shutter=4;}else if(id==-104)map=!map;else if(id==-105)full=!full;
    else if(id==-106){if(state()!=null&&get(state(),"q")>=13)mc().m_91152_(new Keepsake(true));}
    else if(id<0)page=-id;else{m_7379_();send(id);}return true;
   }
   if(b-y<32&&b>=y&&a>=x&&a<x+162){dragging=true;dragX=(int)a;dragY=(int)b;return true;}return false;
  }
  @Override public boolean m_7979_(double a,double b,int key,double dx,double dy){if(!dragging)return false;ox+=(int)a-dragX;oy+=(int)b-dragY;dragX=(int)a;dragY=(int)b;return true;}
  @Override public boolean m_6348_(double a,double b,int key){dragging=false;return true;}
 }
}
