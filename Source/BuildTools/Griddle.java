package af.pocket;

import static af.pocket.Pocket.*;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.network.chat.Component;

/** Local drawing/input only. The server owns the order, distance, timer and bill. */
final class Griddle extends Screen {
    static int observed=-1,earlyRelease=-1;
    static Object player;
    static void sync(CompoundTag t){
        var current=mc().f_91074_;
        if(t==null||current!=player){
            observed=-1;earlyRelease=-1;player=current;
        }
        if(t==null)return;
        int ticket=get(t,"ticket"),stage=get(t,"grill");
        if(observed>=0&&ticket>0&&ticket!=observed&&get(t,"okhere")==1&&stage>0
                &&mc().f_91080_==null)mc().m_91152_(new Griddle());
        observed=ticket;
        // A trigger is disabled until the next server tick. If a short tap
        // ended before the press was acknowledged, send its release now.
        if(earlyRelease>=0){
            if(earlyRelease!=ticket||get(t,"okhere")!=1||stage!=3&&stage!=4)earlyRelease=-1;
            else if(stage==4){send(1165);earlyRelease=-1;}
        }
        if(mc().f_91080_ instanceof Griddle view&&
           (stage==0||get(t,"okhere")==0||get(t,"night")!=0||get(t,"cinema")!=0))
            view.m_7379_();
    }

    static final int RED=0xffdf5840,BUN=0xffffbf62,PALE=0xffffe4a8,GRILL=0xff26303a;
    int x,y,stage,pressure,tapKey;
    boolean down;
    Griddle(){super(Component.m_237113_("红土餐台 · 66 号公路"));}
    @Override public boolean m_7043_(){return false;}

    void key(int id){
        if(stage==7||stage==8){m_7379_();return;}
        if(stage==9){send(id==1?1171:1172);return;}
        if(stage==6){send(id==1?1167:1168);return;}
        if(stage==4||stage==0)return;
        int action=switch(stage){
            case 1->1162;case 2->1163;case 3->1164;case 5->1166;default->0;
        };
        if(action>0)send(action);
    }
    void release(){
        if(pressure==1164&&down){
            var t=state();
            if(t!=null&&get(t,"grill")==3)earlyRelease=get(t,"ticket");
            else if(t!=null&&get(t,"grill")==4)send(1165);
        }
        down=false;pressure=0;
    }
    void start(){
        if(!down){
            down=true;pressure=stage==3?1164:0;
            key(1);
        }
    }
    @Override public boolean m_6375_(double mx,double my,int b){
        if(b!=0||my<y+133||my>=y+156||mx<x+12||mx>=x+240)return false;
        if(stage==6||stage==9){
            if(mx<x+124)key(1);else if(mx>=x+128)key(2);
        }else if(stage==3&&mx>=x+128){if(!down)send(1170);}
        else if(stage!=3||mx<x+124)start();
        return true;
    }
    @Override public boolean m_6348_(double a,double b,int button){
        if(button!=0)return false;
        release();return true;
    }
    @Override public boolean m_7933_(int k,int scan,int mods){
        if((stage==6||stage==9)&&(k==49||k==50)){
            if(tapKey==0){tapKey=k;key(k-48);}
            return true;
        }
        if(stage==3&&(k==257||k==335)&&!down){send(1170);return true;}
        if(k==32){if(stage!=6&&stage!=9)start();return true;}
        return super.m_7933_(k,scan,mods);
    }
    @Override public boolean m_7920_(int k,int scan,int mods){
        if(k==tapKey){tapKey=0;return true;}
        if(k==32){release();return true;}
        return super.m_7920_(k,scan,mods);
    }
    @Override public void m_7379_(){release();super.m_7379_();}

