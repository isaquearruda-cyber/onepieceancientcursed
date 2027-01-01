Shader "Mare/Luz pintada" {
 Properties {
   _Tipo ("Superfície",Float) = 0
   _Tonalidade ("Tonalidade",Color)=(1,1,1,1)
   _Dano ("Impacto",Range(0,1))=0
   _Inercia ("Velocidade e giro",Vector)=(0,0,0,0)
   _Pano ("Frente, escala e fase",Vector)=(0,1,1,0)
   _Franja ("Mola da franja",Vector)=(0,0,0,0)
   _Nuca ("Mola da nuca",Vector)=(0,0,0,0)
 }
 SubShader {
   Tags {"RenderPipeline"="UniversalPipeline" "RenderType"="Opaque" "Queue"="Geometry"}
   Cull Off
   HLSLINCLUDE
   #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Core.hlsl"
   #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl"
   CBUFFER_START(UnityPerMaterial)
   float _Tipo;
   float _Dano;
   float4 _Inercia,_Pano,_Franja,_Nuca;
   CBUFFER_END
   UNITY_INSTANCING_BUFFER_START(Paleta)
     UNITY_DEFINE_INSTANCED_PROP(float4, _Tonalidade)
   UNITY_INSTANCING_BUFFER_END(Paleta)
   float4 _MareVento;
   float _Detalhes,_Poente;
   float4 _SombrasAtores[8];
   float4 _Moinho,_MareCima,_MareLinha,_Perigo,_SentidoGolpe;
   TEXTURE2D(_Costa);SAMPLER(sampler_Costa);
   TEXTURE2D(_Folhas);SAMPLER(sampler_Folhas);
   TEXTURE2D(_Oficina);SAMPLER(sampler_Oficina);
   TEXTURE2D(_Bosque);SAMPLER(sampler_Bosque);
   struct Dados {float4 p:POSITION;float3 n:NORMAL;float4 cor:COLOR;float2 uv:TEXCOORD0;float3 pintura:TEXCOORD1; UNITY_VERTEX_INPUT_INSTANCE_ID};
   struct Tela {float4 clip:SV_POSITION;float3 mundo:TEXCOORD0;half3 n:TEXCOORD1;half4 cor:COLOR;float3 local:TEXCOORD2;float2 extra:TEXCOORD3;float3 repouso:TEXCOORD4;};
   float3 tecido(Dados a,float3 p,float t,float vento){
     float zona=a.uv.x;
     float3 molde=a.pintura;
     float3 frente=float3(_Pano.x,0.,_Pano.y),lado=float3(_Pano.y,0.,-_Pano.x);
     float ritmo=length(_Inercia.xz);
     float fase=t*4.9+ritmo*1.4+_Pano.w;
     float3 n=TransformObjectToWorldNormal(a.n);
     float3 offset=0.;
     if(zona>=12.&&zona<=15.){
        float f=saturate(molde.y),u=molde.x;
        float onda=sin(fase-6.8*f+2.*molde.z+(zona<13.5?6.283185:2.4)*u);
        float flutua=sin(2.1*t-4.6*f+_Pano.w)+.47*vento;
        if(zona<13.5){
           // Preserva o topo da manga e as duas costuras da gola.
           float prega=sin(u*37.699112+fase-3.*f);
           offset=n*(.011+.006*prega+.005*onda)*f*(zona==12.?1.55:.91);
           offset+=f*f*(float3(.009,.008*onda,.006)*flutua-.017*_Inercia.xyz);
        }else{
           float fita=1.-step(14.5,zona);
           float3 arrasto=-_Inercia.xyz*float3(.33,.21,.33);
           arrasto-=lado*_Inercia.w*.32;
           arrasto.y+=ritmo*(.15+.04*onda)+.062*flutua;
           arrasto+=float3(.114,0.,.042)*vento+lado*flutua*.067;
           offset=f*f*arrasto*(.67+.33*fita)+f*onda*(lado*.054+float3(0.,.055,0.)-frente*.042);
           offset-=frente*(.073+.027*sin(4.*u+fase))*f;
        }
     }else if(zona==4.||zona==5.||zona==11.){
        float vinco=sin(molde.y*29.+molde.x*12.-fase+sin(33.*molde.z));
        float folga=zona==4.?1.-smoothstep(.08,.57,abs(molde.y+.18)):sin(saturate(molde.y)*3.14159);
        offset=n*(.006+.004*vinco+.003*sin(fase*.57)+.003*ritmo)*folga;
     }else if(zona==31.&&molde.z>=0.){
        // Cada seção transversal mantém a espessura ao dobrar a ponta.
        float grupo=floor(molde.z),id=frac(molde.z);
        float f=saturate(molde.y),peso=f*f*(1.8-.8*f);
        float longo=step(2.5,grupo),traseira=saturate(grupo*.48);
        float atraso=1.36+id*.78+longo*1.61;
        float pulso=sin(_Franja.w+id*6.28-atraso*f)+.48*sin(2.*_Franja.w+id*11.71-3.4*f);
        float3 arrasto=lerp(_Franja.xyz,_Nuca.xyz,traseira);
        float3 brisa=(lado*(.0078*pulso+.0035*vento)+float3(0.,.0041*pulso+.003*_Nuca.w,0.));
        float3 livre=arrasto*(.67+.29*id)+brisa;
        // A franja desvia para as laterais em vez de atravessar a testa.
        livre+=frente*max(0.,-dot(livre,frente))*(1.-traseira)*.94;
        livre-=frente*max(0.,dot(livre,frente))*traseira*.88;
        offset=peso*livre*(.83+traseira*.22+longo*.68);
        offset.y+=peso*longo*(.033*ritmo+.013*pulso);
     }else if(zona==3.){
        float f=smoothstep(.087,.238,molde.y);
        offset=(float3(.008*vento,.004*sin(fase*1.3),0.)-.016*_Inercia.xyz)*f;
     }
     return p+offset*_Pano.z;
   }
   float3 posicao(Dados a){
     float3 p=TransformObjectToWorld(a.p.xyz);
     float t=_Time.y*_MareVento.w;
     float r=sin(.44*p.x+.313*p.z-1.67*t)+.44*sin(.762*p.x-.517*p.z-3.02*t);
     r*=.82+.33*sin(t*.82-.19*p.x+.079*p.z);
     if(_Tipo==6.)p=tecido(a,p,t,r);
     if(_Moinho.w>.5&&(_Tipo==2.||_Tipo==8.||_Tipo==11.||_Tipo==21.)){
        // Abrir a vista do moinho sem deslocar a base da árvore ou a colisão.
        float3 centro=TransformObjectToWorld(float3(0.,0.,0.));
        float poda=1.-smoothstep(2.97,4.28,length(centro.xz-float2(-7,15)));
        float altura=max(0.,p.y-2.71)*poda;
        p.x-=altura*.391;p.y-=altura*.34;
     }
     if(_Tipo==8.){
        float3 centro=TransformObjectToWorld(float3(0.,0.,0.));
        float3 eixo=TransformObjectToWorld(float3(1.,0.,0.))-centro;
        float2 uv=float2(dot(a.p.xy,eixo.xz),dot(a.p.xy,float2(-eixo.z,eixo.x)));
        float dist=distance(centro,_WorldSpaceCameraPos);
        uv*=(1.-smoothstep(28.,45.,dist))*smoothstep(1.54,3.05,dist);
        float3 desloc=mul((float3x3)UNITY_MATRIX_I_V,float3(uv,0.));
        float3 ajuste=p-TransformObjectToWorld(a.p.xyz);
        p=centro+desloc+ajuste;
        p.x+=.091*r*(1.+a.p.y*.64);
     }
     if(_Tipo==2.||_Tipo==7.||_Tipo==17.)p.xz+=float2(.076,.022)*r*saturate(.86+a.p.y);
     if(_Tipo==9.){
        float2 d=p.xy-_Moinho.xy;
        float a=t*.37+.59;
        p.xy=_Moinho.xy+float2(d.x*cos(a)-d.y*sin(a),d.x*sin(a)+d.y*cos(a));
     }
     if(_Tipo==10.||_Tipo==19.||_Tipo==20.){
        float f=saturate(.5+(_Tipo==10.?a.p.y:_Tipo==20.?a.p.x:-a.p.y));
        if(_Tipo==19.)f=saturate(f/(1.-.21*abs(a.p.x*2.)));
        float fase=t*5.23-6.8*f-.91*p.x+.23*p.z;
        float dobra=sin(fase)+.35*sin(fase*1.93+3.8*a.p.y);
        float puxao=.316+.217*r+.119*dobra;
        if(_Tipo==20.){
            p.z+=f*(.43*dobra+.16*r);p.x-=.19*f*f;
            p.y+=f*(.099*sin(fase+1.2)-.135);
        }else{
            float tam=_Tipo==10.?.62:.72;
            p.z+=tam*f*(puxao+.071*sin(12.*a.p.x+3.*f-t*3.));
            p.x+=tam*f*(.154+.16*r+.045*dobra);
            p.y+=tam*f*f*(.046+.27*puxao*puxao);
        }
     }
     if(_Tipo==22.)p.y+=.047*sin((a.p.z+.5)*3.14159)*r;
     if(_Tipo==23.){
        float f=.5-a.p.y;
        float ondula=sin(3.3*t-p.x*1.54-2.74*f);
        p.z+=f*(.09+.102*r+.074*ondula);p.y+=.047*f*f*(.85+.51*ondula);
     }
     if(_Tipo==3.)p.x+=sin(p.z*1.58+t*2.1+p.y*.61)*step(.01,a.uv.x)*.076;
     if(_Tipo==4.||_Tipo==5.){
        float altura=max(0.,a.p.y);
        float2 d=p.xz-_MareVento.xz;
        float m=length(d),batida=(1.-smoothstep(.13,.84,m))*altura;
        p.xz+=.26*batida*d/max(.14,m)+float2(.14,.052)*r*altura*altura;
        p.y-=.23*batida;
     }
     return p;
   }
   ENDHLSL
   Pass {
     Name "MareForward"
     Tags {"LightMode"="UniversalForwardOnly"}
     HLSLPROGRAM
     #pragma target 3.5
     #pragma vertex entrada
     #pragma fragment pintar
     #pragma multi_compile_instancing
     #pragma instancing_options maxcount:96
     #pragma multi_compile _ _MAIN_LIGHT_SHADOWS _MAIN_LIGHT_SHADOWS_CASCADE
     #pragma multi_compile_fragment _ _SHADOWS_SOFT
     #pragma multi_compile_fragment _ _SCREEN_SPACE_OCCLUSION
     #include "Packages/com.unity.render-pipelines.universal/ShaderLibrary/AmbientOcclusion.hlsl"
     #pragma multi_compile_fragment _ _SHADOWS_SOFT_LOW _SHADOWS_SOFT_MEDIUM _SHADOWS_SOFT_HIGH
     Tela entrada(Dados a){
        UNITY_SETUP_INSTANCE_ID(a);
        Tela o;o.mundo=posicao(a);
        o.clip=TransformWorldToHClip(o.mundo);o.local=a.p.xyz;
        o.n=TransformObjectToWorldNormal(a.n);
        o.cor=a.cor*UNITY_ACCESS_INSTANCED_PROP(Paleta,_Tonalidade);
        o.extra=float2(a.uv.x,a.uv.y);o.repouso=a.pintura;
        if(_Tipo==9.){
           float t=_Time.y*.37+.59;
           o.n.xy=float2(o.n.x*cos(t)-o.n.y*sin(t),o.n.x*sin(t)+o.n.y*cos(t));
        }
        return o;
     }
     float hash(float2 p){
        float3 a=frac(p.xyx*.1031);a+=dot(a,a.yzx+33.33);return frac((a.x+a.y)*a.z);
     }
     float ruido(float2 p){
        float2 i=floor(p),f=frac(p);f=f*f*(3.-2.*f);
        return lerp(lerp(hash(i),hash(i+float2(1,0)),f.x),lerp(hash(i+float2(0,1)),hash(i+1),f.x),f.y);
     }
     // Amostragem com as derivadas da superfície original. A margem conserva o mip dentro de cada quadrante.
     half3 pintura(float2 uv,float2 q){
        float2 gradX=ddx(uv)*.47,gradY=ddy(uv)*.47;
        float2 centro=lerp(.017,.983,frac(uv));
        return SAMPLE_TEXTURE2D_GRAD(_Oficina,sampler_Oficina,(q+centro)*.5,gradX,gradY).rgb;
     }
     // A repetição espelhada conserva as bordas da pintura mesmo em superfícies curvas.
     half3 bosque(float2 uv,float2 q){
        float2 centro=.022+.956*abs(frac(uv*.5)*2.-1.);
        return SAMPLE_TEXTURE2D_GRAD(_Bosque,sampler_Bosque,(q+centro)*.5,ddx(uv)*.478,ddy(uv)*.478).rgb;
     }
     half4 pintar(Tela i):SV_Target {
        float3 p=i.mundo;
        half3 n=normalize(i.n),v=GetWorldSpaceNormalizeViewDir(p);
        Light sol=GetMainLight(TransformWorldToShadowCoord(p));
        half3 base=i.cor.rgb;
        half detalhe=i.extra.x;
        float solto=1.-saturate(abs(dot(n,v)));
        half nd=dot(n,sol.direction);
        half dia=_MareCima.a;
        float dist=distance(p,_WorldSpaceCameraPos);
        float brilho=0.;
        half3 reflexoLocal=0.;
        half4 costa=SAMPLE_TEXTURE2D(_Costa,sampler_Costa,(p.xz+float2(150.25,132.25))/256.);
        float2 lateral=abs(n.x)>.65?p.zy:p.xy;
        if(_Tipo==8.){
           half4 folha=SAMPLE_TEXTURE2D(_Folhas,sampler_Folhas,i.local.xy+.5);
           clip(folha.a-.455);
           float tinta=folha.r/max(folha.a,.46);
           base*=.62+.69*tinta;
           base+=half3(.121,.156,.032)*smoothstep(.44,.91,tinta)*folha.g;
           nd=.34+.41*folha.g;
        }else if(_Tipo==1.){
           float terra=.67*ruido(p.xz*.71)+.33*ruido(p.xz*4.1);
           float2 uv=p.xz*float2(.289,.291)+.06*(terra-.5);
           half3 lajes=pintura(uv,float2(0,1));
           float rua=smoothstep(.16,.85,detalhe+(terra-.5)*.77);
           half3 pedra=lerp(lajes*half3(.97,1.08,1.26),base*half3(.78,.87,1.12),.24);
           float gelo=smoothstep(.56,.97,base.b/(.03+base.r));
           pedra=lerp(pedra,base*(.61+.84*lajes.r),gelo);
           half3 jardim=bosque(p.xz*.38+.121*terra,float2(1,1));
           float pasto=smoothstep(.008,.136,base.g-base.r)*smoothstep(.35,1.6,p.y);
           half3 campo=base*(.57+.59*terra)*half3(.91,1.,1.11);
           campo*=lerp(.84+.47*jardim.g,.41+1.41*jardim.g,pasto);
           campo+=pasto*half3(.23,.12,.21)*jardim*smoothstep(.16,.6,jardim.b);
           base=lerp(campo,pedra,rua);
           // Relevo curto nas lajes e faixa de areia molhada na maré.
           float realce=clamp(2.77*(ddx(lajes.g)-ddy(lajes.g)),-.21,.219);
           base*=1.+realce*rua*(1.-smoothstep(8.,22.,dist));
           float molhado=(1.-smoothstep(.11,.39,p.y+.12*(terra-.5)))*(1.-rua);
           base*=lerp(half3(1.,1.,1.),half3(.57,.64,.71),molhado);
           reflexoLocal+=molhado*_MareLinha.rgb*(.044+.31*solto*solto);
           base*=lerp(half3(.76,.81,.94),half3(1.,1.,.987),smoothstep(.27,.81,ruido(.104*p.xz)));
           base*=lerp(half3(.38,.47,.59),1.,costa.r);
        }else if(_Tipo==2.||_Tipo==7.||_Tipo==17.){
           clip(dist-1.64);
           float2 uv=i.local.xy*float2(.82,.62)+float2(.13,.14)*i.local.z;
           half3 brotos=bosque(uv,float2(0,1));
           if(_Detalhes>.5&&_Tipo==2.){
              float3 blend=pow(abs(i.local),3.);
              blend/=max(.001,blend.x+blend.y+blend.z);
              brotos=blend.z*brotos+blend.x*bosque(i.local.zy*.81,float2(0,1))
                     +blend.y*bosque(i.local.xz*.82,float2(0,1));
           }
           float folha=saturate(.23+brotos.g*1.38+.25*ruido(uv*4.));
           if(_Tipo==2.)clip(.83-solto+.59*folha-.226);
           nd=nd*.51+.32*n.y+.44*(folha-.47);
           if(_Tipo==17.)base*=.81+.31*folha;
           else{
             base=lerp(base,half3(.036,.192,.099),.17*step(base.r,base.g));
             base*=lerp(half3(.18,.56,.74),half3(1.31,1.17,.84),smoothstep(-.46,.67,nd));
             base*=.51+.84*folha;
             if(_Tipo==2.)base+=brotos*half3(.19,.214,.14)*saturate(nd+.38);
             if(_Tipo==7.){base*=1.38;nd+=.23;}
             base+=half3(.069,.096,.017)*smoothstep(.77,.92,folha)*saturate(nd+.5);
           }
        }else if(_Tipo==4.||_Tipo==5.){
           nd=.36+.36*i.local.y;
           if(_Tipo==4.){
              base*=lerp(half3(.27,.42,.63),half3(1.32,1.19,.79),saturate(i.local.y));
              base+=half3(.11,.087,.019)*smoothstep(.42,.97,i.local.y)*saturate(.53-dot(sol.direction,v));
           }
           else base=lerp(half3(.04,.26,.037),base,detalhe);
           base*=.51+.49*costa.r;
        }else if(_Tipo==6.){
           float3 molde=i.repouso;
           float zona=floor(detalhe+.5);
           float2 uv=molde.xy;
           float2 filtro=fwidth(uv);
           float nitido=1.-smoothstep(.004,.032,max(filtro.x,filtro.y));
           if(zona==1.||zona==2.){
              if(zona==2.){
                 float2 q=float2(abs(uv.x),uv.y);
                 float rosto=smoothstep(.01,.061,molde.z);
                 float bochecha=1.-smoothstep(.07,1.,length((q-float2(.046,.048))*float2(26.,46.)));
                 float nariz=1.-smoothstep(.16,1.,length((q-float2(.003,.041))*float2(67.,112.)));
                 float sombra=1.-smoothstep(.11,1.,length((q-float2(.034,.082))*float2(26.,52.)));
                 base*=lerp(half3(1.,1.,1.),half3(1.06,.71,.67),rosto*(.76*bochecha+.91*nariz));
                 float franja=.106+.013*cos(173.*uv.x+1.7)+.009*sin(81.*uv.x);
                 float sobreOlho=smoothstep(franja-.012,franja+.002,q.y);
                 base*=1.-rosto*(.27*sobreOlho+.125*sombra);
                 float labios=1.-smoothstep(.11,1.,length((q-float2(.002,.009))*float2(39.,217.)));
                 float narina=1.-smoothstep(.08,1.,length((q-float2(.009,.035))*float2(116.,303.)));
                 float luzNariz=1.-smoothstep(.14,1.,length((q-float2(.001,.049))*float2(207.,94.)));
                 float queixo=1.-smoothstep(.22,1.,length((q-float2(.003,-.004))*float2(57.,194.)));
                 base*=1.-rosto*(.26*narina+.111*labios+.094*queixo);
                 base*=lerp(half3(1.,1.,1.),half3(1.23,.74,.72),labios*rosto);
                 reflexoLocal+=rosto*half3(.205,.124,.075)*(luzNariz+.36*labios);
                 nd=lerp(nd,.28+.41*nd,rosto*.88);
              }
           }else if(zona==31.){
              float linha=uv.x,arco=uv.y,id=frac(molde.z);
              float faixa=arco+.083*linha*linha+.034*sin(id*11.+linha*4.);
              float fibra=ruido(float2(linha*12.+id*111.,arco*3.74));
              float sulco=abs(linha-.34*sin(arco*3.+id*4.));
              float meio=1.-smoothstep(.012,.083,abs(faixa-.411-.11*id));
              float fino=1.-smoothstep(.004,.017,abs(faixa-.53-.11*id));
              float brilhoCabelo=(.58+.42*fibra)*smoothstep(-.44,.83,nd+.35*n.y);
              float f=1.-smoothstep(.078,.31,filtro.x);
              base*=.79+.48*smoothstep(.015,.58,arco)+.37*(fibra-.5)*f;
              base*=1.-.51*smoothstep(.82,1.,abs(linha));
              base*=1.+.28*f*(1.-smoothstep(.026,.103,sulco));
              float cetim=pow(saturate(dot(n,normalize(v+float3(.28,.78,.36)))),8.);
              reflexoLocal+=half3(.084,.109,.185)*(.27+.78*brilhoCabelo)*(meio+.6*fino*f);
              reflexoLocal+=half3(.043,.045,.092)*(.42+.58*fibra)*cetim;
              nd=.77*nd+.18*n.y;
           }else if(zona==3.){
              float fio=uv.x*1.07-uv.y*.36+molde.z*.57+.017*sin(uv.y*21.+uv.x*16.);
              float feixe=ruido(float2(fio*166.,uv.y*17.));
              float t=uv.y+.011*sin(36.*uv.x)-.027*cos(14.*molde.z);
              float reflexo=1.-smoothstep(.004,.031,abs(t-.164));
              base*=lerp(.65,1.26,smoothstep(.011,.29,uv.y))*(1.+(feixe-.5)*.48*nitido);
              base+=half3(.063,.078,.138)*reflexo*(.19+feixe)*smoothstep(-.09,.77,nd);
           }else if(zona==4.){
              float aa=clamp((filtro.x+filtro.y)*.43,.001,.021);
              float lapela=abs(uv.x)+.71*uv.y;
              float filete=1.-smoothstep(.008,.008+aa,abs(lapela-.395));
              if(molde.z<0.){
                 float2 d=uv-float2(0,.015);
                 float2 pontas=abs(float2(.924*d.x-.383*d.y,.383*d.x+.924*d.y));
                 float estrela=1.-smoothstep(.144,.144+aa,max(pontas.x,pontas.y)+3.8*min(pontas.x,pontas.y));
                 filete=max(estrela,1.-smoothstep(.007,.007+aa,abs(length(d)-.122)));
              }else{
                 float tira=abs(uv.x-.72*uv.y-.076);
                 float couro=1.-smoothstep(.062,.062+aa,tira);
                 base=lerp(base,half3(.145,.046,.026)*(.73+.63*ruido(float2(tira*144.,uv.y*18.))),couro);
                 filete=max(filete*(1.-couro),.91*(1.-smoothstep(.003,.003+aa,abs(tira-.052))));
                 filete=max(filete,couro*(1.-smoothstep(.012,.012+aa,abs(.72*uv.x+uv.y-.272))));
              }
              float fibra=sin(421.*uv.x+99.*uv.y)*cos(417.*uv.y-122.*uv.x);
              float costura=(1.-smoothstep(.0016,.0026+aa,abs(lapela-.371)))*smoothstep(-.4,.14,sin(uv.x*241.));
              base*=lerp(.79,1.47,smoothstep(.364,.415,lapela))*(1.+.11*nitido*fibra);
              filete=max(filete,.73*nitido*costura);
              base=lerp(base,half3(.969,.524,.136),filete);
              detalhe=lerp(4.,6.,filete);
           }else if(zona==5.||zona==10.){
              float vinco=abs(uv.x)-.275-.039*sin(9.*uv.y);
              base*=.81+.34*ruido(uv*float2(71.,29.));
              if(zona==5.)base*=(.66+.49*smoothstep(.031,.608,uv.y))*(1.-.28*(1.-smoothstep(.004,.019,abs(vinco))));
           }else if(zona>=12.&&zona<=15.){
              float onda=sin(uv.x*31.415926+uv.y*5.-_Time.y*4.);
              base*=.93+.11*onda+.064*ruido(uv*float2(156.,79.));
              if(zona==13.){
                 // Costura e padrão de losangos nos aros do lenço e do cinto.
                 float faixa=molde.z;
                 float x=uv.x*40.;
                 float largura=clamp(fwidth(faixa),.001,.034);
                 float borda=1.-smoothstep(.004,.006+largura,abs(faixa-.266));
                 float ponto=1.-smoothstep(.002,.004+largura,abs(faixa-.296));
                 float desenho=abs(frac(x)-.5)+abs(faixa-.365)*5.;
                 float bordado=1.-smoothstep(.025,.037+4.*largura,abs(desenho-.362));
                 base=lerp(base,half3(1.,.527,.135),.86*borda+nitido*.63*ponto*smoothstep(-.2,.1,sin(x*18.85)));
                 base+=base*(.33*nitido*bordado+.064*cos(1550.*faixa)*nitido);
              }
              if(zona==14.){
                 float faixa=min(min(uv.x,1.-uv.x),abs(uv.y-.89)*3.);
                 float ouro=1.-smoothstep(.046,.096,faixa);
                 base=lerp(base,half3(1.,.54,.101),ouro);
                 detalhe=lerp(4.,6.,ouro);
              }
              nd=abs(nd)*.66+.18*onda;
           }else if(zona==8.){
              float h=saturate((uv.y-.062)*46.);
              float arco=atan2(uv.y-.074,abs(uv.x)-.033);
              float2 olho=float2(abs(uv.x)-.033,uv.y-.074);
              float centelha=1.-smoothstep(.0013,.0022,length(olho-float2(.0035,-.004)));
              float meiaLua=1.-smoothstep(.0006,.0016,abs(length(olho)-.0065));
              base*=(2.26-2.04*h)*(.91+.19*sin(arco*24.));
              reflexoLocal+=half3(.113,.111,.086)*smoothstep(.38,.88,1.-h)*(1.+1.9*meiaLua);
              reflexoLocal+=half3(.83,.917,1.)*centelha;
              nd=.69;
           }else if(zona==9.){
              base*=lerp(half3(1.09,1.03,.99),half3(.43,.49,.68),smoothstep(.073,.087,uv.y));
              nd=.66;
           }else if(zona==17.||zona==18.){
              float2 tufo=float2(molde.z+.66*molde.x,uv.y+.17*uv.x);
              tufo.y+=.217*tufo.x+.084*sin(4.4*tufo.x-uv.y);
              base*=.68+.27*ruido(tufo*float2(9.,44.))+.41*ruido(tufo*float2(24.,136.));
           }
        }else if(_Tipo==18.){
           float2 uv=i.extra;
           float2 a=(uv-float2(.5,.415))*float2(.706,1.);
           float d=length(a);
           float ang=atan2(a.y,a.x);
           float r=abs(cos(ang*2.));
           float b=abs(sin(ang*2.));
           float estrela=max(pow(r,12.)*.152,pow(b,20.)*.088);
           float rosa=1.-smoothstep(estrela+.031,estrela+.038,d);
           float anel=1.-smoothstep(.002,.007,abs(d-.106));
           float agulha=smoothstep(.54,.8,abs(sin(ang*12.)))*(1.-smoothstep(.005,.019,abs(d-.129)));
           float beira=min(uv.x,1.-uv.x);
           float ouro=max(max(anel,agulha),rosa);
           ouro=max(ouro,1.-smoothstep(.002,.007,min(abs(beira-.048),abs(uv.y-.923))));
           ouro=max(ouro,1.-smoothstep(.012,.02,min(beira,1.-uv.y)));
           float friso=1.-smoothstep(.004,.012,abs(uv.y-.84-.044*cos(uv.x*18.85)));
           base=lerp(half3(.009,.033,.082),half3(.016,.182,.199),smoothstep(.18,.96,uv.y));
           base*=.84+.17*cos(31.42*uv.x+uv.y*1.92);
           base=lerp(base,half3(.67,.122,.055),friso);
           base=lerp(base,half3(.976,.571,.127),ouro);
           detalhe=lerp(4.,6.,ouro);
           if(dot(n,v)<0.)n=-n;
           nd=dot(n,sol.direction);
        }else if(_Tipo==10.||_Tipo==19.||_Tipo==20.||_Tipo==22.||_Tipo==23.){
           // A normal segue as dobras do pano em cada quadro.
           float3 cruz=cross(ddy(p),ddx(p));
           n=cruz*rsqrt(max(dot(cruz,cruz),1e-14));
           nd=.72*abs(dot(n,sol.direction))+.09;
           float2 uv=i.local.xy;
           if(_Tipo==19.||_Tipo==20.){
              float u=abs(uv.x);
              float y=_Tipo==19.?(.5-uv.y)/(1.-.42*u):.5-uv.y;
              float borda=min(.5-u,min(y,1.-y));
              float2 q=uv+float2(0,.018);
              if(_Tipo==20.)q.x*=2.62;
              float2 a=abs(q*float2(1.,1.24));
              float raio=length(q*float2(1.,1.24));
              float emblema=1.-smoothstep(.29,.33,max(a.x,a.y)+3.1*min(a.x,a.y));
              float ouro=max(emblema,1.-smoothstep(.011,.024,abs(raio-.187)));
              ouro=max(ouro,1.-smoothstep(.01,.025,abs(borda-.064)));
              base*=.64+.67*y;
              base=lerp(base,half3(1.,.627,.139),ouro);
              base=lerp(base,half3(1.,.94,.51),1.-smoothstep(.044,.066,raio));
           }
           base*=.94+.11*sin(14.*uv.x+uv.y*3.-_Time.y*2.7);
        }else if(_Tipo==21.){
           float2 uv=float2(atan2(i.local.x,i.local.z)*.28,p.y*.31);
           half3 casca=bosque(uv,float2(1,0));
           base=base*(.39+2.04*casca.r)+.078*casca;
           base*=lerp(half3(.27,.44,.52),1.,saturate(i.local.y+.92));
           nd+=.4*(casca.r-.29);
        }else if(_Tipo==11.){
           float2 uv=abs(n.y)>.77?p.xz:lateral;
           if(abs(i.local.y)<.51&&max(abs(i.local.x),abs(i.local.z))>.48&&abs(n.y)<.7)uv=uv.yx;
           half3 madeira=pintura(uv*float2(.363,.51),float2(1,1));
           base=base*(.46+1.88*madeira.r)+.051*madeira;
        }else if(_Tipo==12.){
           half3 telha=pintura(float2(p.z*.34,p.y*.52),float2(0,0));
           base=base*(.39+1.31*telha.r)+.061*telha;
        }else if(_Tipo==15.){
           half3 reboco=pintura(lateral*.271,float2(1,0));
           base*=.31+.83*reboco.g;
           base*=lerp(.62,1.,costa.r);
        }else if(_Tipo==16.){
           float sulco=ruido(lateral*float2(.28,1.13));
           float2 rochaUV=lerp(lateral,p.xz,smoothstep(.67,.94,abs(n.y)));
           half3 pedra=bosque((rochaUV+.16*p.xz)*.217,float2(0,0));
           base*=.38+.38*sulco+.97*pedra;
           nd+=.13*(sulco-.5);
        }else if(_Tipo==13.){
           float2 uv=i.local.xy;
           brilho=(.048+.19*smoothstep(.5,.59,frac(uv.x*.85+uv.y)))*(.76+uv.y*.38);
           base=lerp(half3(1.,.48,.1),lerp(half3(.036,.135,.218),half3(.346,.664,.817),uv.y+.5),dia);
        }else if(_Tipo==14.)brilho=.28;
        else if(_Tipo==0.)base*=.82+.19*ruido(lateral*float2(.6,4.))+.118*ruido(lateral*8.);
        half pele=_Tipo==6.&&detalhe>=.91&&detalhe<2.5?1.:0.;
        half ator=_Tipo==6.||_Tipo==18.?1.:0.;
        half rampa=smoothstep(-.098,.048+pele*.226,nd);
        half luz=lerp(.52*rampa+.48*smoothstep(-.65,.83,nd),.77*rampa+.23*smoothstep(-.48,.83,nd),ator);
        // Suavizar a sombra projetada na escala do texel em retratos.
        // O volume da face vem da normal, da franja e da oclusão pintada no modelo.
        half perto=ator*(1.-smoothstep(1.8,4.6,dist));
        half sombra=(1.-sol.shadowAttenuation)*(1.-perto*(.76+.21*pele));
        half3 ceu=lerp(half3(.063,.108,.233),half3(.336,.473,.663),dia)*(.78+.29*n.y);
        half3 ambiente=ceu+lerp(half3(.035,.031,.082),half3(.143,.104,.081),dia);
        ambiente*=lerp(half3(1.,1.,1.),half3(1.13,.76,.95),_Poente);
        half3 solCor=min(sol.color,half3(1.42,1.36,1.32));
        half3 c=base*(ambiente+(.091+.71*luz)*solCor*(1.-.838*sombra));
        c*=lerp(half3(1.,1.,1.),half3(.69,.79,1.),sombra);
        #if defined(_SCREEN_SPACE_OCCLUSION)
        // A malha do rosto já tem oclusão pintada. Reservar a oclusão de tela
        // para a arquitetura e os planos médios evita o pontilhado em primeiro plano.
        half aoTela=GetScreenSpaceAmbientOcclusion(GetNormalizedScreenSpaceUV(i.clip)).indirectAmbientOcclusion;
        c*=lerp(aoTela,1.,max(perto,.82*pele));
        #endif
        if(ator<.5){
           // A mesma projeção cruza caminhos, telhados e copas com o avanço das nuvens.
           float2 nuvem=(p.xz-sol.direction.xz*p.y*.62)*.056-_Time.y*float2(.018,.009);
           float abertura=ruido(nuvem)+.21*ruido(nuvem*3.27);
           float luzAberta=smoothstep(.35,.734,abertura);
           c*=lerp(half3(1.,1.,1.),lerp(half3(.622,.764,.955),half3(1.116,1.071,1.029),luzAberta),dia);
           c+=reflexoLocal;
        }
        if(_Tipo==1.||_Tipo==4.||_Tipo==5.||_Tipo==15.||_Tipo==11.){
           float2 uv=(p.xz-sol.direction.xz*p.y)*.34+float2(.026,.014)*sin(_Time.y*1.8+p.x);
           float mancha=bosque(uv,float2(0,1)).g;
           float folhas=(1.-smoothstep(.47,.95,costa.r))*smoothstep(.18,.55,mancha);
           c+=folhas*base*solCor*.67*sombra*dia;
        }
        if(_Tipo==1.){
           float contato=0.;
           [unroll] for(int j=0;j<8;j++){
              float4 s=_SombrasAtores[j];
              float2 d=(p.xz-s.xy)*float2(1.,1.47);
              float z=saturate(1.-dot(d,d)*s.z);contato=max(contato,z*z*s.w);
           }
           c*=lerp(half3(1.,1.,1.),half3(.22,.28,.36),contato*.91);
           if(_Perigo.z>.01){
              float2 vetor=p.xz-_Perigo.xy;
              float raio=length(vetor)/_Perigo.z;
              float frente=dot(vetor/max(.001,length(vetor)),_SentidoGolpe.xy);
              float cone=(_SentidoGolpe.z>.5?1.:smoothstep(.062,.091,frente))*(1.-smoothstep(.99,1.,raio));
              float borda=smoothstep(.962,.981,raio)+1.-smoothstep(.012,.038,abs(raio-_Perigo.w));
              c=lerp(c,half3(1.16,.071,.008),cone*(.14+.14*_Perigo.w));
              c+=cone*borda*half3(1.,.151,.044);
           }
        }
        if(ator>.5){
           half cabelo=1.-step(.3,min(abs(detalhe-3.),abs(detalhe-31.)));
           half metal=1.-step(.3,abs(detalhe-6.));
           half pelo=step(16.,detalhe)*(1.-cabelo);
           half reflexo=saturate(dot(n,normalize(v+sol.direction)));
           c=lerp(c,c*half3(1.13,.864,.811),pele*(1.-luz));
           half contraluz=pow(saturate(solto),2.31)*saturate(.47+.63*dot(-v,sol.direction)+n.y*.37);
           c+=lerp(half3(.066,.157,.313),half3(.525,.341,.211),dia)*contraluz*(.55+.57*cabelo);
           c+=reflexoLocal*(.56+.44*dia);
           if(pele>.5){
              half rosto=1.-step(.4,abs(detalhe-2.));
              half chave=dot(n,normalize(v+half3(-.54,.54,.24)));
              half rebote=.416+.28*saturate(dot(v,n))+.22*saturate(n.y)+.21*smoothstep(.46,.59,chave);
              half3 luzRosto=base*lerp(half3(.435,.573,.946),half3(1.51,1.34,1.29),dia)*rebote;
              c=lerp(c,luzRosto,rosto*(.33+.44*perto))+base*half3(.163,.099,.075)*(.51+.49*dia);
              c+=perto*rosto*reflexoLocal*.69;
              c+=perto*rosto*half3(.114,.053,.032)*pow(saturate(chave),12.);
           }
           c+=half3(.97,.77,.429)*solCor*pow(saturate(solto),3.2)*(.095+.145*luz)*saturate(n.y+.54);
           c+=half3(.032,.076,.123)*pow(saturate(solto),2.9)*saturate(n.y+.84)*(1.-luz);
           c+=half3(1.,.827,.535)*(.016+metal*.724+cabelo*.094)*pow(reflexo,31.);
           c+=half3(.033,.045,.082)*cabelo*smoothstep(.42,.54,nd)*(1.-smoothstep(.6,.68,nd));
           c*=.46+.54*smoothstep(.014,.164,1.-solto);
           if(_Tipo==6.&&detalhe>6.7&&detalhe<9.3){
              if(detalhe<7.3)c=base*(.68+.41*dia);
              else c=lerp(c,base+reflexoLocal,.51);
           }
           c+=pelo*half3(.054,.048,.04)*pow(saturate(solto),3.);
           c+=half3(.093,.171,.331)*(1.-dia)*(.11+.87*pow(saturate(solto),2.4))*saturate(n.y+.7);
           c+=base*(.47+.35*saturate(n.y))*(1.-dia)*half3(.17,.18,.36);
           c+=_Dano*(.23+.77*pow(saturate(solto),2.))*(half3(.93,.225,.045)+.24*c);
        }
        c+=brilho*lerp(half3(.99,.46,.103),half3(.41,.78,1.),dia);
        float chama=.987+.031*sin(_Time.y*6.+p.x)+.024*sin(_Time.y*9.21+p.z);
        if(_Tipo==13.||_Tipo==14.)c+=half3(1.38,.524,.082)*(1.-dia)*chama;
        float altura=p.y-31.875*costa.a;
        float lanterna=costa.b/(1.+.31*altura*altura);
        c+=(1.-dia)*lanterna*(base+.089)*half3(2.28,.916,.191)*chama;
        // Curva suave para preservar os relevos no reboco claro e na neve.
        half3 alto=max(0.,c-.56);
        c=min(c,.56)+alto/(1.+1.89*alto);
        float vale=1.-smoothstep(1.2,16.,p.y);
        float bruma=1.-exp(-.000055*dist*dist-(.0017+.0027*vale)*max(0.,dist-12.));
        float horizonte=saturate(1.-p.y/52.);
        float3 ar=lerp(_MareLinha.rgb*float3(.38,.534,.804),_MareLinha.rgb*float3(.79,.84,.94),horizonte);
        c=lerp(c,ar,bruma*(.82+.118*horizonte));
        return half4(c,1);
     }
     ENDHLSL
   }
   // No WebGL com MSAA a URP pode obter a profundidade antes da passagem de cor.
   // Repetir a deformação mantém a borda do desfoque presa às pontas do cabelo.
   Pass {
      Name "DepthOnly"
      Tags {"LightMode"="DepthOnly"}
      ZWrite On ColorMask R
      HLSLPROGRAM
      #pragma target 3.5
      #pragma vertex profundidade
      #pragma fragment distanciaCamera
      #pragma multi_compile_instancing
      #pragma instancing_options maxcount:96
      float4 profundidade(Dados a):SV_POSITION{
         UNITY_SETUP_INSTANCE_ID(a);
         return TransformWorldToHClip(posicao(a));
      }
      float distanciaCamera(float4 p:SV_POSITION):SV_Target{return p.z;}
      ENDHLSL
   }
   Pass {
      Name "ShadowCaster"
      Tags {"LightMode"="ShadowCaster"}
      ZWrite On ColorMask 0
      HLSLPROGRAM
      #pragma target 3.5
      #pragma vertex sombra
      #pragma fragment fim
      #pragma multi_compile_instancing
      #pragma instancing_options maxcount:96
      float3 _LightDirection;
      float4 sombra(Dados a):SV_POSITION{
         UNITY_SETUP_INSTANCE_ID(a);
         return TransformWorldToHClip(ApplyShadowBias(posicao(a),TransformObjectToWorldNormal(a.n),_LightDirection));
      }
      half4 fim():SV_Target{return 0;}
      ENDHLSL
   }
 }
}
