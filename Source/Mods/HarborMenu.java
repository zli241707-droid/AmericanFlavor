package af.pocket;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.LinkOption;
import java.nio.file.Path;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.client.gui.components.Button;
import net.minecraft.client.gui.screens.OptionsScreen;
import net.minecraft.client.gui.screens.Screen;
import net.minecraft.client.gui.screens.TitleScreen;
import net.minecraft.client.gui.screens.multiplayer.JoinMultiplayerScreen;
import net.minecraft.client.gui.screens.multiplayer.SafetyScreen;
import net.minecraft.client.gui.screens.worldselection.SelectWorldScreen;
import net.minecraft.core.Holder;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.ResourceLocation;
import net.minecraft.sounds.Music;
import net.minecraft.sounds.SoundEvent;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.client.event.ScreenEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod;

/** A client-only front door. Never create, rewrite or pick the newest world on disk. */
public final class HarborMenu extends Screen {
    private static final String SAVE=saveName();
    private static final ResourceLocation RAIN=new ResourceLocation("afpocket","textures/gui/diner.png");
    private static final ResourceLocation LOGO=new ResourceLocation("afpocket","textures/gui/logo.png");
    private static final Music THEME=HarborMenu.class.getResource("theme.flag")==null?null:
        new Music(Holder.m_205709_(SoundEvent.m_262824_(new ResourceLocation("afpocket","theme"))),0,0,true);
    private static final int IVORY=0xffffedcf, AMBER=0xffffab61, INK=0xff141b2c, AQUA=0xff9adcd4;
    private static final String TITLE="美国风味 · 爱只在300ms后作数";
    private final boolean credits;
    private int left,top,span;

    private static String saveName(){
        try(var in=HarborMenu.class.getResourceAsStream("menu-save.txt")){
            if(in==null)return "";
            var s=new String(in.readAllBytes(),StandardCharsets.UTF_8).strip();
            return s.matches("Reel60-[a-zA-Z0-9_-]+")?s:"";
        }catch(IOException ignored){return "";}
    }

    @Mod.EventBusSubscriber(modid="afpocket",value=Dist.CLIENT,bus=Mod.EventBusSubscriber.Bus.FORGE)
    public static final class Entry {
        @SubscribeEvent
        public static void open(ScreenEvent.Opening event){
            Screen next=event.getNewScreen();
            if(next!=null && next.getClass()==TitleScreen.class && !SAVE.isEmpty()
                    && !(event.getCurrentScreen() instanceof HarborMenu) && !Minecraft.m_91087_().m_91402_())
                event.setNewScreen(new HarborMenu(false));
        }
    }

    private HarborMenu(boolean credits){
        super(Component.m_237113_(credits?"制作人员":TITLE));
        this.credits=credits;
    }

    @Override public Music m_278176_(){return THEME;}
    @Override public void m_7861_(){
        if(THEME!=null && !changingPage)Pocket.mc().m_91397_().m_278151_(THEME);
    }
    private boolean changingPage;
    private void flip(){
        changingPage=true;
        Pocket.mc().m_91152_(new HarborMenu(!credits));
        changingPage=false;
    }
    @Override public boolean m_6913_(){return credits;}
    @Override public void m_7379_(){if(credits)flip();}

    private static Path world(){
        return Pocket.mc().m_91392_().m_78257_().resolve(SAVE);
    }
    private static boolean present(){
        Path dir=world();
        return !SAVE.isEmpty() && !Files.isSymbolicLink(dir)
            && Files.isRegularFile(dir.resolve("level.dat"), LinkOption.NOFOLLOW_LINKS)
            && Files.isDirectory(dir.resolve("datapacks/af"),LinkOption.NOFOLLOW_LINKS);
    }
    private static boolean played(){
        Path data=world().resolve("playerdata");
        if(!Files.isDirectory(data,LinkOption.NOFOLLOW_LINKS))return false;
        try(var files=Files.newDirectoryStream(data,"*.dat")){return files.iterator().hasNext();}
        catch(IOException ignored){return true;}
    }
    private void worlds(){Pocket.mc().m_91152_(new SelectWorldScreen(this));}
    private void play(){
        if(!present()){worlds();return;}
        Pocket.mc().m_231466_().m_233133_(this,SAVE);
    }
    private void online(){
        Minecraft client=Pocket.mc();
        if(client.m_91400_())client.m_91152_(client.f_91066_.f_92083_?
            new JoinMultiplayerScreen(this):new SafetyScreen(this));
    }

