package af.pocket;

import java.util.*;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.nbt.CompoundTag;
import static net.minecraft.client.multiplayer.ClientPacketListener.sent;

public class RadioUI {
    static final int[] ids = {81,975,84,976,85,970,971,972,973,974,82,83};
    static final GuiGraphics g = new GuiGraphics();

    static void check(boolean ok, String what) {
        if (!ok) throw new AssertionError(what);
    }
    static void checkBounds(List<java.awt.Rectangle> boxes, int w, int h) {
        var screen = new java.awt.Rectangle(w,h);
        for(int i=0;i<boxes.size();i++) {
            var box=boxes.get(i);
            check(screen.contains(box),"button outside screen "+box);
            for(int j=0;j<i;j++) check(!box.intersects(boxes.get(j)),"overlap "+box);
        }
    }
    static void expect(int id) {
        check(sent.equals(List.of("trigger af_pick set "+id)), "expected "+id+", sent "+sent);
        sent.clear();
    }
    static Stage.Dialog open(Stage.Card card, int w, int h) {
        Stage.choices.clear();
        Stage.choices.add(card);
        Stage.Dialog dialog = new Stage.Dialog(false);
        dialog.f_96543_=w;
        dialog.f_96544_=h;
        dialog.m_88315_(g,-1,-1,0);
        return dialog;
    }
    static void headings(int w,int h) {
        // Missing speaker and label simulate an old world sending an unclassified packet.
        String[][] cases={
            {"陈晓生","","","看最后一盏灯。","陈晓生"},
            {"刘长根","","","拿通知书来。","刘长根"},
            {"陈嘉乐","","七年前","没事，我等你。","陈嘉乐 · 七年前"},
            {"","旁白","","刘长根在门口等你。","旁白"},
            {"","","","门外没有人。","旁白"},
            {"","配电箱","","先开哪一路？","配电箱"},
            {"","","","先去哪？","选择"}
        };
        var canvas=new GuiGraphics();
        canvas.drawn=new ArrayList<>();
        for(String[] row:cases){
            Stage.reset();
            Stage.boundary(17,0);
            var packet=new CompoundTag();
            packet.numbers.put("scene",17);
            packet.numbers.put("id",2);
            if(!row[0].isEmpty()){
                packet.strings.put("speaker",row[0]);
                packet.numbers.put("voice",1);
            }
            if(!row[1].isEmpty())packet.strings.put("label",row[1]);
            if(!row[2].isEmpty())packet.strings.put("context",row[2]);
            packet.strings.put("body",row[3]);
            boolean menu=row[3].endsWith("？");
            if(menu){
                var choice=new CompoundTag();
                choice.numbers.put("id",30);
                choice.strings.put("name","厨房");
                packet.buttons.add(choice);
                Stage.receive(new Stage.Card(1,17,0,"曹子","明天来不来？",List.of(),true));
                Stage.playNext();
            }
            Stage.receive(Stage.decode(packet));
            canvas.drawn.clear();
            if(menu){
                var dialog=new Stage.Dialog(false);
                dialog.f_96543_=w;dialog.f_96544_=h;
                dialog.m_88315_(canvas,-1,-1,0);
                check(dialog.hit.stream().anyMatch(b->b.id()==30),"lost choice");
                check(!canvas.drawn.contains("明天来不来？"),"preceding question leaked into menu");
            }else{
                Stage.playNext();
                Stage.finish=true;
                Stage.caption(canvas,w,h);
            }
            check(Collections.frequency(canvas.drawn,row[4])==1 && Collections.frequency(canvas.drawn,row[3])==1,
                  "wrong heading or body "+row[4]+" "+canvas.drawn);
            canvas.drawn.clear();
            var history=new Stage.Dialog(true);
            history.f_96543_=w;history.f_96544_=h;
            history.m_88315_(canvas,-1,-1,0);
            check(canvas.drawn.stream().anyMatch(s->s.startsWith("回看")&&s.endsWith(row[4])) && canvas.drawn.contains(row[3]),
                  "wrong history "+canvas.drawn);
        }
        Stage.reset();
        System.out.println("DIALOG HEADINGS PASS "+w+"x"+h);
    }
    static void run(Stage.Card card, int w, int h) {
        Pocket.Phone phone = new Pocket.Phone(0);
        phone.f_96543_=w;
        phone.f_96544_=h;
        phone.m_88315_(g,-1,-1,0);
        var music = phone.buttons.stream().filter(b->b.action()==-7).findFirst().orElseThrow();
        phone.m_6375_(music.x()+5,music.y()+5,0);
        check(phone.page==7,"music icon");
        phone.m_88315_(g,-1,-1,0);
        check(phone.buttons.size()==14,"phone controls");
        checkBounds(phone.buttons.stream().map(b->new java.awt.Rectangle(b.x(),b.y(),b.w(),b.h())).toList(),w,h);
        var panel=open(card,w,h);
        check(panel.hit.size()==15,"panel controls");
        checkBounds(panel.hit.stream().map(b->new java.awt.Rectangle(b.x(),b.y(),b.w(),b.h())).toList(),w,h);
        for (int i=0;i<ids.length;i++) {
            int id=ids[i];
            var p=phone.buttons.get(i);
            check(p.action()==id,"phone "+id);
            phone.m_6375_(p.x()+p.w()/2,p.y()+p.h()/2,0);
            expect(id);
            var d=open(card,w,h);
            var b=d.hit.stream().filter(o->o.id()==id).findFirst().orElseThrow();
            d.m_6375_(b.x()+b.w()/2,b.y()+b.h()/2,0);
            expect(id);
            if(i<10) {
                open(card,w,h).m_7933_(48+(i+1)%10,0,0);
                expect(id);
            }
        }
        for(int mode=0;mode<2;mode++) {
            CompoundTag.night=mode;
            CompoundTag.q=mode==0?24:1;
            for(int i=0;i<ids.length;i++) {
                var p=phone.buttons.get(i);
                phone.m_6375_(p.x()+2,p.y()+2,0);
                if(i<10) check(sent.isEmpty(),"scene lock "+ids[i]);
                else expect(ids[i]);
            }
        }
        for(int scene=0;scene<4;scene++) {
            CompoundTag.finished=scene==2?1:0;
            CompoundTag.night=scene==3?21:0;
            CompoundTag.q=scene==0?15:scene==2?27:16;
            var jobs=new Pocket.Phone(12);
            jobs.f_96543_=w;
            jobs.f_96544_=h;
            jobs.m_88315_(g,-1,-1,0);
            checkBounds(jobs.buttons.stream().map(b->new java.awt.Rectangle(b.x(),b.y(),b.w(),b.h())).toList(),w,h);
            check(jobs.buttons.stream().filter(b->b.action()==1090).count()==(scene==1||scene==2?1:0),"cold store gate");
            if(scene==0)continue;
            for(int action:scene==3?new int[]{410,411}:new int[]{1090}){
                var btn=jobs.buttons.stream().filter(b->b.action()==action).findFirst().orElseThrow();
                jobs.m_6375_(btn.x()+2,btn.y()+2,0);
                expect(action);
            }
        }
        CompoundTag.finished=CompoundTag.night=0;
        CompoundTag.q=15;
        var inbox=new Pocket.Phone(1);
        inbox.f_96543_=w; inbox.f_96544_=h; inbox.m_88315_(g,-1,-1,0);
        checkBounds(inbox.buttons.stream().map(b->new java.awt.Rectangle(b.x(),b.y(),b.w(),b.h())).toList(),w,h);
        var read=inbox.buttons.stream().filter(b->b.action()==1110).findFirst().orElseThrow();
        inbox.m_6375_(read.x()+2,read.y()+2,0);
        expect(1110);
        CompoundTag.q=16;
        CompoundTag.night=12;
        var market=new Pocket.Phone(3);
        market.f_96543_=w; market.f_96544_=h;
        int[][] goals={{0,0,1,9},{1,0,-10,8},{2,2,1,-8},{2,0,-9,-8},{2,1,11,-8},{2,5,1,-11}};
        for(int[] dest:goals){
            CompoundTag.act=dest[0]; CompoundTag.bits=dest[1];
            market.m_88315_(g,-1,-1,0);
            check(Arrays.equals(Pocket.target(Pocket.state()),new int[]{dest[2],dest[3]}),"market target");
            checkBounds(market.buttons.stream().map(b->new java.awt.Rectangle(b.x(),b.y(),b.w(),b.h())).toList(),w,h);
            check(market.buttons.stream().noneMatch(b->b.action()==7||b.action()==8),"taxi shown underground");
        }
        CompoundTag.night=0; CompoundTag.cleared=0;
        market.m_88315_(g,-1,-1,0);
        checkBounds(market.buttons.stream().map(b->new java.awt.Rectangle(b.x(),b.y(),b.w(),b.h())).toList(),w,h);
        check(market.buttons.stream().anyMatch(b->b.action()==712),"reenter market");
        CompoundTag.cleared=1; CompoundTag.sub=6;
        var stacks=new Pocket.Phone(5);
        stacks.f_96543_=w; stacks.f_96544_=h;
        var plan=new Pocket.BigMap(); plan.f_96543_=w; plan.f_96544_=h;
        for(int[] a:new int[][]{{1,0,96,5},{1,1,103,0},{1,2,96,5},{1,3,100,14},{2,3,100,-8}}){
            CompoundTag.file=a[0]; CompoundTag.seals=a[1];
            stacks.m_88315_(g,-1,-1,0);
            plan.m_88315_(g,-1,-1,0);
            check(Pocket.inStacks(Pocket.state())&&Pocket.Guide.allowed(Pocket.state()),"archive map");
            check(Arrays.equals(Pocket.target(Pocket.state()),new int[]{a[2],a[3]}),"wrong evidence target");
            checkBounds(stacks.buttons.stream().map(b->new java.awt.Rectangle(b.x(),b.y(),b.w(),b.h())).toList(),w,h);
        }
        CompoundTag.file=3;
        check(!Pocket.inStacks(Pocket.state())&&Pocket.target(Pocket.state())[0]==24,"back to Cao");
        CompoundTag.file=CompoundTag.seals=0;
        System.out.println("ARCHIVE UI PASS "+w+"x"+h);
        var notes=List.of(new Stage.Option(41,"蓝"),new Stage.Option(42,"红"),new Stage.Option(43,"金"));
        for(int verse=0;verse<4;verse++){
            CompoundTag.verse=verse;
            CompoundTag.hits=verse+1;
            var play=open(new Stage.Card(60,17,0,"陈晓生","照亮灯顺序接拍",notes,false),w,h);
            check(GuiGraphics.lastBeat.equals((verse+1)+" / 4     "+(verse+1)+" 拍已接"),"lamp progress");
            check(play.hit.size()==6,"lamp controls");
            checkBounds(play.hit.stream().map(b->new java.awt.Rectangle(b.x(),b.y(),b.w(),b.h())).toList(),w,h);
        }
        CompoundTag.verse=CompoundTag.hits=0;
        Stage.choices.clear();
        System.out.println("JAM UI PASS "+w+"x"+h);
        CompoundTag.night=0; CompoundTag.exam=101;
        for(int step:new int[]{3,4}){
            CompoundTag.sub=step;
            check(Pocket.trial(Pocket.state())&&Pocket.Guide.allowed(Pocket.state()),"date mode");
            check("6 秒".equals(Pocket.timeLeft(Pocket.state())),"round exam up");
            check(!Pocket.goal(Pocket.state()).matches(".*[0-9].*"),"year leaked");
            var dates=new Pocket.Years(step);
            dates.f_96543_=w; dates.f_96544_=h;
            dates.m_88315_(g,-1,-1,0);
            for(int i=0;i<3;i++){
                check(dates.hit(w/2-90+i*78,h/2+12)==i,"date hit");
                check(dates.hit(w/2-42+i*78,h/2+12)==-1,"date gap");
            }
        }
        CompoundTag.exam=0;
        check(!Pocket.trial(Pocket.state()),"date expiry");
        CompoundTag.sub=CompoundTag.finished=CompoundTag.night=CompoundTag.q=CompoundTag.act=CompoundTag.bits=0;
        System.out.println("CLASSROOM UI PASS "+w+"x"+h);
        System.out.println("INBOX & MARKET UI PASS "+w+"x"+h);
        System.out.println("COLDSTORE UI PASS "+w+"x"+h);
        System.out.println("RADIO UI PASS "+w+"x"+h+" phone, panel, numeric keys, scene locks");
    }
    public static void main(String[] args) {
        Stage.reset();
        Stage.boundary(4,0);
        for(int i=1;i<=8;i++){
            Stage.receive(new Stage.Card(i,4,0,"曹子","回忆"+i,List.of(),true));
            Stage.playNext();
        }
        check(Stage.queue.size()<=2 && Stage.log.size()==8,"bounded playback, intact history");
        Stage.boundary(5,0);
        Stage.receive(new Stage.Card(9,4,0,"曹子","刚才",List.of(),true));
        Stage.playNext();
        check(Stage.active==null && Stage.log.size()==9,"late line history only");
        Stage.receive(new Stage.Card(10,5,0,"陈嘉乐","到了没？",List.of(),true));
        Stage.playNext();
        Stage.receive(new Stage.Card(11,5,0,"陈嘉乐","到了没？",List.of(),true));
        check(Stage.queue.isEmpty() && Stage.visible()==2,"no echo");
        Stage.boundary(5,6);
        check(Stage.active==null && Stage.queue.isEmpty(),"room transition");
        Stage.reset();
        check(args.length==1+2*ids.length,"panel count");
        List<Stage.Option> options=new ArrayList<>();
        for(int i=0;i<ids.length;i++) {
            int id=Integer.parseInt(args[2*i+1]);
            String title=args[2*i+2];
            check(id==ids[i],"panel order "+id);
            if(i<10) check(title.startsWith(Pocket.Phone.tracks[i+1]+"  "),"title "+title);
            options.add(new Stage.Option(id,title));
        }
        var card=new Stage.Card(1,Stage.scene,Stage.room,"潮汐电台",args[0],options,false);
        for(int[] size:new int[][]{{320,240},{427,240},{640,360}}){
            headings(size[0],size[1]);
            run(card,size[0],size[1]);
        }
    }
}
