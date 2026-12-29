package qa;
import java.nio.file.*;
import java.util.*;
import java.lang.reflect.*;
import java.io.*;
public class Parse {
 static Class<?> cls(String n)throws Exception{return Class.forName(n);}
 static Object field(String k,String f)throws Exception{return cls(k).getField(f).get(null);}
 static boolean matches(Class<?>[] types,Object[] args){
   if(types.length!=args.length)return false;
   for(int i=0;i<args.length;i++){
     if(args[i]==null)continue;
     if(types[i]==long.class&&args[i] instanceof Long)continue; if(types[i]==int.class&&args[i] instanceof Integer)continue;
     if(types[i]==boolean.class&&args[i] instanceof Boolean)continue;
     if(!types[i].isInstance(args[i]))return false;
   }
   return true;
 }
 static Object call(Object c,String m,Object... args)throws Exception{
  Class<?> k=c instanceof String? cls((String)c):c.getClass();
  if(m.equals("new")){for(var x:k.getConstructors())if(matches(x.getParameterTypes(),args))return x.newInstance(args);}
  for(var x:k.getMethods())if(x.getName().equals(m)&&matches(x.getParameterTypes(),args)&&(!(c instanceof String)||Modifier.isStatic(x.getModifiers()))){x.setAccessible(true);return x.invoke(c instanceof String?null:c,args);}
  throw new IllegalArgumentException(k+" "+m+" "+args.length);
 }
 static final int W=160,H=112;
 static final boolean[][][] solid=new boolean[3][W][H];
 static final Map<Object,Boolean> collision=new HashMap<>();
 static void slice(Object section,int x,int y,int z)throws Exception{
  Object getter=field("cmb","a"),pos=field("gu","b");
  var get=cls("deq").getMethod("a",int.class,int.class,int.class);
  for(int h=63;h<=65;h++)if(h>>4==y)for(int i=0;i<16;i++)for(int j=0;j<16;j++){
   Object b=get.invoke(section,i,h&15,j);
   if(!collision.containsKey(b))collision.put(b,!(boolean)call(call(b,"k",getter,pos),"b"));
   if(x>=-4&&x<6&&z>=-3&&z<4)solid[h-63][64+(x<<4)+i][48+(z<<4)+j]=collision.get(b);
  }
 }
 static void routes(){
  int[][]goals={{0,0},{0,14},{8,18},{16,18},{20,26},{66,26},{66,18},{66,10},{61,12},{71,12},{61,16},{42,12},{43,38},{65,41},{85,10},{24,41},{21,39},{83,12}};
  int[][] dist=new int[W][H]; for(int[] row:dist)Arrays.fill(row,-1);
  // Simulate the unlocked state of the apartment after the key is used.
  solid[1][130][66]=solid[2][130][66]=false;
  ArrayDeque<int[]> queue=new ArrayDeque<>(); queue.add(new int[]{64,48,0});
  while(!queue.isEmpty()){
   var pt=queue.removeFirst(); int x=pt[0],z=pt[1],d=pt[2];
   if(x<0||z<0||x>=W||z>=H||dist[x][z]>=0||!solid[0][x][z]||solid[1][x][z]||solid[2][x][z])continue;
   dist[x][z]=d;
   for(int i:new int[]{-1,1}){queue.add(new int[]{x+i,z,d+1});queue.add(new int[]{x,z+i,d+1});}
  }
  for(var g:goals){
   int x=g[0]+64,z=g[1]+48;
   if(dist[x][z]<0)throw new AssertionError("unreachable "+Arrays.toString(g));
   System.out.println("grid x="+g[0]+" z="+g[1]+" from seat="+dist[x][z]);
  }
 }

