package qa;

import java.util.*;

// Isolated encounter fixture, not a real-time playthrough. Position bots within melee range
// and send vanilla attack packets. A phase must never complete by setting a kill counter.
public final class Coldstore extends Dinner {
    static void require(boolean ok,String message) {
        if(!ok) throw new AssertionError(message);
    }
    static List<Object> tagged(String tag)throws Exception{
        var result=new ArrayList<Object>();
        for(Object e:(Iterable<?>)call(level,"y")){
            if(((Set<?>)call(e,"ag")).contains(tag)&&(boolean)call(e,"bs"))result.add(e);
        }
        return result;
    }
    static void enter(Object a,Object b)throws Exception{
        pick(a,1090); pick(a,1091);
        if(!solo){expect("night",0);pick(b,1091);}
        expect("night",21);expect("cold",1);expect("battleDiff",1);expect("oldDiff",0);
        require(tagged("pierMob").size()==(solo?4:5),"initial attackers");
        expect("rescues",solo?2:3);
        if(!((Set<?>)call(a,"ag")).contains("af_quiet")){
            require(personal("PlayerA","cue")==3&&personal("PlayerA","length")==3752,"wrong cold store clip");
        }
    }
    static void equip(Object player,boolean combat)throws Exception {
        Object inv=call(player,"fN");
        int sword=-1,total=0;
        for(int i=0;i<=40;i++){
            String item=call(inv,"a",i).toString();
            if(item.contains("diamond_sword"))sword=i;
            if(item.contains("diamond_sword")||item.contains("bow")||item.contains("shield")||item.contains("arrow"))total++;
        }
        require(total==(combat?4:0),"kit count "+total);
        if(combat){
            require(sword>=0&&sword<9,"missing sword");
            cls("byn").getField("l").setInt(inv,sword);
        }
    }
    static void approach(Object player,Object target)throws Exception{
        double x=(double)call(target,"dn"),z=(double)call(target,"dt");
        cls("bfj").getMethod("e",double.class,double.class,double.class).invoke(player,x,-52.,z+(z<3?1.3:-1.3));
    }
    // EmbeddedChannel has no connection tick. Run ServerPlayer.doTick for the
    // equipped attributes, weapon cooldown and status effects on each world tick.
    static Object first,second;
    static void combatTicks(int n)throws Exception{
        for(int i=0;i<n;i++){
            call(first,"m");
            if(!solo)call(second,"m");
            call(srv,"b",(java.util.function.BooleanSupplier)()->false);
            require((boolean)call(first,"bs") && (boolean)call(second,"bs"),"bot died during encounter");
        }
    }
    static void strike(Object player,Object target)throws Exception{
        require((boolean)call(player,"bs"),"dead attacker");
        approach(player,target);
        call(cls("aig").getField("c").get(player),"a",call("zt","a",target,false));

        combatTicks(15);
    }
    static void fight(int phase,Object a,Object b,String tag)throws Exception{
        int i=0;
        while(score("#cold")==phase&&i<65){
            var enemies=tagged(tag);
            if(enemies.isEmpty()){ tick(2); break; }
            strike(i%2==0?a:b,enemies.get(0));
            i++;
        }
        require(i>0&&i<65,"stuck phase "+phase);
    }
    static void verify(Object a,Object b)throws Exception{
        first=a;second=b;
        pick(a,1090);pick(a,1091);expect("night",0);
        seed("q",16);seed("exam",0);
        pick(a,1090);pick(b,1092);pick(a,1091);expect("night",0);
        enter(a,b);equip(a,true);
        pick(a,82);require(personal("PlayerA","cue")==0,"stop ignored");
        pick(a,83);pick(a,83);
        require(personal("PlayerA","cue")==3,"cold store resume");
        if(!solo)require(personal("PlayerB","cue")==3,"peer muted");
        pick(a,411);expect("night",0);expect("restored60",0);equip(a,false);
        require(tagged("pierMob").isEmpty()&&personal("PlayerA","cue")==0,"abandoned mobs or music");
        int cash=personal("PlayerA","cash"),otherCash=solo?0:personal("PlayerB","cash");
        enter(a,b);
        combatTicks(5); // Let the entry heal resolve before simulating damage.
        // Inject a low-health fixture only for the rescue / loss path.
        for(int n=score("#rescues");n>=0;n--){
            cls("bfz").getMethod("t",float.class).invoke(a,5f);
            combatTicks(4);
            expect("night",n==0?0:21);
            expect("rescues",n-1);
            require((float)call(a,"er")>6,"missing heal");
        }
        require(tagged("pierMob").isEmpty() && personal("PlayerA","cash")==cash,"loss cleanup");
        for(int run=0;run<2;run++){
            enter(a,b);equip(a,true);equip(b,true);combatTicks(16);
            fight(1,a,b,"pierMob");expect("cold",2);
            Object guard=tagged("sealed60").get(0);
            float before=(float)call(guard,"er");
            strike(a,guard);
            require((float)call(guard,"er")==before,"unbroken shield");
            fight(2,a,b,"lock60");expect("cold",3);
            fight(3,a,b,"pierMob");expect("cold",4);
            expect("hp60",solo?64:80);
            pick(a,410);
            if(!solo)pick(b,410);
            int start=score("#pulse");
            combatTicks(105);
            expect("pulse",(start+105)%103);
            fight(4,a,b,"pierMob");
            expect("night",0);expect("pierWon",1);expect("rage60",1);
            require(personal("PlayerA","cash")==cash+120,"first clear pay");
            if(!solo)require(personal("PlayerB","cash")==otherCash+120,"second player pay");
            expect("restored60",0);expect("q",16);
            equip(a,false);equip(b,false);
        }
        System.out.println("COLDSTORE PASS "+(solo?"solo":"duo"));
    }
}
