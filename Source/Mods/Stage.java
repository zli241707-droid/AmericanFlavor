package af.pocket;

import static af.pocket.Pocket.*;
import java.util.*;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.network.chat.Component;
import net.minecraftforge.client.event.ViewportEvent;
import net.minecraftforge.client.event.RenderGuiEvent;
import net.minecraftforge.client.event.InputEvent;
import net.minecraftforge.event.TickEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod;
import net.minecraftforge.api.distmarker.Dist;

@Mod.EventBusSubscriber(modid="afpocket",value=Dist.CLIENT)
public final class Stage {
 record Option(int id,String label){}
 record Card(int id,int q,int room,String who,String text,List<Option> actions,boolean voice,String context,boolean actor){
  Card(int id,int q,int room,String who,String text,List<Option> actions,boolean voice){
   this(id,q,room,who,text,actions,voice,"",voice);
  }
  String heading(){return context.isEmpty()?who:who+" · "+context;}
  String readKey(){return heading()+"\n"+text;}
 }
 record Hit(int x,int y,int w,int h,int id){}
 static final ArrayList<Card> log=new ArrayList<>(), choices=new ArrayList<>();
 static final Deque<Card> queue=new ArrayDeque<>();
 static final Set<String> seen=new HashSet<>();
 static int priority(Card c){
  int n=c.actions.get(0).id;
  if(n==100||n==327||n==63||n==52||n==51||n>=712&&n<=715||n==604)return 4;
  if(n==915||n==80||n==740||n==800||n==101||n==401||n==405||n==716)return 0;
  return c.voice?3:2;
 }
 static Object world;
 static int creditsAt=-1,previousFinish=-1;
 static final String[] endings={"转账框","重装游戏","门口的灯","这次我到了","第三声敲门"};
 static boolean credits(){return creditsAt>=0 && clock>=creditsAt && clock<creditsAt+236;}
 static void roll(GuiGraphics g,int w,int h,CompoundTag t){
  int t0=clock-creditsAt;
  int shade=Math.min(242,Math.min(t0,236-t0)*16);
  rect(g,0,0,w,h,(shade<<24)|0x09121d);
  if(shade<160)return;
  int id=Math.max(0,Math.min(4,get(t,"curtain60")));
  String[] lines={"AMERICAN FLAVOR","爱只在300ms后作数","",endings[id],"","故事与制作   /   American Flavor","鸣谢   /   今晚愿意赴约的你","主题曲   /   爱在痛苦后作数","音乐   /   sctemtwave   ·   0000","","结局图章   "+get(t,"album60")+" / 6","回到曹记，右键门边的蓝伞。"};
  int y=(int)(h*.8-(t0-10)*(h*.55+160)/216.);
  for(int i=0;i<lines.length;i++,y+=19)if(y>12&&y<h-27)
   middle(g,lines[i],w/2,y,i==0||i==3?GOLD:i==1||i>9?SEA:WHITE);
  label(g,"Enter 跳过",w-65,h-16,GRAY);
 }
 static int serial,epoch=-1,clock,start,scene=-1,room=-1,lastChoice,toastEnd;
 static Card active;
 static String toast="";
 static boolean pending,auto=true,finish,wasOpen;
 static final int BG=0xf2111c29,PANEL=0xf5203446;
 static Card decode(CompoundTag tag){
  String s=tag.m_128461_("body").replace('↵','\n');
  for(int i=0;i<24;i++){
   String k="v"+i;
   if(!s.contains("{"+k+"}"))break;
   String value=tag.m_128461_(k);
   if(value.isEmpty())value=""+get(tag,k);
   s=s.replace("{"+k+"}",value);
  }
  String speaker=tag.m_128461_("speaker").strip();
  String name=speaker.isEmpty()?tag.m_128461_("label").strip():speaker;
  var a=tag.m_128437_("buttons",10);
  List<Option> opts=new ArrayList<>();
  for(int i=0;i<a.size();i++){var o=a.m_128728_(i);int id=get(o,"id");if(id>0&&id<10000)opts.add(new Option(id,o.m_128461_("name")));}
  if(name.isEmpty())name=opts.isEmpty()?"旁白":"选择";
  return new Card(get(tag,"id"),get(tag,"scene"),get(tag,"room"),name,s,opts,
   get(tag,"voice")==1||!speaker.isEmpty(),tag.m_128461_("context"),!speaker.isEmpty());
 }
 static List<String> wrap(String s,int w){
  List<String> result=new ArrayList<>();
  for(String line:s.split("\n")){
   while(!line.isEmpty()){
    String part=cut(line,w);
    if(part.isEmpty())break;
    result.add(part);line=line.substring(part.length());
   }
  }
  return result;
 }
 static int tint(Card c){Cast who=c.actor?Cast.speaker(c.who):null;if(who!=null)return who.color;return switch(c.who){case "刘长根"->0xffa3dda4;case "万学斌"->PINK;case "曹子","唐叔","小周"->GOLD;case "陈嘉乐","小瑶绪"->SEA;default->0xffbad0ff;};}
 static void reset(){
  creditsAt=previousFinish=-1;serial=0;scene=-1;room=-1;clock=0;toastEnd=0;active=null;pending=false;epoch=-1;choices.clear();queue.clear();log.clear();seen.clear();
 }
 static void notice(String s){toast=s;toastEnd=clock+56;}
 static int generation=-1,lastArrival=-100;
 static void boundary(int q,int n){
  active=null;queue.clear();choices.clear();pending=false;toastEnd=0;
  scene=q;room=n;lastArrival=-100;lastChoice=-100;
 }
 static boolean same(Card a,Card b){
  return a!=null&&a.q==b.q&&a.room==b.room&&a.heading().equals(b.heading())&&a.text.equals(b.text);
 }
 static int visible(){
  if(active==null)return 0;
  return finish||Pocket.full?active.text.length():Math.min(active.text.length(),2*(clock-start+1));
 }
 static void playNext(){
  if(active!=null&&auto&&clock-start>=Math.max(32,Math.min(100,20+active.text.length()))){
   seen.add(active.readKey());active=null;
  }
  if(active==null&&!queue.isEmpty()){active=queue.removeFirst();start=clock;finish=false;}
 }
 static void receive(Card c){
  if(c.id<=serial)return;
  serial=c.id;
  boolean current=c.q==scene&&c.room==room;
  if(current&&c.actions.isEmpty()){
   if(same(active,c))return;
   for(Card queued:queue)if(same(queued,c))return;
   if(clock-lastArrival<=6&&!log.isEmpty()&&same(log.get(log.size()-1),c))return;
  }
  lastArrival=clock;
  log.add(c);if(log.size()>150)log.remove(0);
  if(!current)return;
  if(!c.actions.isEmpty()){
   // A device or choice must not inherit an unrelated actor's name or line.
   active=null;queue.clear();
   if(clock-lastChoice>3&&!(mc().f_91080_ instanceof Dialog))choices.clear();
   var buttons=c.actions;choices.removeIf(p->p.actions.equals(buttons));
   choices.add(c);choices.sort(Comparator.comparingInt(Stage::priority));lastChoice=clock;
   if(!(mc().f_91080_ instanceof Pocket.Desk)&&!(mc().f_91080_ instanceof Pocket.Phone))pending=true;
   else notice("R  查看新选项");
   return;
  }
  if(c.text.isEmpty())return;
  if(c.text.startsWith("✦")||c.text.startsWith("◆")){notice(c.text);return;}
  if(!c.voice){
   if((active!=null&&active.voice)||!queue.isEmpty()||pending){notice(c.text);return;}
   active=null;
  }else if(active!=null&&!active.voice)active=null;
  // Keep a short exchange. Earlier lines remain available via L.
  if(queue.size()>=2){active=null;queue.removeFirst();}
  queue.addLast(c);
 }
 static void open(boolean history){if(state()!=null)mc().m_91152_(new Dialog(history));}
 @SubscribeEvent public static void input(InputEvent.Key e){
  if(e.getAction()!=1||mc().f_91080_!=null||state()==null)return;
  if(creditsAt>=0 && (e.getKey()==257||e.getKey()==335||e.getKey()==75)){creditsAt=-1;return;}
  switch(e.getKey()){
   case 88 -> hidden=true;
   case 82 -> {if(choices.isEmpty())notice("暂无选项 · 右键人物或物件");else open(false);}
   case 76 -> open(true);
   case 74 -> {auto=!auto;notice(auto?"自动播放":"手动 · 按 Enter 继续");}
   case 257,335 -> advance();
   case 75 -> {if(active!=null&&seen.contains(active.readKey()))active=null;}
  }
 }
 static void advance(){
  if(active==null)return;
  if(visible()<active.text.length()){finish=true;return;}
  seen.add(active.readKey());active=null;
 }
 @SubscribeEvent public static void tick(TickEvent.ClientTickEvent e){
  if(e.phase!=TickEvent.Phase.END)return;
  if(world!=mc().f_91073_){reset();world=mc().f_91073_;cutId=-1;}
  var t=state();if(t==null)return;
  if(get(t,"epoch")!=epoch||get(t,"story56")!=generation){reset();epoch=get(t,"epoch");generation=get(t,"story56");}
  clock++;shot(t);
  int q=get(t,"q"),n=get(t,"night");
  int finished=get(t,"finished");
  if(q==27&&finished==1&&previousFinish==0)creditsAt=clock+80;
  if(q!=27||n!=0||get(t,"rejoin60")>0||clock>=creditsAt+236)creditsAt=-1;
  previousFinish=finished;
  if(scene!=q||room!=n){
   boundary(q,n);
   if(mc().f_91080_ instanceof Dialog d&&!d.history)d.m_7379_();
  }
  var a=t.m_128437_("panels",10);
  for(int i=a.size()-1;i>=0;i--){var c=a.m_128728_(i);if(get(c,"id")>serial)receive(decode(c));}
  if(rehearsal(t)&&choices.removeIf(card->card.actions.stream().anyMatch(o->o.id>=41&&o.id<=43))&&choices.isEmpty()){
   pending=false;if(mc().f_91080_ instanceof Dialog d&&!d.history)d.m_7379_();
  }
  if(q==16&&n==0&&choices.removeIf(card->card.actions.stream().anyMatch(o->
      o.id>=123&&o.id<=127&&get(t,"sub")!=1||(o.id==130||o.id==131)&&get(t,"sub")!=2))
      &&choices.isEmpty()){
   pending=false;if(mc().f_91080_ instanceof Dialog d&&!d.history)d.m_7379_();
  }
  // Desk and panel data can arrive in either order in the same tick.
  // Keep the projected menus on R, don't make Esc open them a second time.
  if(mc().f_91080_ instanceof Pocket.Desk&&n==0&&q>=8&&q<=10)pending=false;
  if(mc().f_91080_==null&&(!pending||get(t,"cinema")!=0))playNext();
  else if(active!=null)start++;
  if(pending&&!choices.isEmpty()&&mc().f_91080_==null&&clock-lastChoice>=1&&get(t,"cinema")==0){pending=false;open(false);}
  if(mc().f_91080_ instanceof Dialog d&&!d.history)pending=false;
 }
 static void portrait(GuiGraphics g,int x,int y,Card c){
  int tone=tint(c),hair=c.who.equals("曹子")?0xff713c32:0xff16233b;
  rect(g,x,y,29,29,0xff315064);
  Cast who=c.actor?Cast.speaker(c.who):null;
  if(who!=null){who.draw(g,x+1,y+1,27);return;}
  if(!c.actor){
   rect(g,x+6,y+6,17,16,tone);rect(g,x+8,y+8,13,12,BG);
   for(int i=0;i<3;i++)rect(g,x+10,y+10+i*3,i==2?5:9,1,tone);
   return;
  }
  rect(g,x+3,y+21,23,8,tone);
  rect(g,x+7,y+5,15,16,0xffffc49f);rect(g,x+5,y+3,19,6,hair);rect(g,x+5,y+6,3,9,hair);
  rect(g,x+20,y+5,4,7,hair);rect(g,x+14,y+8,5,2,hair);
  int lid=clock%73<3?1:3;
  rect(g,x+10,y+12,2,lid,INK);rect(g,x+17,y+12,2,lid,INK);
  if(c.who.equals("曹子"))rect(g,x+5,y+2,19,4,WHITE);
  if(c.who.equals("刘长根")){
   rect(g,x+5,y+3,19,5,0xff506776);rect(g,x+3,y+7,21,2,INK);
   rect(g,x+13,y+4,3,2,GOLD);rect(g,x+18,y+23,5,3,WHITE);
  }
  rect(g,x+13,y+17,4,active==c&&visible()<c.text.length()&&clock%6<3?2:1,0xff904334);
 }
 static void caption(GuiGraphics g,int width,int bottom){
  if(active==null)return;
  int w=Math.min(332,width-14),x=(width-w)/2;
  String s=active.text;
  s=s.substring(0,visible());
  var lines=wrap(s,w-54);
  int y=bottom-49;
  rect(g,x,y,w,48,0xe7101927);rect(g,x,y,2,48,tint(active));portrait(g,x+7,y+9,active);
  label(g,active.heading(),x+43,y+5,tint(active));label(g,auto?"J  手动":"Enter  继续",x+w-66,y+5,GRAY);
  int first=Math.max(0,lines.size()-2);
  for(int i=first;i<lines.size();i++)label(g,lines.get(i),x+43,y+19+(i-first)*12,WHITE);
 }
 @SubscribeEvent public static void overlay(RenderGuiEvent.Post e){
  if(state()==null||mc().f_91080_!=null||Pocket.shutter>0)return;
  GuiGraphics g=e.getGuiGraphics();int w=g.m_280182_(),h=g.m_280206_();
  if(credits()){roll(g,w,h,state());return;}
  bars(g,w,h);caption(g,w,h-51);
  if(clock<toastEnd&&get(state(),"cinema")==0){String line=cut(toast,Math.min(w-24,247));rect(g,6,25,width(line)+12,18,BG);label(g,line,12,30,GOLD);}
  if(!choices.isEmpty())label(g,scene>=8&&scene<=10&&room==0&&Pocket.atDesk()?"B  电脑   /   R  更多":"R  选项",8,h-17,SEA);
 }
 static int cutId=-1;
 static long started;
 static CompoundTag focus;
 static boolean hidden;
 static double duration(){return (System.nanoTime()-started)/1e9;}
 static void shot(CompoundTag t){
  if(cutId==get(t,"cut56"))return;
  cutId=get(t,"cut56");focus=t.m_128469_("focus");started=System.nanoTime();hidden=false;
 }
 static double blend(){
  if(hidden||focus==null||cutId<=0||mc().f_91080_!=null)return 0;
  double u=duration()/2.8;
  if(u>=1||u<0)return 0;
  var t=state();
  if(t==null||get(t,"free")==1||get(t,"cinema")!=0)return 0;
  return Math.pow(Math.sin(Math.PI*u),1.4);
 }
 static void bars(GuiGraphics g,int w,int h){
  double a=blend();if(a<=.01)return;
  int b=(int)(a*h*.075);
  rect(g,0,0,w,b,INK);rect(g,0,h-b,w,b,INK);
  if(b>9)label(g,"AF    /    "+focus.m_128461_("name"),9,(b-8)/2,SEA);
 }
 static double aim(String axis,double f){return .5+get(focus,"a"+axis)*(1-f)+get(focus,"b"+axis)*f;}
 static double cap(double x,double k){return Math.max(-k,Math.min(k,x));}
 @SubscribeEvent public static void angles(ViewportEvent.ComputeCameraAngles e){
  double a=blend();if(a==0)return;
  var p=mc().f_91074_;var t=state();
  if(p==null||t==null||get(t,"exam")>0||get(t,"q")==24||get(t,"race")>0||get(t,"night")==10||get(t,"night")==18)return;
  double u=Math.min(1,duration()/2.8);u=u*u*(3-2*u);
  double x=aim("x",u)-p.m_20185_(),y=aim("y",u)-p.m_20186_()-1.62,z=aim("z",u)-p.m_20189_();
  double d=Math.hypot(x,z);
  if(d<.9||d>23||Math.abs(y)>10)return;
  double yaw=Math.IEEEremainder(Math.toDegrees(Math.atan2(-x,z))-e.getYaw(),360);
  double pitch=-Math.toDegrees(Math.atan2(y,d))-e.getPitch();
  e.setYaw((float)(e.getYaw()+cap(yaw,22)*a));
  e.setPitch((float)(e.getPitch()+cap(pitch,11)*a));
 }


