Shader "Mare/Rastro" {
 SubShader {
    Tags {"RenderPipeline"="UniversalPipeline" "Queue"="Transparent" "RenderType"="Transparent"}
    Cull Off ZWrite Off
    Blend SrcAlpha One
    Pass {
        HLSLPROGRAM
        #pragma vertex entrada
        #pragma fragment pintar
        #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
        struct Vertice{float4 p:POSITION;half4 cor:COLOR;float2 uv:TEXCOORD0;};
        struct Tela{float4 p:SV_POSITION;half4 cor:COLOR;float2 uv:TEXCOORD0;};
        Tela entrada(Vertice i){
            Tela o;
            o.p=TransformObjectToHClip(i.p.xyz);
            o.cor=i.cor;o.uv=i.uv;
            return o;
        }
        half4 pintar(Tela i):SV_Target{
            half borda=abs(i.uv.y*2.-1.);
            half linha=1.-smoothstep(.015,.141,borda);
            half forca=(1.-smoothstep(.09,1.,borda))*.43+.63*linha;
            return half4(lerp(i.cor.rgb,half3(1.,.93,.68),linha),forca*i.cor.a);
        }
        ENDHLSL
    }
 }
}
