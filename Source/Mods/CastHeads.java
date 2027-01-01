package af.pocket;

import com.mojang.blaze3d.vertex.PoseStack;
import java.lang.invoke.MethodHandles;
import java.lang.invoke.MethodType;
import java.util.EnumSet;
import net.minecraft.client.model.EntityModel;
import net.minecraft.client.model.HeadedModel;
import net.minecraft.client.model.geom.ModelPart;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.RenderType;
import net.minecraft.client.renderer.entity.LivingEntityRenderer;
import net.minecraft.client.renderer.entity.VillagerRenderer;
import net.minecraft.client.renderer.entity.layers.RenderLayer;
import net.minecraft.client.renderer.entity.player.PlayerRenderer;
import net.minecraft.core.Direction;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.LivingEntity;
import net.minecraft.world.entity.npc.Villager;
import net.minecraftforge.api.distmarker.Dist;
import net.minecraftforge.client.event.EntityRenderersEvent;
import net.minecraftforge.eventbus.api.SubscribeEvent;
import net.minecraftforge.fml.common.Mod;

/** Head bone layer. No global skin override and no mutation of shared vanilla models. */
@Mod.EventBusSubscriber(modid="afpocket",value=Dist.CLIENT,bus=Mod.EventBusSubscriber.Bus.MOD)
public final class CastHeads {
    private CastHeads() {}

    @SubscribeEvent
    public static void layers(EntityRenderersEvent.AddLayers event) {
        if(event.getEntityRenderer(EntityType.f_20492_) instanceof VillagerRenderer npc) attach(npc);
        for(String skin:event.getSkins()){
            if(event.getPlayerSkin(skin) instanceof PlayerRenderer player) attach(player);
        }
    }

    private static <T extends LivingEntity,M extends EntityModel<T> & HeadedModel>
    void attach(LivingEntityRenderer<T,M> renderer) {
        // Forge makes addLayer public via its access transformer. Our offline compiler
        // uses the untransformed SRG jar, so link the public member once at load time.
        try {
            var add=MethodHandles.publicLookup().findVirtual(LivingEntityRenderer.class,"m_115326_",
                    MethodType.methodType(boolean.class,RenderLayer.class));
            boolean mounted=(boolean)add.invoke(renderer,new Head<>(renderer));
            if(!mounted)throw new IllegalStateException("Cannot mount cast layer");
        } catch (Throwable failure) {
            throw new IllegalStateException("American Flavor requires Forge 47.4.29 addLayer",failure);
        }
    }

    static Cast identify(LivingEntity entity) {
        if(entity.m_20145_() || Pocket.state()==null)return null;
        if(entity==Pocket.mc().f_91074_)return Cast.OKIE;
        if(!(entity instanceof Villager))return null;
        var card=entity.m_21206_().m_41783_();
        return card==null?null:Cast.guest(card.m_128461_("AFRole"));
    }

    private static final class Head<T extends LivingEntity,M extends EntityModel<T> & HeadedModel>
            extends RenderLayer<T,M> {
        static final ModelPart.Cube HEAD=new ModelPart.Cube(0,0,-4,-8,-4,8,8,8,0,0,0,false,32,16,EnumSet.allOf(Direction.class));
        static final ModelPart.Cube KNOT=new ModelPart.Cube(0,0,-1,-9.38f,-.95f,2,1.4f,2,0,0,0,false,32,16,EnumSet.allOf(Direction.class));
        Head(LivingEntityRenderer<T,M> owner){super(owner);}

        @Override public void m_6494_(PoseStack pose,MultiBufferSource buffers,int light,T entity,
                float swing,float amount,float partial,float age,float yaw,float pitch) {
            Cast cast=identify(entity);
            if(cast==null)return;
            pose.m_85836_();
            try{
                m_117386_().m_5585_().m_104299_(pose);
                // The villager nose reaches z=-6 and y=1 in model units.
                // Enclose it and its hat without changing hit boxes or click targets.
                if(cast==Cast.OKIE){
                    pose.m_85837_(0,.034,0);
                    pose.m_85841_(1.15f,1.15f,1.15f);
                }else{
                    pose.m_85837_(0,1.12/16.,-.74/16.);
                    pose.m_85841_(1.288f,1.48f,1.36f);
                }
                var buf=buffers.m_6299_(RenderType.m_110458_(cast.sheet));
                int overlay=LivingEntityRenderer.m_115338_(entity,0);
                HEAD.m_171332_(pose.m_85850_(),buf,light,overlay,1,1,1,1);
                if(cast==Cast.OKIE)KNOT.m_171332_(pose.m_85850_(),buf,light,overlay,1,1,1,1);
            } finally {
                pose.m_85849_();
            }
        }
    }
}
