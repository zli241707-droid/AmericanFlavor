"""Exercise the packaged Phone and Dialog classes with headless Minecraft test doubles."""
import json
import os
from pathlib import Path
import subprocess
import sys
from tempfile import TemporaryDirectory
from zipfile import ZipFile

# These stand-ins live only in the test directory. No game libraries or graphics context required.
STUBS = {
    'resources.ResourceLocation': 'record ResourceLocation(String mod, String path) {}',
    'network.chat.Component': 'interface Component {static MutableComponent m_237113_(String s){return null;}}',
    'network.chat.MutableComponent': 'class MutableComponent implements Component {}',
    'client.gui.screens.Screen': '''class Screen {
        public int f_96543_,f_96544_;
        public Screen(Component title){}
        public void m_7379_(){}
        public boolean m_7933_(int key,int scan,int mods){return false;}
        public boolean m_7920_(int key,int scan,int mods){return false;}
    }''',
    'client.gui.GuiGraphics': '''class GuiGraphics {
        public static String lastBeat="";
        public java.util.List<String> textures=new java.util.ArrayList<>();
        public void m_280411_(ResourceLocation t,int x,int y,int w,int h,float u,float v,int sw,int sh,int tw,int th){
            if(u<0||v<0||sw!=sh||u+sw>tw||v+sh>th||w!=h)throw new AssertionError("bad UV");
            textures.add(t.mod()+":"+t.path());
        }
        public java.util.List<String> drawn;
        public java.util.Map<Integer,java.awt.Rectangle> panels;
        public void m_280509_(int x,int y,int r,int b,int color){
            if(panels!=null)panels.put(color,new java.awt.Rectangle(x,y,r-x,b-y));
        }
        public int m_280056_(Font font,String text,int x,int y,int color,boolean shadow){
            if(drawn!=null)drawn.add(text);
            if(text.endsWith("拍已接"))lastBeat=text;
            return 0;
        }
    }''',
    'client.gui.Font': '''class Font {
        public String m_92834_(String s,int w){return s;}
        public int m_92895_(String s){return s.length()*6;}
    }''',
    'client.Minecraft': '''class Minecraft {
        static final Minecraft instance=new Minecraft();
        public static Minecraft m_91087_(){return instance;}
        public LocalPlayer f_91074_=new LocalPlayer();
        public Font f_91062_=new Font();
        public Screen f_91080_;
        public void m_91152_(Screen s){f_91080_=s;}
        public ClientPacketListener m_91403_(){return new ClientPacketListener();}
    }''',
    'client.multiplayer.ClientPacketListener': '''class ClientPacketListener {
        public static java.util.List<String> sent=new java.util.ArrayList<>();
        public void m_246623_(String s){sent.add(s);}
    }''',
    'client.player.LocalPlayer': 'class LocalPlayer {public double m_20185_(){return CompoundTag.file>0?100.5:1.5;} public double m_20189_(){return 11.5;} public Inventory m_150109_(){return new Inventory();}}',
    'world.entity.player.Inventory': 'class Inventory {public ItemStack m_8020_(int i){return new ItemStack();}}',
    'world.level.BlockGetter': 'interface BlockGetter {}',
    'client.multiplayer.ClientLevel': 'class ClientLevel implements BlockGetter {}',
    'world.item.ItemStack': 'class ItemStack {public CompoundTag m_41783_(){return new CompoundTag();}}',
    'nbt.ListTag': '''class ListTag extends java.util.ArrayList<CompoundTag> {
        public CompoundTag m_128728_(int i){return get(i);}
    }''',
    'nbt.CompoundTag': '''class CompoundTag {
        public static int grill,night,q,finished,act,bits,sub,exam,file,seals,verse,hits,cleared=1;
        public java.util.Map<String,String> strings=new java.util.HashMap<>();
        public java.util.Map<String,Integer> numbers=new java.util.HashMap<>();
        public ListTag buttons=new ListTag();
        public String m_128461_(String k){return strings.getOrDefault(k,"");}
        public ListTag m_128437_(String k,int type){return buttons;}
        public boolean m_128441_(String k){return true;}
        public CompoundTag m_128469_(String k){return this;}
        public int m_128451_(String k){if(numbers.containsKey(k))return numbers.get(k);if(k.equals("grill"))return grill;if(k.equals("okhere")||k.equals("ticket"))return grill>0?1:0;if(k.equals("verse60"))return verse;if(k.equals("code")||k.equals("note60"))return hits;if(k.equals("sub"))return sub;if(k.equals("exam"))return exam;if(k.equals("cleared12"))return cleared;if(k.equals("case54"))return file;if(k.equals("seal54"))return seals&1;if(k.equals("print54"))return seals>>1;if(k.equals("act12"))return act;if(k.matches("code[ABC]"))return (bits>>(k.charAt(4)-65))&1;return k.equals("night")?night:k.equals("q")?q:k.equals("finished")?finished:0;}
    }''',
}
IMPORTS = ''.join('import net.minecraft.'+name+';\n' for name in STUBS)


def run(root):
    with ZipFile(root/'Source/Scripts/af.zip') as z:
        def function(name):
            return z.read('data/af/functions/'+name+'.mcfunction').decode()
        path = function('music/menu').splitlines()[0].split('run function af:')[-1]
        packet = json.loads(function(path).splitlines()[0].split(' set value ')[1])
    args = [packet['body']]
    for button in packet['buttons']:
        args.extend([str(button['id']),button['name']])
    with TemporaryDirectory(dir=root.parent) as tmp:
        work = Path(tmp)
        with ZipFile(root/'Client/Pocket-Forge.zip') as z:
            (work/'pocket.jar').write_bytes(z.read('mods/afpocket-6.0.0.jar'))
        # Resolve the client-side annotation on Stage without loading Forge.
        (work/'Dist.java').write_text('package net.minecraftforge.api.distmarker; public enum Dist {CLIENT}')
        files = ['Dist.java']
        for name, source in STUBS.items():
            package, cls = name.rsplit('.',1)
            file = work/(cls+'.java')
            file.write_text('package net.minecraft.'+package+';\n'+IMPORTS+'public '+source,encoding='utf8')
            files.append(file.name)
        test = Path(__file__).with_name('RadioUI.java').resolve()
        opts = ['-J-XX:-UsePerfData','-J-Djava.io.tmpdir=.']
        subprocess.run(['javac',*opts,'--release','17','-encoding','UTF-8','-cp','pocket.jar',
                        '-d','.',*files,str(test)],cwd=work,check=True)
        subprocess.run(['java','-XX:-UsePerfData','-Djava.io.tmpdir=.','-cp','.'+os.pathsep+'pocket.jar',
                        'af.pocket.RadioUI',*args],cwd=work,check=True)


if __name__ == '__main__':
    run(Path(sys.argv[1]).resolve())
