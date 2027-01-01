Shader "Mare/Horizonte" {
Properties { _Ceu("Céu",Float)=0 }
SubShader {
 Tags{"RenderPipeline"="UniversalPipeline" "Queue"="Geometry+10"}
 Cull Off
 Pass{
  HLSLPROGRAM
  #pragma target 3.0
  #pragma vertex vert
  #pragma fragment frag
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
  #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
  struct Tela{float4 p:SV_POSITION;float3 mundo:TEXCOORD0;};
  float _Ceu;
  float4 _MareCima,_MareLinha;
  float _Poente;
  TEXTURE2D(_Costa);SAMPLER(sampler_Costa);
  Tela vert(float4 p:POSITION){
     Tela o;o.mundo=TransformObjectToWorld(p.xyz);o.p=TransformWorldToHClip(o.mundo);return o;
  }
  float r(float2 p){float3 a=frac(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return frac((a.x+a.y)*a.z);}
  float n(float2 p){
     float2 a=frac(p),b=floor(p);a=a*a*(3.-2.*a);
     return lerp(lerp(r(b),r(b+float2(1,0)),a.x),lerp(r(b+float2(0,1)),r(b+1),a.x),a.y);
  }
  half4 frag(Tela i):SV_Target{
     float3 d=normalize(i.mundo-_WorldSpaceCameraPos);
     float3 c=_MareLinha.rgb;
     Light luz=GetMainLight();
     if(_Ceu>.5){
        float y=max(0.,d.y);
        c=lerp(c,_MareCima.rgb,pow(smoothstep(-.047,.76,y),.47));
        float2 uv=d.xz*2./(y+.11)-float2(.023,.007)*_Time.y;
        float camada=n(uv*.64)+.336*n(uv*2.42)+.144*n(uv*6.2)+.061*n(uv*13.41)-.36*y;
        float foco=saturate(dot(luz.direction,d));
        // Véu alto com deriva diferente das nuvens baixas, recortadas contra o sol.
        float2 cirros=d.xz/(.24+y)*float2(1.46,6.8)+float2(.012,-.003)*_Time.y;
        float alto=n(cirros)+.32*n(cirros*2.72);
        float pano=smoothstep(.67,1.06,alto)*smoothstep(.045,.4,y);
        c+=float3(.173,.138,.135)*pano*_MareCima.a;
        float nuvem=smoothstep(.754,.797,camada)*smoothstep(.01,.136,y);
        float altura=smoothstep(.72,1.19,camada+.16*n(uv*2.47));
        float3 tinta=lerp(_MareLinha.rgb*float3(.936,.887,.962),lerp(_MareLinha.rgb*1.24,float3(1.01,.989,.963),_MareCima.a),altura);
        float noite=1.-_MareCima.a;
        float volume=n((uv-float2(.066,.059)-.118*luz.direction.xz)*.64)+.29*n(uv*2.42-.19);
        float topo=smoothstep(-.03,.145,camada+.36*y-volume);
        float borda=1.-smoothstep(.76,.92,camada);
        tinta*=lerp(float3(.59,.679,.873),float3(1.18,1.11,1.04),topo*.77+altura*.23);
        tinta+=borda*(.38+.62*topo)*float3(.43,.314,.216)*_MareCima.a;
        tinta=lerp(tinta,float3(.78,.38,.22)*(.6+.8*altura),_Poente*.54);
        c+=luz.color*(.28*pow(foco,10.)+.34*pow(foco,90.)+smoothstep(.9981,.99855,foco))*_MareCima.a;
        float2 p=d.xz/(.74+y)*226.;
        float estrela=r(floor(p));
        float brilho=step(.968,estrela)*(1.-smoothstep(.017,.327,length(frac(p)-.5)));
        c+=brilho*(.63+.37*sin(132.*estrela+_Time.y*2.12))*noite*smoothstep(.01,.21,y);
        float lua=distance(d,normalize(float3(.182,.317,-1.)));
        float crateras=.93+.104*n(d.xy*117.);
        c+=float3(.61,.88,1.)*noite*(.33*exp(-lua*8.)+crateras*(1.-smoothstep(.042,.044,lua)));
        c=lerp(c,tinta,nuvem*(1.-noite*.44));
        c+=float3(1.,.74,.48)*pow(foco,23.)*(.093+.36*borda*nuvem)*_MareCima.a;
        c+=float3(.128,.247,.426)*noite*exp(-lua*7.)*(1.-.51*nuvem);
     }else{
        float2 p=i.mundo.xz;
        float t=_Time.y;
        float a=n(p*float2(.238,.981)+t*.265)+.37*n(p*.795-t*.542);
        float b=n(p*.429+t*.246);
        float perto=1.-smoothstep(21.,62.,distance(p,_WorldSpaceCameraPos.xz));
        float2 ondas=float2(sin(dot(p,float2(.74,.37))-t*1.63),sin(dot(p,float2(-.39,1.43))-t*2.41));
        float3 nor=normalize(float3((a-.72)*.165+.044*ondas.x,1.,(b-.5)*.14+.038*ondas.y));
        float f=pow(1.-saturate(dot(-d,nor)),4.);
        float dist=length(p+float2(25,14));
        float3 mar=lerp(float3(.018,.646,.645),float3(.013,.14,.46),smoothstep(72.,141.,dist+6.*b));
        float profundidade=5.-10.2*SAMPLE_TEXTURE2D(_Costa,sampler_Costa,(p+float2(150.25,132.25))/256.).g;
        float linha=profundidade+.26*b+.11*sin(t*2.21+p.x*.45);
        float espuma=(1.-smoothstep(.13,.47,linha))+.61*(1.-smoothstep(.016,.12,abs(linha-.65-.12*sin(t*1.71))))*smoothstep(.39,.7,a);
        mar=lerp(float3(.117,.754,.667),mar,smoothstep(0.,4.6,profundidade));
        // Faixas de luz quebradas nas águas rasas e espumas em dois ritmos.
        float2 fundo=p+float2(b,a)*.74+.116*ondas;
        float nervura=abs(n(fundo*1.28-.126*t)-n(fundo*.91+.19*t));
        mar+=float3(.24,.317,.236)*perto*(1.-smoothstep(.43,3.6,profundidade))*(1.-smoothstep(.012,.067,nervura));
        float crista=abs(linha-1.06-.24*sin(1.39*t+1.61*b)-.19*a);
        espuma+=perto*.73*(1.-smoothstep(.03,.098,crista))*smoothstep(.54,.89,a);
        mar+=smoothstep(1.04,1.134,a)*.34;
        mar=lerp(mar,float3(.81,.978,1),saturate(espuma));
        mar*=.29+.71*_MareCima.a;
        float3 reflexo=reflect(d,nor);
        float luzAlta=n(reflexo.xz*1.38/(max(.01,reflexo.y)+.11)-float2(.016,.004)*t);
        mar+=float3(.18,.211,.243)*smoothstep(.5,.84,luzAlta)*(.21+.79*f)*_MareCima.a;
        float faisca=pow(saturate(dot(reflexo,luz.direction)),130.);
        float lua=pow(saturate(dot(reflexo,normalize(float3(.182,.317,-1.)))),158.);
        mar+=luz.color*(faisca+.32*pow(faisca,.21)*smoothstep(.64,.78,a));
        mar+=float3(.39,.76,.98)*lua*(1.-_MareCima.a);
        mar=lerp(mar,lerp(_MareLinha.rgb,_MareCima.rgb,saturate(reflexo.y)),.31*f);
        c=lerp(mar,c,max(.68*f,smoothstep(68.,196.,length(i.mundo-_WorldSpaceCameraPos))));
     }
     return half4(c,1);
  }
  ENDHLSL
 }
}
}