 static double lens(){
  var t=state();
  if(t==null||get(t,"free")==1||mc().f_91080_!=null)return 0;
  if(get(t,"cinema")==1)return 1;
  if(active==null||!active.voice||get(t,"exam")>0||get(t,"q")==24||get(t,"night")>0)return 0;
  return Math.max(0,Math.min(1,Math.min((clock-start)/10.0,(42-(clock-start))/12.0)))*.42;
 }
 @SubscribeEvent public static void focus(ViewportEvent.ComputeFov e){
  double f=Math.max(lens(),blend());if(f>0)e.setFOV(e.getFOV()*(1-.085*f));
 }
 static final class Dialog extends Screen {
  final boolean history;int index,top,selected;
  int mouseX=-1,mouseY=-1;
  final List<Hit> hit=new ArrayList<>();
  Dialog(boolean h){super(Component.m_237113_(h?"回看":"对话"));history=h;}
  @Override public boolean m_7043_(){return false;}
  List<Card> list(){return history?log:choices;}
  Card current(){var a=list();if(a.isEmpty())return null;index=Math.max(0,Math.min(index,a.size()-1));return a.get(a.size()-1-index);}
  boolean radio(Card c){
   return !history&&c!=null&&c.actions.size()==12&&c.actions.get(0).id==81&&c.actions.get(11).id==83;
  }
  boolean application(Card c){
   if(history||c==null||c.q!=2||c.room!=0)return false;
   return c.actions.stream().map(Option::id).toList().equals(List.of(1180,1181,1182,1183))
       ||c.actions.stream().map(Option::id).toList().equals(List.of(1184,1185));
  }
  void applicationPanel(GuiGraphics g,Card c,int x,int w,int h,int mx,int my){
   boolean first=c.actions.size()==4;
   int count=c.actions.size()-1;
   int y=h-160, top=y+61;
   rect(g,x,y,w,153,BG);rect(g,x,y,w,2,first?GOLD:SEA);
   label(g,c.heading(),x+10,y+9,GOLD);
   label(g,first?"1 / 2":"2 / 2",x+w-40,y+9,GRAY);
   var rows=wrap(c.text,w-22);
   for(int i=0;i<Math.min(3,rows.size());i++)label(g,rows.get(i),x+10,y+23+11*i,WHITE);
   int footer=y+127,half=(w-23)/2;
   selected=Math.max(0,Math.min(count,selected));
   if(mx!=mouseX||my!=mouseY){
    mouseX=mx;mouseY=my;
    if(mx>=x+9&&mx<x+w-9&&my>=top&&my<top+count*21&&(my-top)%21<18)selected=(my-top)/21;
    if(mx>=x+14+half&&mx<x+14+2*half&&my>=footer&&my<footer+18)selected=count;
   }
   for(int i=0;i<count;i++){
    Option o=c.actions.get(i);
    button(x+9,top+21*i,w-18,18,o.id,(i+1)+"   "+o.label,selected==i);
   }
   if(!first)middle(g,"点选学校，确认录取",x+w/2,top+33,SEA);
   button(x+9,footer,half,18,-3,"Esc  收起",false);
   button(x+14+half,footer,half,18,c.actions.get(count).id,first?"下一页  →":"←  上一页",selected==count);
  }
  boolean lamps(Card c){
   return !history&&c!=null&&c.q==17&&c.room==0&&c.actions.size()==3&&
     c.actions.get(0).id==41&&c.actions.get(1).id==42&&c.actions.get(2).id==43;
  }
  void turn(int n){index=Math.max(0,Math.min(list().size()-1,index+n));selected=top=0;}
  void click(int id){
   if(id==-1){turn(1);return;}if(id==-2){turn(-1);return;}
   if(id==-3){m_7379_();return;}
   Card c=current();if(history||c==null||c.room!=room||c.q!=scene)return;
   if(!(id==1173&&lamps(c))&&c.actions.stream().noneMatch(o->o.id==id))return;
   choices.remove(c);active=null;queue.clear();pending=false;m_7379_();send(id);
  }
  void button(int a,int b,int w,int h,int id,String s,boolean sel){
   rect(graphics,a,b,w,h,sel?SEA:PANEL);
   middle(graphics,cut(s,w-6),a+w/2,b+(h-8)/2,sel?INK:WHITE);
   hit.add(new Hit(a,b,w,h,id));
  }
  GuiGraphics graphics;
  @Override public void m_88315_(GuiGraphics g,int mx,int my,float dt){
   if(state()==null){m_7379_();return;}
   graphics=g;hit.clear();Card c=current();int w=Math.min(328,f_96543_-14),x=(f_96543_-w)/2,h=f_96544_;
   if(c==null){middle(g,"尚无记录 · Esc 返回",f_96543_/2,h/2,WHITE);return;}
   if(application(c)){applicationPanel(g,c,x,w,h,mx,my);return;}
   var lines=wrap(c.text,w-55);
   int head=28+Math.min(5,Math.max(2,lines.size()))*10,limit=Math.min(7,Math.max(2,(h-head-46)/19)),rows=history?0:Math.min(limit,c.actions.size());
   boolean lamp=lamps(c);
   if(lamp){head+=6;rows=1;limit=3;}
   boolean grid=radio(c)&&w>=270&&h>=head+6*19+35;
   if(grid){rows=6;limit=12;}
   int y=h-head-rows*19-35;
   if(!history&&c.q==25&&c.room==0&&y>=80&&c.actions.stream().anyMatch(o->o.id==61||o.id==62)){
    int l=f_96543_/2-54;
    rect(g,l,y-74,108,68,0xfff6e8ca);
    Keepsake.pair(g,l+6,y-68,32);
   }
   rect(g,x,y,w,h-y-7,BG);rect(g,x,y,w,2,tint(c));portrait(g,x+8,y+10,c);
   label(g,history?"回看   /   "+c.heading():c.heading(),x+44,y+8,tint(c));
   if(lamp){
    int verse=Math.max(0,Math.min(3,get(state(),"verse60")));
    int count=BEATS[verse],done=Math.min(count,get(state(),verse==0?"code":"note60"));
    int span=(w-56)/count;
    for(int i=0;i<count;i++)rect(g,x+44+i*span,y+head-12,span-3,4,i<done?SEA:i==done?GOLD:0xff34485a);
    label(g,(verse+1)+" / 4     "+done+" 拍已接",x+w-107,y+8,GOLD);
   }else if(!history&&get(state(),"q")==16&&get(state(),"exam")>0)
    label(g,timeLeft(state()),x+w-50,y+8,get(state(),"exam")<=100?PINK:GOLD);
   else label(g,""+(list().size()-index)+" / "+list().size(),x+w-50,y+8,GRAY);
   for(int i=0;i<Math.min(5,lines.size());i++)label(g,lines.get(i),x+44,y+20+i*10,WHITE);
   selected=Math.max(0,Math.min(selected,c.actions.size()-1));
   top=Math.max(0,Math.min(top,Math.max(0,c.actions.size()-limit)));
   if(selected<top)top=selected;if(selected>=top+limit)top=selected-limit+1;
   // One focus for Enter, pointer and keyboard. A parked pointer must not
   // undo a keyboard selection, or leave two highlighted answers.
   int columns=lamp?3:grid?2:1,cell=(w-14-2*(columns-1))/columns;
   if(mx!=mouseX||my!=mouseY){
    mouseX=mx;mouseY=my;
    int px=mx-x-7,py=my-y-head;
    if(px>=0&&py>=0&&px/(cell+2)<columns&&px%(cell+2)<cell&&py/19<rows&&py%19<17)
     selected=top+(py/19)*columns+px/(cell+2);
   }
   for(int i=0;i<rows*columns;i++){
    int a=x+7+(i%columns)*(cell+2),b=y+head+(i/columns)*19;
    Option o=c.actions.get(i+top);
    String prefix=!grid?(i+1)+"   ":i<10?((i+1)%10)+"   ":"";
    button(a,b,cell,17,o.id,prefix+o.label,selected==i+top);
    if(lamp)rect(g,a+1,b+1,4,15,LAMP_INK[i]);
   }
   if(lamp){
    int half=(w-16)/2;
    button(x+7,h-29,half,16,1173,"0   重听本轮",false);
    button(x+9+half,h-29,half,16,-3,"Esc   去踩砖",false);
    return;
   }
   int bw=(w-18)/3;
   button(x+6,h-29,bw,16,-1,"← 上一条",false);button(x+9+bw,h-29,bw,16,-2,"下一条 →",false);button(x+12+bw*2,h-29,bw,16,-3,"Esc 返回",false);

   if(!history&&c.actions.size()>limit)label(g,"滚轮查看更多",x,y-10,GOLD);
  }
  @Override public boolean m_6375_(double x,double y,int b){
   if(b!=0)return false;
   for(var item:hit)if(x>=item.x&&x<item.x+item.w&&y>=item.y&&y<item.y+item.h){click(item.id);return true;}
   return false;
  }
  @Override public boolean m_6050_(double x,double y,double delta){
   if(history||current()==null||current().actions.size()<=1)turn(delta>0?1:-1);else selected+=delta>0?-1:1;return true;
  }
  @Override public boolean m_7933_(int k,int scan,int mod){
   if(application(current())&&(k==262||k==263)){
    if(k==262&&current().actions.size()==4)click(1183);
    if(k==263&&current().actions.size()==2)click(1185);
    return true;
   }
   if(lamps(current())){
    if(k==48||k==320){click(1173);return true;}
    if(k==263||k==262){selected=Math.floorMod(selected+(k==263?-1:1),3);return true;}
   }
   if(k==263){turn(1);return true;}if(k==262){turn(-1);return true;}
   if(k==265||k==264){selected+=k==265?-1:1;return true;}
   Card c=current();
   if(!history&&c!=null){
    if(radio(c)&&k>=48&&k<=57){click(c.actions.get(k==48?9:k-49).id);return true;}
    int i=k==257?selected:k>=49&&k<=55?top+k-49:-1;
    if(i>=0&&i<c.actions.size()){click(c.actions.get(i).id);return true;}
   }
   return super.m_7933_(k,scan,mod);
  }
 }
}
