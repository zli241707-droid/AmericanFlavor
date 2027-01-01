package qa;
import java.nio.file.*;
import java.util.*;
import java.util.function.*;
import java.io.*;
import com.mojang.authlib.GameProfile;
import io.netty.channel.*;
import io.netty.channel.embedded.EmbeddedChannel;
public class Smoke extends Parse {
 static boolean solo;
 static Object srv,board,level,func,list;
 static Object join(String id)throws Exception{
  Object player=call(list,"e",new GameProfile(UUID.nameUUIDFromBytes(id.getBytes()),id));
  Object connection=call("sd","new",field("up","a"));
  EmbeddedChannel channel=new EmbeddedChannel((ChannelHandler)connection);
  call(list,"a",connection,player); return player;
 }
 static int score(String key)throws Exception{
  return (int)call(call(board,"c",key,Objects.requireNonNull(call(board,"d","af"))),"b");
 }
 static int personal(String player,String key)throws Exception{
  return (int)call(call(board,"c",player,Objects.requireNonNull(call(board,"d","af_"+key))),"b");
 }
 static void tick(int n)throws Exception{
  for(int i=0;i<n;i++)call(srv,"b",(BooleanSupplier)()->false);
  System.out.println("Q="+score("#q")+" t="+score("#t")+" ready="+score("#ready"));
 }
 static Object mode(Object p)throws Exception{
  Object m=cls("aig").getField("e").get(p);
  if(!call(m,"b").equals(field("cmj","c")))throw new AssertionError("Expected adventure");
  return m;
 }
 static void phone(Object p)throws Exception{
  System.out.println("phone using "+call(p,"eO"));
  call(mode(p),"a",p,level,call(p,"eO"),field("bdw","a"));tick(2);
 }
 static void move(Object p,double x,double z)throws Exception{
  cls("bfj").getMethod("e",double.class,double.class,double.class).invoke(p,x,64.0,z);
 }
 static void click(Object p,String name)throws Exception{
  for(Object e:(Iterable<?>)call(level,"y"))if(((Set<?>)call(e,"ag")).contains(name.startsWith("af53") || name.startsWith("e54") ? name : "af_"+name)){
   cls("bfj").getMethod("e",double.class,double.class,double.class).invoke(p,(double)call(e,"dn"),(double)call(e,"dp"),(double)call(e,"dt")+1.5);
   System.out.println("click "+name);call(cls("aig").getField("c").get(p),"a",call("zt","a",e,false,field("bdw","a"))); tick(2); return;
  }
  throw new AssertionError("missing "+name);
 }
 static void pick(Object p,int n)throws Exception{
  Object r=call(call(srv,"aC"),"a",call(p,"da"),"trigger af_pick set "+n);
  System.out.println("trigger "+n+" => "+r);tick(2);
 }
 static void check(int q)throws Exception{
  if(score("#q")!=q)throw new AssertionError("expected "+q+" got "+score("#q"));
 }

