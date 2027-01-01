package af.pocket;

import static af.pocket.Pocket.*;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.network.chat.Component;

/** The fridge print and the copy in the camera roll share the same two faces.
 * A local view only. Flipping or re-opening a print never grants trust again. */
final class Keepsake extends Screen {
    static final int PAPER=0xfff6e8ca, PEN=0xff384557, SEAL=0xffa43d31;
    int x,y;
    boolean back;
    final boolean album;
    int held=-1;
    Keepsake(boolean album){
        super(Component.m_237113_("325 室 · 七年前的合影"));
        this.album=album;
    }
    @Override public boolean m_7043_(){return false;}
    static void pair(GuiGraphics g,int x,int y,int side){
        // A night window, two jackets and the gap where they left a place.
        int u=side/8,w=side*3,h=side+6*u;
        rect(g,x,y,w,h,0xff152c42);
        for(int i=0;i<12;i++){
            int height=u*(2+i*7%5);
            rect(g,x+2*u*i,y+7*u-height,u*2,height,i%2==0?0xff28505b:0xff314a65);
            for(int r=0;r<height-u;r+=u)
                if((r/u+i)%3!=0)rect(g,x+2*u*i+u,y+7*u-height+r,u/2+1,u/2+1,0xffe09b5b);
        }
        rect(g,x,y+7*u,w,2*u,0xff498680);
        rect(g,x,y+9*u,w,5*u,0xff28595d);
        rect(g,x+11*u,y,2*u,9*u,0xff15212c);
        rect(g,x+12*u,y,u,4*u,0xff354456);
        for(int i=0;i<2;i++){
            int bx=x+(2+12*i)*u;
            rect(g,bx-u,y+side+2*u,side+2*u,4*u,i==0?0xffb44632:0xffca7f31);
            rect(g,bx+2*u,y+side+2*u,4*u,2*u,0xfff6d7af);
            rect(g,bx+3*u,y+side+4*u,2*u,2*u,i==0?0xff873329:0xffa15425);
            (i==0?Cast.JIALE:Cast.OKIE).draw(g,bx,y+2*u,side);
        }
        rect(g,x+11*u,y+10*u,2*u,4*u,0xffbd7141);
        rect(g,x+11*u,y+11*u,2*u,u,0xff804039);
    }
    void front(GuiGraphics g,int meal){
        pair(g,x+9,y+9,64);
        label(g,"陈嘉乐   /   Okie",x+11,y+130,PEN);
        label(g,"19:26",x+165,y+130,SEAL);
        // The second serving changes the inscription, not the old scene.
        String line=meal==8?"这一份，换我给你留。":meal==7?"今晚夜校，多留一把椅子。":"那把空椅子也入镜了。";
        label(g,line,x+11,y+148,PEN);
    }
    void reverse(GuiGraphics g){
        for(int line:new int[]{45,69,87,105,134})rect(g,x+12,y+line,186,1,0xffd5cfb5);
        label(g,"七年前  /  嘉乐的字",x+13,y+14,SEAL);
        label(g,"你总把这三样一起开，难怪跳闸。",x+13,y+32,PEN);
        String[] lines={"01    先烧水，泡两碗面。","02    再开电脑，等我上线。","03    门灯最后开，我认得路。"};
        for(int i=0;i<3;i++)label(g,lines[i],x+13,y+57+i*18,PEN);
        label(g,"我比了个五，你比了个一。",x+13,y+122,PEN);
        label(g,"所以那局，到底缺谁？",x+13,y+142,SEAL);
    }
    @Override public void m_88315_(GuiGraphics g,int mx,int my,float p){
        var t=state();
        if(t==null||get(t,"q")<13||get(t,"cinema")!=0||atDinner(t)||!album&&get(t,"q")!=13){
            super.m_7379_();return;
        }
        x=(f_96543_-210)/2;y=(f_96544_-192)/2;
        rect(g,0,0,f_96543_,f_96544_,0x970c111b);
        rect(g,x+4,y+5,210,166,0x90000000);
        rect(g,x,y,210,166,PAPER);
        if(back)reverse(g);else front(g,get(t,"grill"));
        boolean hot=my>=y+172&&my<y+192&&mx>=x&&mx<x+210;
        rect(g,x,y+172,104,20,hot&&mx<x+104?WHITE:GOLD);
        rect(g,x+106,y+172,104,20,hot&&mx>=x+106?WHITE:SEA);
        middle(g,back?"空格  看正面":"空格  翻到背面",x+52,y+178,INK);
        middle(g,album?"Esc  回相机":"Esc  收进相机",x+158,y+178,INK);
    }
    @Override public void m_7379_(){
        if(album&&state()!=null&&!atDinner(state()))mc().m_91152_(new Phone(6));
        else super.m_7379_();
    }
    @Override public boolean m_6375_(double a,double b,int k){
        if(k!=0||a<x||a>=x+210||b<y||b>=y+192)return false;
        if(b<y+166||b>=y+172&&a<x+104)back=!back;
        else if(b>=y+172&&a>=x+106)m_7379_();
        return true;
    }
    @Override public boolean m_7933_(int k,int s,int m){
        if(k==32||k==257||k==335){
            if(held==-1){back=!back;held=k;}
            return true;
        }
        return super.m_7933_(k,s,m);
    }
    @Override public boolean m_7920_(int k,int s,int m){
        if(held==k){held=-1;return true;}
        return super.m_7920_(k,s,m);
    }
}