    @Override protected void m_7856_(){
        left=Math.max(12,Math.min(f_96543_/12,58));
        top=(f_96544_-222)/2;
        span=Math.min(158,Math.max(132,f_96543_/3));
        if(credits){
            link(5,"返回",this::flip);
        }else{
            Minecraft mc=Pocket.mc();
            boolean has=present();
            link(0,has?(played()?"继续游戏":"开始游戏"):"未找到预制存档",this::play).f_93623_=has;
            link(1,"选择存档",this::worlds);
            link(2,mc.m_91400_()?"多人游戏":"多人游戏不可用",this::online).f_93623_=mc.m_91400_();
            link(3,"设置",()->mc.m_91152_(new OptionsScreen(this,mc.f_91066_)));
            link(4,"制作人员",this::flip);
            link(5,"退出游戏",mc::m_91395_);
            m_142416_(new Tab(left,top+205,span,17,"原版主菜单",6,()->mc.m_91152_(new TitleScreen())));
        }
    }
    private Tab link(int row,String text,Runnable action){
        return m_142416_(new Tab(left,top+67+row*22,span,19,text,row,action));
    }
    private static final class Tab extends Button {
        final String name;
        final int row,w,h;
        Tab(int x,int y,int w,int h,String name,int row,Runnable action){
            super(x,y,w,h,Component.m_237113_(name),b->action.run(),f_252438_);
            this.name=name;this.row=row;this.w=w;this.h=h;
        }
        @Override protected void m_87963_(GuiGraphics g,int a,int b,float partial){
            int x=m_252754_(),y=m_252907_();
            boolean hot=m_198029_()&&f_93623_,primary=row==0&&f_93623_;
            int ink=hot||primary?INK:!f_93623_?0xffa39d9b:row==6?AQUA:IVORY;
            if(row!=6||hot)Pocket.rect(g,x,y,w,h,hot?IVORY:primary?AMBER:0x9c212d40);
            if(row!=6)Pocket.rect(g,x,y,2,h,hot?AMBER:primary?IVORY:0xff435268);
            Pocket.label(g,name,x+(hot?13:8),y+(h-8)/2,ink);
            if(primary||hot)Pocket.label(g,">",x+w-13,y+(h-8)/2,ink);
        }
    }

    private void rain(GuiGraphics g,int x,int y,int w,int h,double t){
        // The three panes occupy rows 31..138 of the 320 by 240 diner illustration.
        for(int i=0;i<54;i++){
            int px=27+i*61%270;
            int py=34+(int)((t*(36+i%8*6)+i*43)%97);
            if(px%90<9||px%90>84)continue;
            Pocket.rect(g,x+w*px/320,y+h*py/240,1,Math.max(1,h*(2+i%3)/240),0x65b4ebf0);
        }
        int alpha=34+(int)(14*Math.sin(2*t));
        Pocket.rect(g,x+w*193/320,y+h*39/240,w*88/320,h*23/240,(alpha<<24)|0xff7054);
        for(int i=0;i<3;i++){
            int rise=(int)((t*11+i*8)%24);
            int sx=133+(int)(Math.sin(rise*.34)*3);
            Pocket.rect(g,x+sx*w/320,y+(166-rise)*h/240,Math.max(1,w/160),Math.max(1,h/100),
                ((90-rise*3)<<24)|0xffefda);
        }
    }

    @Override public void m_88315_(GuiGraphics g,int mouseX,int mouseY,float partial){
        int sw=f_96543_,sh=f_96544_;
        int w=sh*4/3,x=Math.min(sw-w,sw*3/4-w*2/3);
        if(sw>=w+left+span)x=sw-w;
        Pocket.rect(g,0,0,sw,sh,0xff0f1828);
        g.m_280411_(RAIN,x,0,w,sh,0f,0f,320,240,320,240);
        rain(g,x,0,w,sh,(System.nanoTime()/1000000L%3600000)/1000.0);
        int edge=left+span+13;
        Pocket.rect(g,0,0,edge,sh,0xe00f1828);
        for(int i=0;i<28;i++)Pocket.rect(g,edge+i,0,1,sh,((224-8*i)<<24)|0x0f1828);
        g.m_280411_(LOGO,left,top+3,128,37,0f,0f,128,37,128,37);
        Pocket.label(g,TITLE,left,top+47,IVORY);
        if(credits){
            String[] lines={"制作人员","企划与制作","American Flavor","主题曲","sctemtwave","《爱在痛苦后作数》","给每个留下空位的人。"};
            for(int i=0;i<lines.length;i++)Pocket.label(g,lines[i],left,top+68+15*i,
                i==0?AMBER:i==1||i==3?AQUA:IVORY);
        }
        super.m_88315_(g,mouseX,mouseY,partial);
    }
}