 static void lamp(int x,int y,int z,String block)throws Exception{
  String here=call(level,"a_",call("gu","new",x,y,z)).toString();
  if(!here.contains("minecraft:"+block+"}"))throw new AssertionError("expected "+block+" at "+x+" "+y+" "+z+" got "+here);
 }
 static Object okie(Object a,Object b,int week)throws Exception{
  if(personal("PlayerA","grill")!=0||personal("PlayerA","ticket")!=0)throw new AssertionError("student pass did not reset");
  int start=personal("PlayerA","cash"),credit=personal("PlayerA","credit");
  pick(a,1167);pick(a,1162);
  if(personal("PlayerA","grill")!=0||personal("PlayerA","cash")!=start)throw new AssertionError("remote order");
  pick(a,1160);pick(a,1161);
  if(Math.abs((double)call(a,"dn")-55.5)>1)throw new AssertionError("counter destination");
  click(a,"okgrill");
  if(personal("PlayerA","ticket")!=1||personal("PlayerA","grill")!=1)throw new AssertionError("open student meal");
  pick(a,1163);pick(a,1166);
  if(personal("PlayerA","grill")!=1)throw new AssertionError("skipped meat");
  pick(a,1162);pick(a,1163);pick(a,1164);pick(a,1165);
  if(personal("PlayerA","grill")!=3)throw new AssertionError("early release");
  if(personal("PlayerA","sear")!=-1)throw new AssertionError("missing early hint");
  pick(a,1170);pick(a,1172);tick(120);
  if(personal("PlayerA","grill")!=9||personal("PlayerA","sear")!=28)throw new AssertionError("slow mode timeout");
  pick(a,1172);if(personal("PlayerA","grill")!=1)throw new AssertionError("slow mode burn");
  pick(a,1162);pick(a,1163);pick(a,1164);tick(75);
  if(personal("PlayerA","grill")!=1)throw new AssertionError("charred onion retry");
  pick(a,1162);pick(a,1163);pick(a,1164);move(a,66.5,26.5);tick(27);pick(a,1165);
  if(personal("PlayerA","grill")!=3)throw new AssertionError("walk away during press");
  click(a,"okgrill");
  if(week==1){pick(a,1170);pick(a,1171);pick(a,1172);}
  else pick(a,1164);
  if(!solo){
   if(personal("PlayerB","grill")!=0)throw new AssertionError("shared cooking state");
   click(b,"okgrill");pick(b,1162);pick(b,1163);pick(b,1164);
  }
  tick(29);pick(a,1165);
  if(personal("PlayerA","grill")!=5)throw new AssertionError("non-golden finish");
  pick(a,1166);pick(a,1168);pick(a,1168);pick(a,1167);
  if(personal("PlayerA","grill")!=8||personal("PlayerA","credit")!=credit+1||personal("PlayerA","cash")!=start)
   throw new AssertionError("hold order or repeat payout");
  if(!solo){
   int wallet=personal("PlayerB","cash");
   pick(b,1165);pick(b,1166);pick(b,1167);pick(b,1168);pick(b,1167);
   if(personal("PlayerB","cash")!=wallet+66||personal("PlayerB","grill")!=7)
    throw new AssertionError("jazz order or repeat sale");
  }
  if(!solo){
   int paid=personal("PlayerB","cash");
   call(list,"c",b);tick(1);b=join("PlayerB");tick(8);
   click(b,"okgrill");pick(b,1167);pick(b,1168);
   if(personal("PlayerB","grill")!=7||personal("PlayerB","cash")!=paid)throw new AssertionError("rejoin receipt");
  }
  check(6);
  System.out.println("OKLAHOMA PASS "+(solo?"solo":"duo")+" cycle "+week);
  return b;
 }
 static void run(Path w)throws Exception{
  var storage=call("dyy","b",w.getParent());
  var access=call(storage,"c",w.getFileName().toString());
  var packs=call("akl","a",access);
  var test=call("qi","new","adventure","smoke","smoke",400,0L,true,(Consumer<Object>)t->{});
  var batch=call("pm","new","adventure",List.of(test),null,null);
  srv=call("pw","a",Thread.currentThread(),access,packs,List.of(batch),call("gu","new",0,64,0));
  System.out.println("Init GameTest="+call(srv,"e"));
  board=call(srv,"aF"); level=call(srv,"D"); func=call(srv,"aA"); list=call(srv,"ac");
  tick(1);
  var a=join("PlayerA"); tick(2); var b=solo?a:join("PlayerB"); tick(198);
  if (Boolean.getBoolean("af.pier")) {
    Coldstore.verify(a,b);
    call(srv,"t");
    return;
  }
  if (Boolean.getBoolean("af.dinner")) {
    Class.forName("qa.Dinner").getDeclaredMethod("verify", Object.class, Object.class).invoke(null, a, b);
    call(srv,"t");
    return;
  }
  for(int week=0;week<2;week++){
  mode(a);mode(b);check(0);pick(a,603);pick(a,604);check(0);
  // A client can resend a stale prompt. This must never skip the story.
  pick(b,64);check(0);
  phone(a);pick(a,100);tick(180);check(1);
  if(!solo){
   move(b,0.5,7.5);tick(2);call(list,"c",b);tick(1);b=join("PlayerB");tick(3);
   if(Math.abs((double)call(b,"dt")-7.5)>.55)throw new AssertionError("early rejoin moved");
   System.out.println("Terminal rejoin PASS");
  }
  click(a,"customs");pick(a,solo?10:15);check(2);
  pick(a,1184);check(2);click(a,"bag");check(2);
  pick(a,1184);check(2);
  for(int name=1180;name<=1182;name++){pick(a,name);check(2);}
  pick(a,1183);check(2);pick(a,1185);pick(a,1184);check(2);
  pick(a,1183);if(!solo){click(b,"bag");pick(b,1184);check(2);}
  pick(a,1184);check(3);pick(a,1184);check(3);
  System.out.println("ADMISSION PASS three denials, back, private page and shared admission");
  click(b,"fare");check(4);click(a,"bus");check(5);tick(370);check(6);
  b=okie(a,b,week);
  click(a,"door");check(7);click(a,"pc");check(8);pick(a,630);
  if(week==0&&score("#night")!=0)throw new AssertionError("room gate");
  if(week==1){
    if(score("#night")!=11)throw new AssertionError("room entry");
    click(a,"diff2");if(score("#copyroom")!=0)throw new AssertionError("incorrect match");
    for(int j=0;j<3;j++){click(a,"diff"+((j+(solo?0:1))%3));tick(26);
     if(j==0){pick(a,411);click(a,"pc");pick(a,630);}
    }
    if(score("#night")!=0||score("#proof")!=1)throw new AssertionError("backup");
    click(a,"pc");System.out.println("Apartment loop and resume PASS");
  }pick(a,500);pick(a,501);pick(a,520);pick(a,566);pick(a,564);pick(a,571);pick(a,565);pick(a,572);pick(a,21);pick(a,22);pick(a,23);check(11);
  click(a,"lamp");click(b,"photo");check(13);click(a,"box");
  lamp(72,65,11,"redstone_lamp");lamp(66,66,18,"chiseled_stone_bricks");lamp(46,68,23,"black_concrete");
  pick(a,32);check(13);pick(a,31);lamp(62,68,10,"sea_lantern");lamp(66,68,13,"black_concrete");
  pick(a,30);check(13);lamp(62,68,10,"black_concrete");
  if(solo){click(a,"wire31");tick(12);click(a,"wire32");tick(12);}
  else {
   // B is still reading the print at the other end of the dorm. A remote
   // menu replay must not close a physical circuit from the fridge.
   pick(a,31);pick(b,32);lamp(66,68,13,"black_concrete");
   click(b,"wire32");tick(12);
  }
  lamp(66,68,13,"sea_lantern");lamp(66,67,19,"black_concrete");
  if(solo)click(a,"wire30");else pick(a,30);
  check(14);lamp(66,67,19,"sea_lantern");lamp(72,65,11,"ochre_froglight");lamp(46,68,23,"sea_lantern");
  lamp(54,68,23,"air");lamp(64,68,23,"air");lamp(66,66,18,"chiseled_stone_bricks");
  System.out.println("325 LIGHTS PASS "+(solo?"solo":"duo")+" cycle "+week);
  click(a,"door");check(15);
  if(week==0)phone(b);else pick(b,1110);
  pick(a,1110);System.out.println("NIGHT="+score("#night")+" trip="+score("#trip"));check(16);
  if(!solo)pick(b,83);
  tick(70);check(16);
  if(!((Set<?>)call(a,"ag")).contains("af_listening")||(!solo&&((Set<?>)call(b,"ag")).contains("af_listening")))throw new AssertionError("arrival");
  if(personal("PlayerA","cue")!=2 || personal("PlayerA","length")!=295)throw new AssertionError("short arrival");
  pick(a,80);pick(a,82);
  if(((Set<?>)call(a,"ag")).contains("af_listening"))throw new AssertionError("stop");
  if(score("#night")!=12)throw new AssertionError("night shift");
  int tillCash=personal("PlayerA","cash"),riceTrust=score("#trust");
  if(score("#receipt60")!=0)throw new AssertionError("stale receipt");
  click(a,"af53locker1");click(a,"af53way");click(b,"af53cell");
  if(score("#receipt60")!=0||score("#act12")!=0)throw new AssertionError("early meal");
  click(a,"af53till");click(b,"af53cell");
  if(week==0){
   click(b,"af53grid1");click(a,"af53locker2");
   if(score("#receipt60")!=1||score("#trust")!=riceTrust)throw new AssertionError("wrong time");
   click(a,"af53grid0");click(b,"af53grid2");
   if(score("#codeA")+score("#codeB")+score("#codeC")!=0)throw new AssertionError("overload");
   pick(b,411);check(16);pick(a,712);
   if(score("#night")!=12||score("#receipt60")!=1||score("#act12")!=2)throw new AssertionError("shift resume");
   click(a,"af53locker1");click(b,"af53locker1");
   if(score("#trust")!=riceTrust+1||score("#receipt60")!=2)throw new AssertionError("double serving");
  }
  click(a,"af53grid0");click(a,"af53way");if(score("#night")!=12)throw new AssertionError("early exit");
  click(b,"af53grid2");click(a,"af53way");
  if(personal("PlayerA","cash")!=tillCash+80)throw new AssertionError("shift wage");
  System.out.println("Sixth meal, power, checkout PASS");
  if(score("#night")!=0||score("#cleared12")!=1)throw new AssertionError("supermarket");
  pick(a,81);if(!((Set<?>)call(a,"ag")).contains("af_listening"))throw new AssertionError("manual");
  pick(a,82);if(!solo)pick(b,83);
  check(16);
  pick(a,1102);if(score("#parcel60")!=0)throw new AssertionError("premature pickup");
  click(a,"counter60");pick(a,1100);click(b,"roof60");click(a,"counter60");pick(a,1101);
  if(score("#parcel60")!=2)throw new AssertionError("roof investigation");
  int beforeTrust=score("#trust");pick(a,1102);pick(a,1102);
  if(score("#parcel60")!=3||score("#trust")!=beforeTrust+1)throw new AssertionError("parcel double claim");
  System.out.println("Ticket investigation PASS");
  Coldstore.enter(a,b);
  pick(b,411);check(16);
  if(score("#night")!=0 || !Coldstore.tagged("pierMob").isEmpty())throw new AssertionError("cold store exit");
  System.out.println("Cold store detour PASS");
  int timer=score("#clock");pick(a,401);tick(5);click(a,"boot");click(a,"invoice");click(b,"birthday");click(a,"boot");click(b,"bluekey");phone(a);pick(a,411);pick(a,401);click(a,"redkey");click(b,"recording");pick(b,solo?420:421);
  if(score("#done1")!=1||timer-score("#clock")>12)throw new AssertionError("arcade "+score("#phase"));
  pick(a,402);click(a,"exhibit2");click(b,"exhibit0");click(a,"exhibit1");click(b,"exhibit2");click(a,"examcopy");click(a,"ink");pick(a,solo?422:423);
  if(score("#done2")!=1)throw new AssertionError("museum");
  pick(a,403);click(a,"valve0");click(b,"valve1");click(a,"thermo");click(b,"valve0");click(a,"valve2");click(a,"thermo");click(b,"crate");pick(b,425);
  if(score("#done3")!=1)throw new AssertionError("cold storage");
  pick(a,404);click(a,"uniform");
  cls("bfj").getMethod("e",double.class,double.class,double.class).invoke(a,40.5,40.0,28.5);tick(3);
  if((double)call(a,"dt")<32)throw new AssertionError("alarm");
  click(b,"badge");click(a,"parcel");pick(a,solo?426:427);
  if(score("#done4")!=1)throw new AssertionError("airport");System.out.println("Four night episodes PASS");
  pick(a,405);click(a,"passport");if(score("#atwice")!=1)throw new AssertionError("passport");click(b,"paper");if(solo){tick(1110);if(score("#phase")!=1)throw new AssertionError("deadline");click(a,"paper");}click(a,"visa");pick(a,solo?540:541);if(solo)click(a,"copier");
  for(int x:new int[]{37,43,40}){
    cls("bfj").getMethod("e",double.class,double.class,double.class).invoke(a,x+.5,40.0,29.5);
    tick(12);
  }
  if(score("#review55")!=4)throw new AssertionError("review");
  for(int i=0;i<3;i++)click(a,"stop5"+i);
  if(score("#night")!=6)throw new AssertionError("visa "+score("#phase"));
  if(solo)tick(965);
  click(a,"hotel");pick(a,solo?544:545);click(a,"onsen");click(a,"mart");pick(a,solo?587:589);pick(a,solo?547:546);
  click(a,"gift");for(int j=0;j<7;j++)click(b,"beer"+j);click(a,"beer2");if(score("#stocked")!=7)throw new AssertionError("fridge");click(a,"fridge");for(int i=0;i<3;i++)click(a,"jazz"+i);click(a,"train");pick(a,solo?548:549);if(!solo){
    Object car=null;
    for(Object e:(Iterable<?>)call(level,"y"))if(((Set<?>)call(e,"ag")).contains("runway")&&(double)call(e,"dp")<29){car=e;break;}
    if(car==null)throw new AssertionError("missing boat");
    for(double[] pos:new double[][]{{30,19},{50,34},{37,49}}){
      cls("bfj").getMethod("e",double.class,double.class,double.class).invoke(car,pos[0],27.0,pos[1]);tick(2);
    }
    if(score("#cp")!=3)throw new AssertionError("gates "+score("#cp"));
    System.out.println("Mounted gates PASS");
  }
  if(score("#night")!=8)throw new AssertionError("train "+score("#phase"));
  click(a,"bank");pick(a,solo?551:550);click(b,"chatlog");pick(b,solo?553:552);pick(b,solo?552:553);
  click(a,"stop80");pick(a,solo?590:591);click(a,"stop81");pick(a,solo?592:593);click(a,"stop82");pick(a,594);
  if(score("#phase")!=3)throw new AssertionError("route reject");
  click(a,"stop80");pick(a,591);click(b,"stop81");pick(b,592);click(a,"stop82");pick(a,594);
  if(score("#phase")!=6)throw new AssertionError("route solve");
  System.out.println("Travel budget PASS");
  click(a,"lastcall");pick(a,solo?555:554);if(solo){click(a,"bag51");click(a,"seat51");click(a,"sit60");pick(a,981);pick(a,982);tick(640);if(score("#winter")!=1)throw new AssertionError("december");}
  if(score("#trip")!=9||score("#stress")!=1||personal("PlayerA","loan")!=(solo?0:180))throw new AssertionError("snow");
  if(!solo){pick(a,531);pick(a,531);pick(a,531);if(personal("PlayerA","inflation")!=3)throw new AssertionError("inflation");}System.out.println("Hokkaido PASS");check(16);pick(a,102);if(!solo){pick(a,110);pick(a,114);}click(a,"wan");pick(a,3);pick(a,208);pick(a,121);pick(a,120);tick(95);click(a,"wan");pick(a,solo?123:127);
  if(!solo)move(b,86.5,14.5);
  int quizStart=score("#exam");
  pick(a,130);
  if(score("#exam")>quizStart-40||score("#sub")!=2)throw new AssertionError("quiz wrong answer");
  pick(a,131);
  if(week==0){
   int oldHistory=score("#history");
   tick(score("#exam")+3);
   if(score("#sub")!=1||score("#exam")!=0)throw new AssertionError("timeout");
   click(a,"wan");pick(a,solo?123:127);pick(a,131);
   if(score("#history")!=oldHistory)throw new AssertionError("quiz reward duplicated");
  }
  int beforeMiss=score("#exam");
  move(a,84.5,16.5);tick(5);
  if(score("#sub")!=3||score("#exam")!=beforeMiss-45)throw new AssertionError("wrong date held");
  move(a,84.5,12.5);tick(2);
  move(a,82.5,14.5);tick(3);
  if(score("#sub")!=4)throw new AssertionError("prepositioned player or missed date");
  move(solo?a:b,84.5,12.5);tick(2);
  move(solo?a:b,86.5,14.5);tick(3);
  if(score("#sub")!=5||score("#exam")!=0)throw new AssertionError("second date sub="+score("#sub")+" exam="+score("#exam"));
  System.out.println("Classroom dates PASS");
  click(a,"wan");pick(a,solo?132:134);
  if(score("#case54")!=1)throw new AssertionError("archive entry");
  click(a,"e54sort");pick(a,811);
  if(score("#case54")!=1)throw new AssertionError("archive skip");
  click(a,"e54pen");click(a,"e54sort");pick(a,811);
  if(score("#case54")!=1)throw new AssertionError("single evidence opened gate");
  click(b,"e54rota");click(a,"e54sort");pick(a,810);
  if(score("#case54")!=1)throw new AssertionError("wrong document");
  click(a,"e54sort");pick(a,811);
  click(a,"e54copy");pick(a,solo?812:813);
  if(score("#case54")!=3||score("#forgery54")!=(solo?812:813))throw new AssertionError("archive");
  int archived=score("#history");pick(a,solo?813:812);
  if(score("#history")!=archived||score("#forgery54")!=(solo?812:813))throw new AssertionError("archive changed twice");
  System.out.println("Archive evidence and sealed choice PASS");
  int beforeShift=personal("PlayerA","cash");
  click(a,"cook");pick(a,140);pick(a,143);tick(55);click(a,"cook");click(a,"table");if(personal("PlayerA","cash")!=beforeShift+100)throw new AssertionError("shift "+score("#sub"));
  if(solo){click(a,"cook");if(score("#slot")!=2)throw new AssertionError("gig overwritten");pick(a,140);pick(a,143);tick(245);if(score("#sub")!=8)throw new AssertionError("burn");pick(a,143);tick(60);click(a,"cook");click(a,"table");}click(a,"club");tick(5);if(score("#slot")!=0)throw new AssertionError("concert");
  if(!((Set<?>)call(a,"ag")).contains("af_stage_audio")||(!solo&&((Set<?>)call(b,"ag")).contains("af_stage_audio")))throw new AssertionError("club scope");
  click(a,"club");
  {
  int j=0;
  for(int bit:new int[]{2,1,4}){
   int frame=12+j*24; tick(frame-score("#t"));
   if(score("#jamMask")!=bit||score("#jamFrame")!=j+2)throw new AssertionError("cue "+frame);
   lamp(new int[]{42,39,45}[j],68,9,new String[]{"red","blue","yellow"}[j]+"_stained_glass");
   tick(18);if(score("#jamMask")!=0)throw new AssertionError("held lamp");j++;
  }
  }
  tick(140-score("#t"));
  if(score("#jamFrame")!=0)throw new AssertionError("stale cue");
  if(solo){for(int x:new int[]{42,40,44}){move(a,x+.5,x==42?16.5:14.5);tick(3);}}else{
   pick(a,42);pick(a,43);
   if(score("#code")!=1||score("#t")<80)throw new AssertionError("jam lost correct beat");
   move(b,42.5,13.5);tick(2);pick(b,1173);
   if(score("#jamFrame")!=1||score("#code")!=1)throw new AssertionError("teammate replay");
   int clock=score("#t");pick(a,1173);
   if(score("#t")<=clock)throw new AssertionError("overlapping replay reset time");
   tick(90-score("#t"));
   if(score("#code")!=1||score("#jamFrame")!=0)throw new AssertionError("replay lost hit");
   pick(b,41);pick(a,43);
   System.out.println("JAM REPLAY PASS teammate kept first note");
  }
  int round=0;
  for(int[] response:new int[][]{{3,2,1,3},{2,1,3,2},{3,2,1,2,3}}){
   int[] masks=new int[][]{{4,1,2,4},{5,6,3,5},{1,2,4,2,1}}[round++];
   for(int i=0;i<masks.length;i++){
    tick(57+i*29-score("#t"));
    if(score("#jamMask")!=masks[i]||score("#jamFrame")!=i+2)throw new AssertionError("verse "+round+" cue "+i);
    for(int n=0;n<3;n++)lamp(39+n*3,68,9,(masks[i]&(1<<n))==0?"black_concrete":new String[]{"blue","red","yellow"}[n]+"_stained_glass");
   }
   tick(220-score("#t"));check(17);
   if(score("#jamFrame")!=0||score("#jamMask")!=0)throw new AssertionError("stale stage");
   for(int noteIndex=0;noteIndex<response.length;noteIndex++){
    pick(a,40+response[noteIndex]);
    if(noteIndex==0&&round==2){
     click(b,"club");
     if(score("#note60")!=1||score("#jamFrame")!=1)throw new AssertionError("teacher replay");
     tick(220-score("#t"));
     if(score("#note60")!=1||score("#jamFrame")!=0)throw new AssertionError("lost duet");
    }
   }
  }
  check(18);
  System.out.println("STAGE CUES PASS physical lamps and HUD");
  if(score("#night")!=13)throw new AssertionError("studio entry");
  click(a,"af53tape53");click(a,"af53stem1");click(a,"af53listen");pick(a,730);
  if(score("#night")!=13)throw new AssertionError("missing phone track accepted");
  click(b,"af53stem2");click(a,"af53listen");tick(67);
  if(score("#act13")!=3)throw new AssertionError("studio playback");
  if(((Set<?>)call(a,"ag")).contains("af_stage_audio"))throw new AssertionError("club audio leaked into studio");
  click(b,"af53stem2");click(a,"af53stem0");click(b,"af53stem1");
  click(a,"af53listen");pick(a,solo?730:731);
  if(score("#night")!=0||score("#singer")!=(solo?1:0))throw new AssertionError("studio mix");
  System.out.println("Studio PASS");
  if(solo&&personal("PlayerA","debt")>0){pick(a,103);pick(a,104);pick(a,209);if(personal("PlayerA","debt")!=0)throw new AssertionError("debt="+personal("PlayerA","debt")+" cash="+personal("PlayerA","cash"));}
  click(a,"lab");if(((Set<?>)call(a,"ag")).contains("af_stage_audio"))throw new AssertionError("club exit");
  pick(a,85);if(!((Set<?>)call(a,"ag")).contains("af_listening"))throw new AssertionError("Corona manual");
  pick(a,82);System.out.println("Corona venue entry, exit, radio PASS");
  pick(a,45);check(18);if(solo&&personal("PlayerA","debt")>0){pick(a,103);pick(a,104);if(personal("PlayerA","debt")!=0)throw new AssertionError("debt="+personal("PlayerA","debt")+" cash="+personal("PlayerA","cash"));}pick(a,46);click(a,"pier");check(20);
  pick(a,71);if(score("#dive")!=1)throw new AssertionError("dive entry");
  click(a,"pearl");if(score("#dive")!=2)throw new AssertionError("pearl");
  int trust=score("#trust");
  move(a,27.5,15.5);tick(solo?20:1);move(b,31.5,15.5);tick(5);
  if(score("#dive")!=3||score("#trust")!=trust+1)throw new AssertionError("pads");
  System.out.println("Dive, pearl, two pads and one trust reward PASS");
  if(week==0){
    click(a,"pier");pick(a,620);if(score("#night")!=10)throw new AssertionError("ship");
    click(a,"bulkhead");if(score("#cargo")!=0)throw new AssertionError("sequence");
    click(b,"fuse");phone(a);pick(a,411);click(a,"pier");pick(a,620);if(score("#cargo")!=1)throw new AssertionError("dive checkpoint");
    click(b,"manifest");click(a,"bulkhead");if(personal("PlayerA","cue")!=3)throw new AssertionError("wreck audio");click(b,"chime0");if(score("#breach")!=0)throw new AssertionError("closed shell");
    if(solo){
      for(int m=0;m<3;m++){click(a,"chime1");tick(217-score("#wave"));}
      if(score("#shield")!=3||score("#breach")!=0)throw new AssertionError("pressure");
    }
    int wage=personal("PlayerA","cash");
    for(int ch=0;ch<3;ch++){tick(50);click(ch==1?b:a,"chime"+ch);}
    for(int v=1;v<=3;v++)click(a,"valve60"+v);
    tick(130);
    for(int ch:new int[]{1,0,2})click(a,"chime"+ch);
    click(a,"pier");pick(a,620);
    if(score("#night")!=0||score("#killshell")!=1||personal("PlayerA","cash")!=wage+150)throw new AssertionError("cargo "+score("#cargo")+" breach="+score("#breach"));
    System.out.println("Sunken hold, pressure and one-time reward PASS");
  }
  click(a,"pier");pick(a,51);check(20);pick(a,52);click(a,"school");check(21);
  click(a,"e54waybill");click(a,"e54crane2");
  if(score("#quay54")!=2)throw new AssertionError("empty hook");
  click(a,"e54crane0");click(b,"e54crane0");click(a,"e54crane1");click(b,"e54crane2");
  click(a,"school");check(22);
  click(a,"af53pass53");tick(82);
  click(a,"af53inbox53");click(b,"af53cache53");click(a,"af53port53");pick(a,732);
  if(score("#act14")!=3)throw new AssertionError("proxy");
  pick(a,733);click(a,"af53port53");pick(a,solo?734:735);
  if(score("#night")!=0)throw new AssertionError("lab exit");
  click(a,"school");pick(a,56);check(23);
  System.out.println("Freight and Pacific PASS");
  click(a,"stop");check(23);click(a,"e54metro");
  if(score("#night")!=18)throw new AssertionError("metro gate");
  for(int i=0;i<3;i++){
   double x=new double[]{106.5,97.5,115.5}[i],z=new double[]{29.5,16.5,3.5}[i];
   cls("bfj").getMethod("e",double.class,double.class,double.class).invoke(i==1?b:a,x,33.,z);tick(2);
   if(score("#stage54")!=i+1)throw new AssertionError("station "+i);
  }
  click(a,"e54lost");pick(a,solo?824:825);
  if(score("#fare54")!=1||score("#night")!=0)throw new AssertionError("letter");
  System.out.println("Metro PASS");
  pick(a,84);if(!((Set<?>)call(a,"ag")).contains("af_listening"))throw new AssertionError("radio");
  if(!solo)pick(b,83);
  click(a,"stop");check(24);
  if(!((Set<?>)call(a,"ag")).contains("af_battle_audio")||(!solo&&((Set<?>)call(b,"ag")).contains("af_battle_audio")))throw new AssertionError("battle music");
  if(personal("PlayerA","cue")!=3||personal("PlayerA","length")!=3752)throw new AssertionError("battle not full song");
  pick(a,970);pick(a,81);pick(a,85);
  if(!((Set<?>)call(a,"ag")).contains("af_battle_audio"))throw new AssertionError("battle priority");
  int initialLife=solo?4:3;
  if(score("#life")!=initialLife)throw new AssertionError("letter bonus");
  tick(251+(initialLife-3)*48);check(23);
  if(((Set<?>)call(a,"ag")).contains("af_battle_audio"))throw new AssertionError("music after defeat");
  if(!solo)pick(b,83);
  click(a,"stop");check(24);
  if(!((Set<?>)call(a,"ag")).contains("af_battle_audio"))throw new AssertionError("music restart");
  if(score("#life")!=initialLife)throw new AssertionError("life");
  System.out.println("Boss loss and restart PASS");
  if(!solo){
   call(list,"c",b); tick(1); b=join("PlayerB");tick(1);
   mode(b);
  }
  for(double x:new double[]{69.5,63.5,63.5,69.5,63.5}){
   check(24); move(a,x,26.5); move(b,x,27.5);
   tick((score("#round")<3?85:48)-score("#t"));
   System.out.println("life="+score("#life")+" round="+score("#round"));
   if(score("#life")!=initialLife)throw new AssertionError("dodging");
  }
  String[] routes={"LR","D","RML","ABM"};
  for(int i=0;i<routes.length;i++){
   check(24);
   if(personal("PlayerA","cue")!=3||personal("PlayerA","left")<=0)throw new AssertionError("music ended early");
   if(score("#round")!=5+i)throw new AssertionError("relay "+i+" round="+score("#round"));
   int[] stops=new int[][]{{56,112},{96},{40,73,112},{51,103,148}}[i];
   for(int j=0;j<stops.length;j++){
    char pad=routes[i].charAt(j);
    double x="LAC".indexOf(pad)>=0?62.5:pad=='M'?66.5:70.5;
    double z="AD".indexOf(pad)>=0?25.5:"BC".indexOf(pad)>=0?28.5:26.5;
    move(a,x,z);move(b,x,z);
    tick(stops[j]-score("#t"));
   }
  }
  check(25);
  if(((Set<?>)call(a,"ag")).contains("af_battle_audio")||((Set<?>)call(b,"ag")).contains("af_battle_audio"))throw new AssertionError("music after win");
  System.out.println("Battle soundtrack trigger, mute, stop and retry PASS");
  if(Boolean.getBoolean("af.journey")){
    System.out.println("JOURNEY PASS "+(solo?"solo":"duo"));
    call(srv,"t");return;
  }

  click(a,"photo");pick(a,solo?62:61);check(25);
  if(score("#night")!=19)throw new AssertionError("migration");
  boolean[] right={score("#dinner54")==0,score("#forgery54")==813,score("#singer")==1};
  for(int i=0;i<3;i++){
   click(a,"birdplay"+i);
   cls("bfj").getMethod("e",double.class,double.class,double.class).invoke(a,right[i]?113.5:101.5,-24.,31.5-15*i);tick(2);
   if(score("#bird54")!=i+1)throw new AssertionError("bridge "+i);
  }
  click(a,"birdlast");pick(a,solo?881:880);
  tick(50); // Allow the memory corridor camera to release the player.
  if(solo){
   for(int i=0;i<3;i++){
    click(a,"draft60"+i);click(a,"stamp60"+new int[]{0,5,3}[i]);
    if(score("#pair60")!=i+1)throw new AssertionError("umbrella "+i);
   }
  }
  click(a,"empty");pick(a,solo?153:152);check(26);
  click(a,"af53bell53");
  for(int i=score("#act15");i<=5;i++){
   double x=new double[]{0,-3,5,-3,1,5}[i]+.5;
   cls("bfj").getMethod("e",double.class,double.class,double.class).invoke(a,x,-52.,34.5);tick(2);
   if(score("#act15")!=i+1)throw new AssertionError("reply "+i);
  }
  click(a,"af53chair53");pick(a,solo?736:737);
  click(a,"pc");pick(a,solo&&week==1?64:63);
  if(!solo){check(26);click(b,"pc");pick(b,64);check(26);pick(a,64);}
  check(27);
  click(a,"table");tick(410);if(score("#finish")!=1||score("#ahere")!=1||score("#finished")!=1||score("#owed")!=(solo?0:600))throw new AssertionError("last scene");
  if(!((Set<?>)call(a,"ag")).contains("af_listening")||!((Set<?>)call(b,"ag")).contains("af_listening"))throw new AssertionError("ending music");
  click(a,"lastumbrella");pick(a,1040);click(a,"lastrain");tick(38);click(a,"table");
  if(score("#rejoin60")!=3||(week==1&&solo&&score("#stamp5")!=1))throw new AssertionError("reunion");
  pick(a,601);pick(a,1046);pick(a,1047);pick(a,1043);
  System.out.println("Theme trigger states PASS");
  if(week==1&&solo&&score("#stamp4")!=1)throw new AssertionError("third knock");
  if(score("#cycle")!=week+1)throw new AssertionError("cycle");
  if(week==0){
    int oldcash=personal("PlayerA","cash");
    click(a,"cook");pick(a,608);tick(105);pick(a,609);click(a,"table");click(a,"table");
    if(personal("PlayerA","cash")!=oldcash+120)throw new AssertionError("post work");
    click(a,"club");pick(a,610);tick(155);
    for(int x:score("#level")==0?new int[]{42,40,44,42}:new int[]{44,42,44,40}){move(a,x+.5,x==42?16.5:14.5);tick(3);}
    if(personal("PlayerA","cash")!=oldcash+300)throw new AssertionError("encore "+score("#note"));
    pick(a,600);click(a,"turnstile");if(score("#leg")!=0)throw new AssertionError("closed");
    click(a,"toggle0");click(b,"toggle1");click(b,"turnstile");tick(170);
    if(score("#leg")!=2||score("#railPassed")!=1)throw new AssertionError("train");
    click(a,"hearth");click(b,"parcelnorth");if(score("#flame")!=2)throw new AssertionError("north parcel lock");click(b,"drum");tick(300);
    if(score("#duel")!=0||score("#northern")!=0)throw new AssertionError("timeout");
    click(a,"drum");tick(155);
    for(int x:new int[]{69,77,73,77,69,73}){
      cls("bfj").getMethod("e",double.class,double.class,double.class).invoke(a,x+.5,9.0,31.5);tick(3);
      if(score("#hit")==3&&x==73)tick(200);
    }
    if(score("#scarf")!=1||personal("PlayerA","cash")!=oldcash+480)throw new AssertionError("duel "+score("#hit")+" "+score("#meter"));
    phone(a);pick(a,411);pick(a,601);pick(a,603);pick(b,605);pick(a,604);check(27);
    if(!solo){
      pick(a,603);pick(a,604);call(list,"c",b);tick(2);
      if(score("#propose")!=0)throw new AssertionError("vote should cancel");
      b=join("PlayerB");tick(4);
    }
    pick(a,603);pick(a,604);
    if(!solo){check(27);pick(b,604);}
    check(0); tick(198);
    if(personal("PlayerA","cash")!=0||personal("PlayerA","debt")!=300||score("#done1")!=0||score("#scarf")!=1||score("#ahere")!=1||score("#finished")!=0)throw new AssertionError("inheritance");
    System.out.println("Afterstory, real cart, encore, winter and restart PASS");
  }
  }
  System.out.println("Two cycles PASS");
  System.out.println("Integration path PASS: "+(solo?"solo":"two embedded players"));

  call(srv,"t");
 }
 public static void main(String[]args) {
  solo=args.length>1&&args[1].equals("solo"); try {call("aa","a"); call("acs","a"); run(Path.of(args[0]).toAbsolutePath().normalize()); System.exit(0);}
  catch(Throwable e){e.printStackTrace();System.exit(1);}
 }
}










