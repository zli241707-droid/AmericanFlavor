package af.pocket;

import net.minecraft.client.gui.GuiGraphics;
import net.minecraft.resources.ResourceLocation;

/** Identity shared by the world renderer, subtitles, phone, and message archive. */
enum Cast {
    WAN("wan","万学斌",0xffff9688),
    XIAO("xiao","陈晓生",0xffcbb1ff),
    JIALE("jiale","陈嘉乐",0xff77ead3),
    OKIE("okie","Okie",0xffffca73);

    final String key, name;
    final int color;
    final ResourceLocation sheet;

    Cast(String key,String name,int color) {
        this.key=key;
        this.name=name;
        this.color=color;
        sheet=new ResourceLocation("afpocket","textures/cast/"+key+".png");
    }

    static Cast speaker(String exact) {
        return switch(exact){
            case "万学斌" -> WAN;
            case "陈晓生" -> XIAO;
            case "陈嘉乐","嘉乐" -> JIALE;
            case "Okie","CZW","风味人","美国风味人" -> OKIE;
            default -> null;
        };
    }

    static Cast guest(String key) {
        return switch(key){
            case "wan" -> WAN;
            case "xiao" -> XIAO;
            case "jiale" -> JIALE;
            default -> null;
        };
    }

    static Cast author(String message) {
        // Never infer a speaker from names occurring in the body of a message.
        int end=message.indexOf("  ");
        return end>0?speaker(message.substring(0,end)):null;
    }

    void draw(GuiGraphics g,int x,int y,int size){
        int tile=size<=18?16:size<=34?32:64;
        g.m_280411_(sheet,x,y,size,size,512-2*tile,0,tile,tile,512,256);
    }
}