    void grill(GuiGraphics g,int l,int top,int heat){
        rect(g,l,top,110,66,0xff111820);rect(g,l+2,top+2,106,62,GRILL);
        for(int i=0;i<8;i++)rect(g,l+9+13*i,top+6,3,54,0xff3c4a53);
        int ox=l+55,oy=top+45;
        if(stage==1){
            // A red and cream roadside shield.
            rect(g,ox-18,oy-32,36,26,WHITE);rect(g,ox-14,oy-6,28,4,WHITE);
            rect(g,ox-8,oy-2,16,4,WHITE);rect(g,ox-16,oy-29,32,5,RED);
            middle(g,"66",ox,oy-20,INK);return;
        }
        boolean ready=stage>=5&&stage<=8;
        if(ready&&stage>=6){
            rect(g,ox-37,oy+5,74,3,0xff8ea5ae);
            rect(g,ox-26,oy-3,52,8,BUN);rect(g,ox-22,oy+4,44,2,0xffaf5725);
        }
        int flat=stage==4||stage==9?Math.min(11,heat/2):ready?11:0;
        int w=14+flat;
        int h=15-flat/2;
        int crust=ready||heat>=20?0xff82432a:0xffbe5640;
        rect(g,ox-w,oy-h-3,2*w,h,crust);rect(g,ox-w+4,oy-h-6,2*w-8,4,crust);
        rect(g,ox-w+1,oy-6,2*w-2,3,0xff592d25);
        if(stage>=3){
            for(int i=0;i<5;i++){
                int xx=ox-18+i*7,yy=oy-h-5-(i%2)*3;
                rect(g,xx,yy,10,3,heat>=20||ready?0xffffb13b:PALE);
                rect(g,xx+2,yy+2,3,3,0xffd78d42);
            }
        }
        if(stage==4||stage==9){
            rect(g,ox-25,oy-h-12,50,4,WHITE);
            rect(g,ox,oy-h-18,24,7,GRAY);rect(g,ox+11,oy-h-22,32,6,RED);
            for(int i=0;i<3;i++)rect(g,ox-31+30*i,oy-12-(heat+10*i)%26,2,5,0xaac4dae0);
        }
        if(ready&&stage>=6){
            rect(g,ox-23,oy-19,46,3,0xffe79b42);
            rect(g,ox-28,oy-25,56,6,BUN);rect(g,ox-25,oy-30,50,7,BUN);
            rect(g,ox-20,oy-33,40,6,BUN);
            for(int i=0;i<6;i++)rect(g,ox-21+8*i,oy-25-i%2*4,3,1,WHITE);
        }
    }
    void button(GuiGraphics g,int a,int w,String label,int mx,int my,int c){
        boolean hot=mx>=a&&mx<a+w&&my>=y+133&&my<y+156;
        rect(g,a,y+133,w,23,hot?WHITE:c);
        middle(g,cut(label,w-6),a+w/2,y+140,INK);
    }
    @Override public void m_88315_(GuiGraphics g,int mx,int my,float partial){
        var s=state();if(s==null){m_7379_();return;}
        stage=get(s,"grill");int heat=get(s,"sear");
        if(stage!=3&&stage!=4)pressure=0;
        x=(f_96543_-252)/2;y=(f_96544_-168)/2;
        rect(g,0,0,f_96543_,f_96544_,0x6607101b);
        rect(g,x,y,252,168,0xfa14202c);rect(g,x,y,252,3,RED);
        label(g,"ROUTE 66   /   俄州洋葱堡",x+12,y+12,PALE);
        label(g,"OKLAHOMA",x+188,y+12,GRAY);
        grill(g,x+12,y+30,heat);
        Cast who=stage==7?Cast.XIAO:stage==8?Cast.JIALE:Cast.OKIE;
        who.draw(g,x+132,y+31,23);
        label(g,who.name,x+160,y+33,who.color);
        label(g,stage==7?"夜校已收餐":stage==8?"留餐待取":"学生餐  /  02 份",x+160,y+45,GRAY);
        String[] hints=switch(stage){
            case 1->heat>=73?new String[]{"火大了，免费重来。","先下肉，再铺洋葱。"}:new String[]{"两个人的学生餐。","先下肉，再铺洋葱。"};
            case 2->new String[]{"洋葱切得越薄，","越容易压进肉里。"};
            case 3->new String[]{heat<0?"松早了，再压一次。":"按住空格或左键。","金区松手，或选点按。"};
            case 9->new String[]{"火候 "+heat+" / 目标 40~48","压到金区自动起铲。"};
            case 4->new String[]{heat<20?"再压一会儿。":"松手，就现在！","别把洋葱烤黑了。"};
            case 5->new String[]{"边上那圈焦糖色，","嘉乐就爱吃这个。"};
            case 6->new String[]{"第二份给谁？","每周目只能选一次。"};
            case 7->new String[]{"谢了，Okie。","今晚记得来听。"};
            case 8->new String[]{"别寄了，凉得快。","我想跟你一块儿吃。"};
            default->new String[]{"收银机连接中",""};
        };
        for(int i=0;i<2;i++)label(g,hints[i],x+132,y+64+i*15,WHITE);
        if(stage==4||stage==3||stage==9){
            boolean slow=stage==9;
            int low=slow?140:50,high=slow?172:182;
            int pos=slow?heat*7/2:heat*5/2;
            rect(g,x+12,y+108,228,8,0xff314556);
            rect(g,x+12+low,y+108,high-low,8,BUN);rect(g,x+12+high,y+108,228-high,8,RED);
            rect(g,x+12+Math.max(0,Math.min(225,pos)),y+105,3,14,WHITE);
        }else middle(g,switch(stage){
            case 6->"卖给夜校赚 66   /   替嘉乐留一份，信用 +1";
            case 7->"陈晓生买走了第二份  ·  收入 66";
            case 8->"留在店里，等朋友来吃  ·  信用 +1";
            default->"EL RENO STYLE   •   红土小馆";
        },x+126,y+108,stage>=7?SEA:GRAY);
        if(stage==6){
            button(g,x+12,112,"1   夜校外卖",mx,my,BUN);
            button(g,x+128,112,"2   留给嘉乐",mx,my,SEA);
        }else if(stage==3){
            button(g,x+12,112,"空格  长按锅铲",mx,my,SEA);
            button(g,x+128,112,"Enter  点按控火",mx,my,BUN);
        }else if(stage==9){
            button(g,x+12,112,"1   轻压 +12",mx,my,SEA);
            button(g,x+128,112,"2   重压 +28",mx,my,BUN);
        }else button(g,x+12,228,switch(stage){
            case 1->"肉饼下锅";case 2->"铺上洋葱丝";
            case 4->heat<20?"继续按住":"现在松手";case 5->"翻面，盖上面包";
            default->"收好小票";
        },mx,my,stage==4&&heat>=20?BUN:SEA);
    }
}
