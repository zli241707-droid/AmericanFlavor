package qa;

// Use Smoke's embedded server, real interaction packets and player triggers.
public class Dinner extends Smoke {
    static void expect(String key, int expected) throws Exception {
        int got = score("#" + key);
        if (got != expected) throw new AssertionError(key + ": expected " + expected + ", got " + got);
    }
    static void seed(String key, int value) throws Exception {
        call(call(board,"c","#"+key,call(board,"d","af")), "b", value);
        expect(key,value);
    }
    static void verify(Object a, Object b) throws Exception {
        // Scope the fixture to a completed itinerary. Do not bypass any dinner step.
        seed("q",16); seed("trip",8); seed("save8",6); seed("done3",solo ? 1 : 0);
        seed("patience",4);
        int trust=score("#trust");
        pick(a,405); expect("night",8); expect("phase",6);
        pick(a,555); expect("phase",6); // too far
        click(a,"lastcall"); pick(a,555); expect("phase",7);
        pick(a,970);
        if (((java.util.Set<?>)call(a,"ag")).contains("af_listening")) throw new AssertionError("music while off");
        click(b,"seat51"); expect("phase",7);
        click(b,"bag51"); expect("phase",8);
        pick(a,411); expect("night",0); pick(b,405); expect("phase",8);
        click(a,"seat51"); expect("phase",9);
        pick(a,982); expect("done8",0);
        click(a,"sit60"); pick(a,solo ? 980 : 981); expect("phase",10);
        if (!solo) {
            click(b,"sit60"); pick(b,982); expect("done8",0);
        }
        pick(a,983); pick(a,982); expect("done8",0);
        pick(a,411); pick(a,405); expect("phase",10);
        click(b,"sit60"); pick(b,982); expect("night",0); expect("done8",1);
        expect("trip",9); expect("kept60",solo ? 1 : 2);
        pick(a,982); pick(b,555); pick(b,405); expect("night",0);
        expect("patience",6); expect("trust",trust+1);
        tick(470); expect("winter",solo ? 1 : 0);
        System.out.println("DINNER PASS " + (solo ? "solo" : "duo"));
    }
}