 static void validateWorld(Path world,int expected)throws Exception{
  var w=world.toAbsolutePath().normalize();
  Object storage=call("dyy","b",w.getParent());
  try(AutoCloseable access=(AutoCloseable)call(storage,"c",w.getFileName().toString())){
   Object config=Objects.requireNonNull(call(access,"d"));
   System.out.println("World data config="+config);
   Object repo=call("akl","a",access);
   Object packs=call("adj$d","new",repo,config,false,false);
   Object init=call("adj$c","new",packs,field("dt$a","b"),2);
   Object supplier=Proxy.newProxyInstance(Parse.class.getClassLoader(),new Class[]{cls("adj$f")},(p,m,a)->{
    Object ctx=a[0],gen=call(ctx,"c"),dimensions=call(ctx,"d");
    Object ops=call("aco","a",field("rc","a"),gen);
    Object pair=Objects.requireNonNull(call(access,"a",ops,call(ctx,"b"),call(dimensions,"d",field("jc","aI")),call(gen,"d")),"level.dat rejected");
    return call("adj$b","new",call(pair,"getFirst"),call(call(pair,"getSecond"),"b"));
   });
   Object factory=Proxy.newProxyInstance(Parse.class.getClassLoader(),new Class[]{cls("adj$e")},(p,m,a)->call("adk","new",a));
   java.util.concurrent.Executor inline=Runnable::run;
   var future=(java.util.concurrent.CompletableFuture<?>)call("adj","a",init,supplier,factory,inline,inline);
   try(AutoCloseable stem=(AutoCloseable)future.get()){
    Object library=call(call(stem,"b"),"a");
    Map<?,?> all=(Map<?,?>)call(library,"a");
    long n=all.keySet().stream().filter(k->k.toString().startsWith("af:")).count();
    System.out.println("WorldLoader af functions="+n);
    if(n!=expected)throw new IllegalStateException("Unexpected function count");
    for(String name:List.of("load","tick")){
     Collection<?> tag=(Collection<?>)call(library,"b",call("acq","new","minecraft",name));
     System.out.println(name+"="+tag.stream().map(Object::toString).toList());
     if(tag.isEmpty())throw new IllegalStateException("Empty "+name);
    }
   }
  }
  if(Files.exists(w.resolve("data/map_327.dat"))){
   Object tags=call(call("rb","a",w.resolve("data/map_327.dat").toFile()),"p","data");
   Object restored=call(call("dyo","b",tags),"a",call("qr","new"));
   int banners=((List<?>)call(restored,"c","banners",10)).size();
   if(!(boolean)call(restored,"q","locked")||!(boolean)call(restored,"q","trackingPosition")||((byte[])call(restored,"m","colors")).length!=16384||banners==0)throw new IOException("Damaged map");
   System.out.println("MapItemSavedData 327 round trip OK, banners="+banners);
  }

  int chunks=0,sections=0;
  Field f=cls("dey").getDeclaredField("h"); f.setAccessible(true);
  var codec=(com.mojang.serialization.Codec)f.get(null);
  var ops=(com.mojang.serialization.DynamicOps)field("rc","a");
  for(Path region:Files.list(w.resolve("region")).filter(p->p.toString().endsWith(".mca")).toList()){
   String[] parts=region.getFileName().toString().split("[.]");
   int x0=Integer.parseInt(parts[1])*32,z0=Integer.parseInt(parts[2])*32;
   try(AutoCloseable rf=(AutoCloseable)call("dfd","new",region,region.getParent(),false)){
    for(int x=x0;x<x0+32;x++)for(int z=z0;z<z0+32;z++){
     try(DataInputStream in=(DataInputStream)call(rf,"a",call("clt","new",x,z))){
      if(in==null)continue;
      Object chunk=cls("rb").getMethod("a",DataInput.class).invoke(null,in);
      if(!call(chunk,"h","xPos").equals(x)||!call(chunk,"h","zPos").equals(z))throw new IOException("Bad chunk "+x+" "+z);
      chunks++;
      for(Object sec:(List<?>)call(chunk,"c","sections",10)){
       Object states=call(sec,"p","block_states");
       if(states.toString().equals("{}"))continue;
       var r=codec.parse(ops,states);
       if(r.error().isPresent())throw new IOException("Bad palette "+x+" "+z+" "+r.error());
       slice(r.result().get(),x,(byte)call(sec,"f","Y"),z); sections++;
      }
     }
    }
   }
  }
  System.out.println("RegionFile chunks="+chunks+" decoded palettes="+sections);
  routes(); if(chunks==0||sections==0)throw new IllegalStateException("Missing world");
 }

 public static void main(String[] args) throws Exception {
  call("aa","a"); call("acs","a");
  Object commands=call("dt","new",field("dt$a","b"),call("dm","a",call("me","a"),field("cay","f")));
  Object dispatcher=call(commands,"a");
  Object src=call("ds","new",field("dr","a"),field("eei","b"),field("eeh","a"),null,2,"",call("sw","h"),null,null);
  Path world=Path.of(args[0]);
  int n=0, errors=0, lines=0;
  Path root=world.resolve("datapacks/af/data/af/functions");
  for (Path f:Files.walk(root).filter(p->p.toString().endsWith(".mcfunction")).toList()) {
   String id=root.relativize(f).toString().replace((char)92,'/').replace(".mcfunction","");
   try { var fn=call("dn","a",call("acq","new","af",id),dispatcher,src,Files.readAllLines(f)); n++; lines+=Array.getLength(call(fn,"b")); }
   catch(InvocationTargetException e){System.err.println("ERROR "+id+" "+e.getCause()); errors++;}
  }
  System.out.println("Parsed functions="+n+" commands="+lines+" errors="+errors);
  if(Files.exists(world.resolve("level.dat")))validateWorld(world,n);
  System.exit(errors>0||n==0?1:0);
 }
}





