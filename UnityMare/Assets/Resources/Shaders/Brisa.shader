Shader "Mare/Brisa" {
 Properties { _Destino ("Destino", Float) = 1 }
 SubShader {
    Tags {"RenderPipeline"="UniversalPipeline" "Queue"="Transparent+15" "RenderType"="Transparent"}
    Cull Off ZWrite Off Blend SrcAlpha [_Destino]
    Pass {
        HLSLPROGRAM
        #pragma vertex entrada
        #pragma fragment pintar
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        struct Vertice{float4 p:POSITION;float2 uv:TEXCOORD0;float2 id:TEXCOORD1;};
        struct Tela{float4 p:SV_POSITION;half4 cor:COLOR;float2 uv:TEXCOORD0;float halo:TEXCOORD1;};
        float4 _MareCima;
        Tela entrada(Vertice i){
            Tela o;
            float tempo=_Time.y,t=i.id.y,sol=_MareCima.a;
            float3 p=i.p.xyz;
            float fase=tempo*(.58+t)+63.*t;
            float tam=1.48+.06*sin(fase),intensidade=.83-.79*sol;
            half3 cor=half3(1.5,.51,.096);
            o.halo=i.id.x;
            float2 giro=i.uv;
            if(i.id.x<1.5){
                float neve=i.id.x;
                float3 dimensao=float3(28,14,28);
                p+=float3(tempo*.48+sin(fase),lerp(.18*tempo+sin(fase)*.37,-tempo*(.71+t),neve),.52*cos(fase));
                float3 delta=(frac((p-_WorldSpaceCameraPos)/dimensao+.5)-.5)*dimensao;
                p=delta+_WorldSpaceCameraPos;
                float dist=length(delta);
                intensidade=(.54+.42*sin(tempo*2.+t*31.))*smoothstep(.78,2.,dist)*(1.-smoothstep(8.,13.,dist))*(1.-smoothstep(5.,7.,abs(delta.y)));
                tam=lerp(.033,.018,neve)+.014*t;
                cor=lerp(half3(1.1,.87,.36),half3(.8,.92,1),neve);
                intensidade*=lerp(.22+.78*sol,1.,neve);
                o.halo=0.;
            }else if(i.id.x>2.5){
                float dist=distance(p,_WorldSpaceCameraPos);
                float perto=smoothstep(.64,2.,dist)*(1.-smoothstep(16.,27.,dist));
                if(i.id.x<3.5){
                    // Cada inseto volta à sua touceira, independentemente da câmera.
                    p+=float3(.89*sin(fase)+.29*sin(2.26*fase),.24*cos(fase*1.39)+.11*sin(fase*3.4),.68*cos(fase*.89));
                    float pulso=smoothstep(-.68,.94,sin(tempo*(1.73+t*1.55)+t*231.));
                    intensidade=(.065+pulso*1.25)*perto*(1.-smoothstep(.07,.86,sol));
                    tam=(.128+.194*pulso)*clamp(dist*.18,1.,2.16);
                    cor=lerp(half3(.28,1.53,.32),half3(1.7,1.31,.17),t);
                }else if(i.id.x<4.5){
                    float v=frac(tempo*(.117+.059*t)+t*47.);
                    p+=float3(v*4.+.72*sin(fase*1.71),-v*5.7+.19*sin(fase*2.),sin(fase*.9));
                    intensidade=perto*smoothstep(0.,.13,v)*(1.-smoothstep(.83,1.,v));
                    tam=.064+.079*t;cor=lerp(half3(.061,.26,.076),half3(.88,.63,.091),t)*(.18+.82*sol);
                    float a=fase*2.21;
                    giro.y*=.52*cos(fase*3.);
                    giro=float2(giro.x*cos(a)-giro.y*sin(a),giro.x*sin(a)+giro.y*cos(a));
                }else{
                    float v=frac(tempo*.172+t+.36*p.x);
                    p+=float3(v*v*3.4+.186*sin(tempo*1.77-7.*v),v*4.4,.49*v*sin(fase));
                    tam=.24+v*1.22;
                    intensidade=.33*smoothstep(0.,.12,v)*(1.-v)*(1.-smoothstep(38.,66.,dist));
                    cor=lerp(half3(.19,.22,.35),half3(.931,.908,.845),sol);
                }
            }
            float3 pos=TransformWorldToView(p);pos.xy+=giro*tam*step(.002,intensidade);
            o.p=mul(UNITY_MATRIX_P,float4(pos,1));
            o.uv=i.uv;o.cor=half4(cor,intensidade);return o;
        }
        half4 pintar(Tela i):SV_Target{
            float u=saturate(1.-length(i.uv));
            float a=i.halo<1.?smoothstep(0.,.8,u):u*u*u;
            if(i.halo>2.5&&i.halo<3.5){
                float nucleo=smoothstep(.841,.941,u);
                return half4(i.cor.rgb+nucleo*.52,i.cor.a*(.39*a+1.18*nucleo));
            }
            if(i.halo>3.5&&i.halo<4.5){
                float nervo=abs(i.uv.y-.16*sin(i.uv.x*3.));
                a=1.-smoothstep(.92,1.,abs(i.uv.x)+nervo*nervo);
                return half4(i.cor.rgb*(.72+.46*step(.03,i.uv.y)),i.cor.a*a);
            }
            return half4(i.cor.rgb,i.cor.a*a);
        }
        ENDHLSL
    }
 }
}
