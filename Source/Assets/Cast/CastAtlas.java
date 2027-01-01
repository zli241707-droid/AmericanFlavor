import java.awt.image.BufferedImage;
import java.io.File;
import java.nio.file.Files;
import java.nio.file.Path;
import javax.imageio.ImageIO;

/** Bake the head meshes into Minecraft's 32x16 cube UV layout (8 texels per unit).
 *  Only the front material references the four supplied photographs. Each row of
 *  the UV cage is {source v, left u, right u}. The rest is original pixel art.
 *  Run with Java 17 and four local source files, in the order below.
 */
public final class CastAtlas {
    static final int SIDE=128;
    record Material(String id,int w,int h,int hair,int skin,int accessory,double light,int[][] uv) {}
    static final Material[] CAST={
        new Material("wan",904,1966,0x24212b,0xc98d72,0x4e3446,1.05,new int[][]{
            {555,196,813},{732,187,820},{844,178,827},{999,214,798},{1158,244,752},{1334,275,702}}),
        new Material("xiao",960,1280,0x372223,0xd59c7a,0x72416c,1,new int[][]{
            {288,237,776},{420,249,750},{563,264,744},{726,275,733},{843,292,718},{980,320,687}}),
        new Material("jiale",878,1900,0x18131d,0xc58279,0x426776,2.48,new int[][]{
            {295,313,876},{435,299,876},{575,308,876},{787,300,876},{950,365,860},{1112,391,827}}),
        new Material("okie",569,1024,0x241e21,0xca8a66,0xb97534,1.13,new int[][]{
            {169,141,414},{234,128,437},{308,143,428},{377,156,409},{448,168,393},{513,170,385}})
    };
    static int shade(int c,double light){
        int out=0;
        for(int shift=0;shift<=16;shift+=8)
            out|=Math.min(255,Math.max(0,(int)Math.round(((c>>shift)&255)*light)))<<shift;
        return out;
    }
    static int face(Material m, BufferedImage src, double u,double v){
        double n=v*(m.uv.length-1);
        int row=(int)n;
        int[] a=m.uv[row],b=m.uv[row+1];
        double t=n-row, y=a[0]+t*(b[0]-a[0]),l=a[1]+t*(b[1]-a[1]),r=a[2]+t*(b[2]-a[2]);
        // Keep a flat center. Wrap the outer columns of the cheeks at the edges.
        double mid=(l+r)/2,half=(r-l)/2, x=mid+(2*u-1)*half;
        int c=src.getRGB((int)x,(int)y);
        return shade(c,m.light);
    }
    static int material(Material m,int panel,int x,int y){
        // 16 by 16, shared by the two temples. x=0 touches the front.
        int noise=((x*23+y*13+(x*y)%7)%9)-4;
        int hair=shade(m.hair,1+noise*.038),skin=shade(m.skin,1+noise*.018);
        if(panel==0)return hair;
        if(panel==1)return y<4?hair:shade(skin,.84);
        if(panel==2)return y<13+(x*3%7)/4?hair:shade(skin,.73);
        int ear=shade(m.skin,1.05);
        boolean sideburn=x<=2&&y<=8+(x>0?2:0);
        int c=(sideburn||y<5+x/4||x>10&&y<14)?hair:skin;
        if(x>=4&&x<=8&&y>=7&&y<=11&&!(y==7&&x==4))c=(x==6&&y>7&&y<11)?shade(skin,.79):ear;
        if(m.id.equals("wan")&&y==6&&x<=7)c=m.accessory;
        if(m.id.equals("xiao")&&x>=4&&x<=9&&y>=6&&y<=11)c=x==4||x==9||y==6||y==11?0x161726:m.accessory;
        if(m.id.equals("xiao")&&x>=6&&x<=7&&y<6)c=m.accessory;
        return c;
    }
    static void bake(Material m, File input, Path output) throws Exception {
        BufferedImage src=ImageIO.read(input);
        if(src==null||src.getWidth()!=m.w||src.getHeight()!=m.h)throw new IllegalArgumentException(m.id+" UV mismatch");
        BufferedImage skin=new BufferedImage(SIDE*4,SIDE*2,BufferedImage.TYPE_INT_RGB);
        for(int y=0;y<SIDE;y++)for(int x=0;x<SIDE;x++){
            int r=0,g=0,b=0;
            for(int j=0;j<4;j++)for(int i=0;i<4;i++){
                int c=face(m,src,(x+(i+.5)/4)/SIDE,(y+(j+.5)/4)/SIDE);
                r+=c>>16&255;g+=c>>8&255;b+=c&255;
            }
            int c=(r/16<<16)|(g/16<<8)|(b/16);
            int u=x*16/SIDE,v=y*16/SIDE;
            skin.setRGB(x+SIDE,y+SIDE,c);
            skin.setRGB(x,y+SIDE,material(m,3,15-u,v));
            skin.setRGB(2*SIDE+x,y+SIDE,material(m,3,u,v));
            skin.setRGB(3*SIDE+x,y+SIDE,material(m,2,u,v));
            skin.setRGB(x+SIDE,y,material(m,0,u,v));
            skin.setRGB(2*SIDE+x,y,material(m,1,u,v));
            // Extra islands for the topknot, and a mini portrait for the phone.
            skin.setRGB(x,y,material(m,0,u,v));
        }
        for(int size:new int[]{64,32,16}){
            int step=SIDE/size;
            for(int j=0;j<size;j++)for(int i=0;i<size;i++){
                int r=0,g=0,b=0;
                for(int sy=0;sy<step;sy++)for(int sx=0;sx<step;sx++){
                    int c=skin.getRGB(SIDE+i*step+sx,SIDE+j*step+sy);
                    r+=c>>16&255;g+=c>>8&255;b+=c&255;
                }
                int count=step*step;
                skin.setRGB(4*SIDE-size*2+i,j,(r/count<<16)|(g/count<<8)|(b/count));
            }
        }
        if(!ImageIO.write(skin,"png",output.resolve(m.id+".png").toFile()))throw new IllegalStateException("PNG export");
    }
    public static void main(String[] args)throws Exception{
        if(args.length!=5)throw new IllegalArgumentException("CastAtlas <output> <Wan> <Chen Xiaosheng> <Chen Jiale> <Okie>");
        Path output=Path.of(args[0]);Files.createDirectories(output);
        for(int i=0;i<CAST.length;i++)bake(CAST[i],new File(args[i+1]),output);
    }
}
