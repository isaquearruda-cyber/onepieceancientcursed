// Vegetação em lotes espaciais. Não usa o gerador aleatório das colisões.
window.Paisagem=(()=>{
 'use strict';
 const T=THREE,{sin,cos,floor,min,max,PI}=Math;
 const curva=(x)=>max(0,min(1,x));
 let folhas;
 function ramalhete(){
    if(folhas)return folhas;
    // Folíolos com contorno afilado, nervura, face iluminada e verso frio.
    const n=256,p=new Uint8Array(n*n*4);
    for(let j=0;j<43;j++){
       const a=j*2.39996,h=.29*Math.sqrt(j/43);
       const x=.5+cos(a)*h,y=.51+sin(a)*h*.85,theta=a+.9*sin(j*18);
       const c=cos(theta),s=sin(theta),l=.086+.033*cos(j*7),w=.044+.013*sin(j);
       for(let v=max(0,floor(n*(y-.13)));v<n*min(1,y+.13);v++)
       for(let u=max(0,floor(n*(x-.13)));u<n*min(1,x+.13);u++){
          const t=((u/n-x)*c+(v/n-y)*s)/l;
          const d=(-(u/n-x)*s+(v/n-y)*c)/w+.19*t*t;
          if(Math.abs(d)+t*t>1)continue;
          const i=(v*n+u)*4;
          p[i]=max(1,min(255,128+58*sin(j*53)+26*t+24*d+21*(d>0)));
          p[i+1]=255*curva(.42+.28*t+.19*cos(j*31)+.21*(Math.abs(d)<.055));
          p[i+2]=255*v/n;p[i+3]=255
       }
    }
    const tex=new T.DataTexture(p,n,n);
    tex.magFilter=T.LinearFilter;tex.minFilter=T.LinearMipmapLinearFilter;
    tex.generateMipmaps=true;tex.needsUpdate=true;
    return folhas=tex
 }
 function criar({cena,qualidade:q,semente,nivel,trilha,forma,tintas,estilo,neve,seco,baratie,selva,ref,copas}){
   let s=semente^0x1ef59721;
   const rand=()=>((s=(Math.imul(1664525,s)+1013904223)>>>0)/4294967296);
   const cor=c=>new T.Color(c),blocos=[],material=[];
   const rosa=ref==='novo-wano'||estilo==='doce',coral=estilo==='coral',sombrio=estilo==='tumulo';
   const raios=[12,17,24,30],alcance=raios[q];
   const u={tempo:{value:0},dia:{value:1},luz:{value:cor(0xfff6e2)},nevoa:{value:cena.fog.color},
     densidade:{value:cena.fog.density},vento:tintas.ruido,sombra:{value:tintas.oclusao},
     centro:{value:new T.Vector3()},alcance:{value:alcance},folhas:{value:ramalhete()}};
   const vert=`
     uniform float tempo,alcance;
     uniform sampler2D sombra;
     uniform vec3 centro;
     attribute vec4 raiz;
     attribute vec4 tinta;
     varying vec3 pigmento;
     varying float fundo;
     varying vec2 folhaUV;
     void main(){
       vec3 mundo=raiz.xyz;
       vec3 ponto=position;
       float distancia=length(cameraPosition-mundo);
       float fase=.48*mundo.x+.32*mundo.z+tempo*1.78;
       float vento=sin(fase)+.43*sin(.92*mundo.z+.35*mundo.x+tempo*3.26);
       float rot=tinta.w;
       float c=cos(rot),s=sin(rot);
       #ifdef COPAS
         vec3 direita=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]);
         vec3 cima=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);
         vec2 folha=mat2(c,s,-s,c)*ponto.xy;
         float escala=(1.-smoothstep(30.,49.,distancia))*smoothstep(1.45,3.34,distancia);
         mundo+=raiz.w*escala*(direita*folha.x+cima*folha.y);
         mundo.x+=vento*.075*(1.+ponto.y*.51);
         pigmento=tinta.rgb;
         folhaUV=uv;
       #else
         ponto.xz=mat2(c,s,-s,c)*ponto.xz;
         float margem=1.-smoothstep(alcance*.68,alcance,distancia);
         float altura=max(.0,ponto.y);
         ponto.y*=margem;
         vec2 afastar=mundo.xz-centro.xz;
         float raio=length(afastar);
         float dobra=(1.-smoothstep(.17,.94,raio))*altura;
         ponto.xz+=afastar/max(.15,raio)*dobra*.85;
         ponto.y-=dobra*.47;
         ponto.x+=vento*(.085+altura*.16)*altura;
         ponto.z+=sin(fase+.9)*.114*altura;
         mundo+=ponto*raiz.w;
         float contato=texture2D(sombra,(raiz.xz+vec2(128.,115.))/212.).r;
         vec3 luz=vec3(.43,.62,.78)+vec3(.61,.43,.25)*contato;
         #ifdef FLOR
           pigmento=mix(vec3(.083,.284,.089),tinta.rgb,uv.x)*luz;
           if(uv.y>.91)pigmento=vec3(1.,.52,.037)*luz;
         #else
           pigmento=tinta.rgb*luz*mix(vec3(.19,.42,.54),vec3(1.48,1.21,.78),smoothstep(.05,.97,altura));
           pigmento+=vec3(.091,.095,.017)*smoothstep(.57,1.35,altura+.15*vento);
         #endif
       #endif
       vec4 mv=viewMatrix*vec4(mundo,1.);
       fundo=-mv.z;gl_Position=projectionMatrix*mv;
     }`;
   const frag=`
     uniform vec3 nevoa,luz;
     uniform float dia,densidade;
     uniform sampler2D folhas;
     varying vec2 folhaUV;
     varying vec3 pigmento;
     varying float fundo;
     void main(){
       vec3 c=pigmento;
       #ifdef COPAS
         vec4 folha=texture2D(folhas,folhaUV);
         if(folha.a<.46)discard;
         float tom=folha.r/max(folha.a,.46);
         c*=.66+tom*.63;
         c+=vec3(.096,.129,.016)*smoothstep(.51,.83,tom)*folha.g;
       #endif
       c*=luz*mix(vec3(.21,.31,.61),vec3(1.08,1.045,.96),dia);
       gl_FragColor=vec4(mix(nevoa,c,exp(-densidade*densidade*fundo*fundo)),1.);
       #include <colorspace_fragment>
     }`;
   for(const defines of [{},{FLOR:1},{COPAS:1}]){
      material.push(new T.ShaderMaterial({defines,uniforms:u,vertexShader:vert,fragmentShader:frag,side:T.DoubleSide}))
   }
   const campos=new Map();
   function plantar(k,x,y,z,r,cor,rot){
     const tx=floor(x/16),tz=floor(z/16),key=(tx+16)*256+(tz+16)*4+k;
     let b=campos.get(key);
     if(!b){b={k,x:tx*16+8,z:tz*16+8,p:[],c:[]};campos.set(key,b)}
     b.p.push(x,y,z,r);b.c.push(cor.r,cor.g,cor.b,rot)
   }
   function relva(){
     const pos=[],idx=[],uv=[];
     for(let j=0;j<(q<=1?7:10);j++){
       const a=2.39996*j,r=.12+.59*rand(),x=sin(a)*r,z=cos(a)*r;
       const h=.57+.58*rand(),t=a+rand()-.5,s=sin(t),c=cos(t),w=.058+.066*rand();
       const o=pos.length/3;
       pos.push(x-w*c,-.16,z+w*s,x+w*c,-.16,z-w*s,x+.36*s,h,z+.36*c);
       idx.push(o,o+1,o+2);uv.push(0,0,0,0,0,0)
     }
     return formaBase(pos,idx,uv)
   }
   function formaBase(pos,idx,uv){
     const b=new T.BufferGeometry();
     b.setAttribute('position',new T.Float32BufferAttribute(pos,3));b.setIndex(idx);
     b.setAttribute('uv',new T.Float32BufferAttribute(uv,2));return b
   }
   function flor(){
     const pos=[-.022,-.11,0,.022,-.11,0,.016,.96,0,-.016,.96,0,0,1.04,0];
     const idx=[0,1,2,0,2,3],uv=[0,0,0,0,0,0,0,0,1,1];
     for(let j=0;j<6;j++){
       const a=j*PI/3,x=sin(a),z=cos(a),o=pos.length/3;
       pos.push(x*.068,.96,z*.068,x*.19-z*.094,.979,z*.19+x*.094,x*.19+z*.094,.979,z*.19-x*.094,x*.253,1.047,z*.253);
       uv.push(1,1,1,0,1,0,1,0);idx.push(4,o+1,o+2,o+1,o+2,o+3,4,o,o+1)
     }
     for(const k of [-1,1]){
       const o=pos.length/3;
       pos.push(0,.22,0,k*.29,.55,.14,k*.12,.53,-.11,k*.48,.69,.025);
       uv.push(0,0,0,0,0,0,0,0);idx.push(o,o+1,o+2,o+1,o+3,o+2)
     }
     return formaBase(pos,idx,uv)
   }

   const jardins=(seco?[0xc8a14b,0xc0814a,0xc2ae45]:neve?[0x74959e,0xcadddd,0x8eb3bb]:
       coral?[0x2aa59f,0x259985,0x58bba2]:sombrio?[0x614e72,0x956482,0x494b60]:
       selva?[0x33854a,0x479f61,0x72b632]:[0x61a839,0x89bd3a,0x489241,0x528f4a,0x91be4d]).map(cor);
   const flores=(rosa?[0xffd9e3,0xff89b8,0xfff4ef]:neve?[0xceeeff,0x8da4ee]:[0xfff6c7,0xffc02e,0xff7044,0x9987ff,0xfff9ec]).map(cor);
   if(!baratie){
     // Uma distribuição de sementes por ilha mantém os canteiros nas mesmas
     // posições em resoluções diferentes. As placas ao longe perdem densidade.
     const n=[6400,14100,26900,40100][q];
     for(let i=0;i<n;i++){
       const x=-70+121*rand(),z=-61+117*rand(),t=trilha(x,z),r=rand(),g=rand(),a=rand();
       if(t<1.72+r*.57||forma(x,z)>.891||nivel(x,z)<1.22)continue;
       if((neve||seco)&&g>.26)continue;
       const bloco=(sin(x*.491+z*.25)+cos(z*.78-x*.13)+sin(x*1.37-z*.46))*.166+.5;
       const h=(.167+.24*bloco+.18*g)*(selva?1.31:1)*(.69+.31*curva(t-2));
       const pigmento=jardins[min(jardins.length-1,floor((r*.52+bloco*.48)*jardins.length))];
       const y=nivel(x,z);
       plantar(0,x,y-.019,z,h,pigmento,a*6.28);
       if(a<.055&&bloco>.38){
          const tinta=flores[floor(flores.length*g)];
          for(let j=0;j<4;j++){
             const u=x+.299*j*cos(j*3.8+g*16),v=z+.283*j*sin(j*3.8+g*16);
             if(trilha(u,v)>1.91)plantar(1,u,nivel(u,v),v,h*(1.04+.13*j),tinta,a*72+j*1.97)
          }
       }
     }
   }
   // Raminhos no exterior das copas. Distribuição de Fibonacci sobre um
   // elipsoide, com cor orientada pelo sol e pelo alto da árvore.
   const verde=cor(0x31806c);
   for(const [x,y,z,r,h,b] of copas){
     const n=[4,8,14,19][q];
     for(let j=0;j<n;j++){
       const v=(j+.5)*2/n-1,a=j*2.39996+x*17,k=Math.sqrt(1-v*v);
       const dx=k*sin(a),dz=k*cos(a);
       const sol=curva(.54+.52*v-.22*dx+.17*dz);
       const pigmento=cor(b);
       if(!rosa&&!coral)pigmento.lerp(verde,.53*(1-sol));
       pigmento.multiplyScalar(.39+.92*sol);
       if(sol>.7&&!rosa&&!coral)pigmento.lerp(cor(0xd7e757),.59*(sol-.7));
       plantar(2,x+dx*r*.95,y+v*h*.95,z+dz*r*.95,r*(.82+.51*rand()),pigmento,rand()*6.28)
     }
   }
   const formas=[relva(),flor(),new T.PlaneGeometry()];
   for(const {k,x,z,p,c} of campos.values()){
     const g=new T.InstancedBufferGeometry();
     g.index=formas[k].index;
     g.setAttribute('position',formas[k].attributes.position);
     g.setAttribute('uv',formas[k].attributes.uv);
     g.setAttribute('raiz',new T.InstancedBufferAttribute(new Float32Array(p),4));
     g.setAttribute('tinta',new T.InstancedBufferAttribute(new Float32Array(c),4));
     const total=g.instanceCount=p.length/4;
     const caixa=new T.Box3(),v=new T.Vector3();
     for(let i=0;i<p.length;i+=4)caixa.expandByPoint(v.fromArray(p,i));
     g.boundingSphere=caixa.getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=k===2?4:1.29;
     const m=new T.Mesh(g,material[k]);
     m.name=['Relva','Flores','Ramos'][k];
     m.matrixAutoUpdate=false;m.visible=false;
     blocos.push({m,x,z,k,total});cena.add(m)
   }
   // Um lote de pólen à luz do dia, vagalumes nas clareiras à noite.
   let particulas;
   if(q&&Era.mov&&!baratie&&!seco&&!neve){
      const g=new T.BufferGeometry(),p=new Float32Array([0,44,86,128][q]*3);
      for(let i=0;i<p.length;i++)p[i]=rand();
      g.setAttribute('position',new T.BufferAttribute(p,3));
      const mat=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
        vertexShader:`uniform vec3 centro;uniform float tempo,dia;
        varying float pulso;
        void main(){
          vec3 semente=position;
          float fase=tempo*1.7+semente.x*52.;
          vec2 p=semente.xz*25.+vec2(tempo*.63+sin(fase)*.47,cos(fase*.42)*1.3);
          vec2 delta=mod(p-centro.xz+12.5,25.)-12.5;
          vec3 ponto=centro+vec3(delta.x,.48+semente.y*3.13+.43*sin(fase*.49),delta.y);
          vec4 mv=viewMatrix*vec4(ponto,1.);
          pulso=smoothstep(1.,3.,-mv.z)*(1.-smoothstep(8.,12.5,length(delta)))*(.64+.35*sin(fase));
          gl_PointSize=clamp((74.-dia*45.)/max(1.,-mv.z),1.,15.);
          gl_Position=projectionMatrix*mv;
        }`,
        fragmentShader:`varying float pulso;uniform float dia;
        void main(){
          vec2 d=gl_PointCoord-.5;
          float r=dot(d,d);
          float halo=.41*exp(-r*19.)+1.31*exp(-r*97.);
          gl_FragColor=vec4(1.,.89,.36+.37*dia,halo*pulso*(1.-.52*dia));
        }`});
      particulas=new T.Points(g,mat);particulas.frustumCulled=false;cena.add(particulas)
   }
   function animar(t,p,cam,dia,luz,clima){
      if(particulas)particulas.visible=clima==='Céu limpo'&&t>0;
      u.tempo.value=t;u.centro.value.copy(p);u.dia.value=dia;
      u.luz.value.copy(luz);u.densidade.value=cena.fog.density;
      for(const {m,x,z,k,total} of blocos){
         const d=Math.sqrt((x-cam.x)**2+(z-cam.z)**2);
         const fim=k===2?49:alcance;
         m.visible=d<fim+12;
         if(m.visible)m.geometry.instanceCount=Math.ceil(total*(k===2?1-.74*curva((d-23)/31):1-.78*curva((d-fim*.78)/(.54*fim))))
      }
   }
   return {animar}
 }
 function falesias(cena,picos,neve,seco){
   const p=[],c=[],idx=[],lados=19;
   for(const [x,z,h,r] of picos){
     const base=p.length/3;
     const degraus=[[0,1.54],[.24,1.21],[.29,1.18],[.38,.94],[.74,.79],[.86,.71],[.92,.62],[1,.26],[1.04,.004]];
     for(let a=0;a<degraus.length;a++){
       const [v,w]=degraus[a];
       for(let j=0;j<lados;j++){
          const t=j*PI*2/lados;
          const ondula=.16*sin(3*t+x)+.12*cos(6*t+z)+.07*sin(8*t+v*6);
          const borda=w*(1+ondula)*r,vale=.14*cos(t*3+x)+.066*sin(t*7-z);
          const y=v*h*(1+vale*(.91-w*.34))-3;
          p.push(x+borda*sin(t)+v*h*.18,y,z+borda*cos(t)+sin(v*4+x)*3);
          const topo=neve?0xeaf4ff:seco?0xd19c52:0x66a465;
          const cor=new T.Color(a>5||a===2?topo:seco?0xb27251:0x547b96);
          cor.multiplyScalar(.73+.29*cos(t+1.1)+.135*sin(t*4+x)+v*.35).toArray(c,c.length);
          const i=base+a*lados+j,k=i+1-(j===lados-1?lados:0);
          if(a)idx.push(i-lados,k-lados,i,i,k-lados,k)
       }
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
   g.setIndex(idx);g.computeVertexNormals();
   const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
   mat.onBeforeCompile=shader=>{
     shader.fragmentShader=shader.fragmentShader.replace('#include <fog_fragment>',
       'float bruma=1.-exp(-fogDensity*fogDensity*vFogDepth*vFogDepth*.54); gl_FragColor.rgb=mix(gl_FragColor.rgb,fogColor,bruma);')
   };
   const montanhas=new T.Mesh(g,mat);
   montanhas.name='Falésias do horizonte';cena.add(montanhas)
 }
 // Um casco curvo em uma malha. As vergas, os cabos e os mastros são
 // desenhados nos mesmos lotes das peças de madeira do cais.
 function caravela(cena,vela,poste,fixo){
   const castanho=0x703e2a,bordo=0x4c2c2a,ouro=0xffbe52,corda=0x493136;
   const pos=[],idx=[],cor=[],tela=[];
   const v=(x,y,z)=>new T.Vector3(x,y,z);
   function paineis(a,b,d,e,c,k=0){
     const j=pos.length/3,t=new T.Color(c);
     for(const p of [a,b,d,e]){p.toArray(pos,pos.length);t.toArray(cor,cor.length);tela.push(k)}
     idx.push(j,j+1,j+2,j,j+2,j+3)
   }
   function linha(a,b,r,c=corda){
     const delta=b.clone().sub(a),p=a.clone().lerp(b,.5);
     const y=new T.Vector3(0,1,0);
     const ang=new T.Euler().setFromQuaternion(new T.Quaternion().setFromUnitVectors(y,delta.clone().normalize()),'YXZ');
     fixo('poste',c,p.x,p.y,p.z,r,a.distanceTo(b)+.01,r,ang.x,ang.y,ang.z)
   }
   function ponto(t,h,lado){
     const bordo=Math.pow(Math.abs(t),3.3);
     const x=3.75*Math.sqrt(Math.max(.0001,1-t*t))*(.51+.59*Math.sin(h*1.67));
     return v(58+x*lado,-1.36+4.54*h+bordo*(1.13+.82*t),14+t*(7.35+1.53*h))
   }
   const n=26;
   for(let j=0;j<n;j++){
     const a=2*j/n-1,b=a+2/n;
     for(const k of [-1,1]){
       for(let i=0;i<15;i++){
         const c=i===14||i===8?ouro:i>=12?vela:i%3===0?0x824431:i%2?castanho:0x945335;
         paineis(ponto(a,i/15,k),ponto(b,i/15,k),ponto(b,(i+1)/15,k),ponto(a,(i+1)/15,k),c)
       }
       const u=ponto(a,1,k),w=ponto(b,1,k);
       if(j%2===0)poste(bordo,u.x,u.y+.37,u.z,.088,.81);
       linha(u.add(v(0,.72,0)),w.add(v(0,.72,0)),.071,castanho);
       if(j>3&&j<24&&j%3===2){
          for(const [r,c] of [[.41,ouro],[.329,0x143246],[.25,0x25647a]]){
             const p=ponto(a,.719,k);
             poste(c,p.x+k*(.166-.27*r),p.y,p.z,r,.133,0,0,PI/2)
          }
       }
     }
     paineis(ponto(a,1,1),ponto(a,1,-1),ponto(b,1,-1),ponto(b,1,1),j%2?0xc57e3c:0xb47037)
   }
   for(const [z,alto] of [[10,16.6],[17.2,19.1]]){
     poste(castanho,58,alto/2+1.49,z,.175,alto-2.61);
     for(const k of [-1,1]){
       linha(v(58,alto-1,z),v(58+k*3.52,3.19,z-2),.032);
       linha(v(58,alto-1,z),v(58+k*3.52,3.19,z+2),.028)
     }
     poste(ouro,58,alto,z,.29,.23);
     for(const j of [0,1]){
       const altura=alto-1.36-5.14*j,L=j?4.29:3.71,H=j?4.71:4.51;
       linha(v(58,altura,z-L-.23),v(58,altura,z+L+.23),.084,castanho);
       const lona=(a,b)=>v(57.83-(1.15-.48*a*a)*sin(b*PI*.91),altura-H*b+.284*b*(1-a*a),z+L*a*(.87+.13*b));
       for(let a=-12;a<12;a++)for(let b=0;b<9;b++){
          const ab=Math.abs(a+.5),c=ab>10||b===8?vela:ab>9||b===7?0xffc34f:a%2?0xfff4d9:0xf8e9cc;
          paineis(lona(a/12,b/9),lona((a+1)/12,b/9),lona((a+1)/12,(b+1)/9),lona(a/12,(b+1)/9),c,(b+.5)/9)
       }
       for(const k of [-1,1]){
         linha(v(58,altura,z+k*(L+.22)),lona(k,1),.027);
         linha(v(58,altura+1.21,z),v(58,altura,z+k*L),.028)
       }
       // Rosa dos ventos sobre a lona maior.
       if(j===1){
         const rosa=(a,r)=>lona(sin(a)*r,.395+cos(a)*r*.86).add(v(-.066,0,0));
         for(let i=0;i<16;i++){
           const a=PI*i/8,b=PI*(i+1)/8;
           const r=k=>k%2?.108:k%4?.22:.35;
           paineis(rosa(a,.017),rosa(a,r(i)),rosa(b,r(i+1)),rosa(b,.017),i%2?vela:0x285468,.48)
         }
       }
     }
     for(let i=0;i<8;i++){
       const f=t=>v(58+.24*sin(t*.81),alto-.09*t,z+.34*t);
       paineis(f(i),f(i+1),f(i+1).add(v(0,-1.34+.095*(i+1),0)),f(i).add(v(0,-1.34+.095*i,0)),i===1?ouro:vela,1+i*.124)
     }
   }
   linha(v(58,4.29,21),v(58,7.11,27.83),.131,castanho);
   linha(v(58,18.36,17.2),v(58,7.11,27.83),.035);
   linha(v(58,16,10),v(58,4.2,5.6),.031);
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('color',new T.Float32BufferAttribute(cor,3));
   g.setAttribute('lona',new T.Float32BufferAttribute(tela,1));g.setIndex(idx);g.computeVertexNormals();
   const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
   const tempo={value:0};
   mat.onBeforeCompile=shader=>{
      shader.uniforms.brisa=tempo;
      shader.vertexShader='attribute float lona;uniform float brisa;\n'+shader.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
        if(lona>.0)transformed.x+=sin(position.z*1.58+brisa*2.1+position.y*.61)*(lona>=1.?.168:.052);
        transformed.y+=.047*sin(brisa*1.2+position.z*.25);`)
   };
   const barco=new T.Mesh(g,mat);barco.name='Caravela';barco.receiveShadow=true;cena.add(barco);
   return tempo
 }

 // As três silhuetas de coleta são compartilhadas entre todas as trilhas.
 const achados=new Map();
 function achado(tipo){
   if(achados.has(tipo))return achados.get(tipo).clone();
   const p=[],c=[],idx=[],ouro=0xffbf44,latão=0xba712b,ferro=0x322537;
   function juntar(g,cor,x,y,z,rx=0,ry=0,rz=0){
     g.rotateX(rx);g.rotateZ(rz);g.rotateY(ry);g.translate(x,y,z);
     const a=g.attributes.position,base=p.length/3,tinta=new T.Color(cor);
     for(let i=0;i<a.count;i++){
        p.push(a.getX(i),a.getY(i),a.getZ(i));
        tinta.toArray(c,c.length)
     }
     if(g.index)for(const i of g.index.array)idx.push(i+base);
     else for(let i=0;i<a.count;i++)idx.push(i+base)
   }
   if(tipo==='bau'){
     const caixa=(c,x,y,z,w,h,d,rx=0)=>juntar(new T.BoxGeometry(w,h,d),c,x,y,z,rx);
     caixa(ferro,0,.27,0,1.13,.58,.763);
     for(let j=0;j<4;j++)caixa(j%2?0x9d4733:0x7a3028,0,.072+j*.132,0,1.16,.119,.77);
     for(let j=0;j<12;j++){
        const a=(j-5.5)*PI/12,y=.528+.337*cos(a),z=.367*sin(a);
        tampa(a,y,z,j)
     }
     function tampa(a,y,z,j){
        caixa(j%2?0x98402a:0x7d2d23,0,y,z,1.149,.077,.107,a);
        for(const k of [-1,1])caixa(j%3?ouro:latão,.454*k,y+.048*cos(a),z+.048*sin(a),.112,.052,.125,a)
     }
     for(const k of [-1,1]){
       caixa(ouro,.454*k,.279,0,.101,.571,.82);
       juntar(new T.CylinderGeometry(.349,.349,.04,16),0x743425,k*.565,.523,0,0,0,PI/2);
       for(const y of [.14,.412])for(const l of [-1,1])
          juntar(new T.IcosahedronGeometry(.034),latão,k*.454,y,l*.418)
     }
     for(const h of [.046,.506,.578])caixa(h===.506?ferro:ouro,0,h,0,1.185,.056,.842);
     for(const k of [-1,1]){
        caixa(ouro,0,.472,k*.439,.234,.239,.056);
        caixa(ferro,0,.47,k*.473,.036,.096,.019);
        juntar(new T.IcosahedronGeometry(.044,1),ferro,0,.50,k*.479)
     }
   }else if(tipo==='erva'){
     for(let j=0;j<15;j++){
       const a=j*2.4,h=.166+.264*(j/14);
       const f=new T.SphereGeometry(1,6,4);f.scale(.086,.242,.033);
       juntar(f,[0x36846a,0x7aba39,0xafd745][j%3],sin(a)*(.5-h*.84),h*.698,cos(a)*(.5-h*.84),1.34-h*1.89,a)
     }
     for(let j=0;j<3;j++){
        const x=(j-1)*.193,z=cos(j*3)*.12,h=.574-j*.093;
        juntar(new T.CylinderGeometry(.012,.023,h,5),0x53943d,x,h*.5,z);
        for(let k=0;k<6;k++){
           const ang=k*PI/3,g=new T.SphereGeometry(1,7,4);g.scale(.059,.052,.098);
           juntar(g,k%2?0xe1373e:0xff642e,x+sin(ang)*.089,h,z+cos(ang)*.089,-.44,ang)
        }
        juntar(new T.IcosahedronGeometry(.074,1),0xffca34,x,h+.048,z)
     }
   }else{
     for(let j=0;j<7;j++){
       const t=j*2.4;
       const rocha=new T.DodecahedronGeometry(.177+.067*sin(j));rocha.scale(1,.64,1.18);
       juntar(rocha,j%2?0x45445c:0x646985,sin(t)*.27,.063,cos(t)*.29,.16,t)
     }
     for(let j=0;j<6;j++){
        const t=j*2.4,h=.694-.067*j,r=.136-.009*j,d=.18*j*.41;
        const x=sin(t)*d,z=cos(t)*d;
        const a=.093+j*.116;
        juntar(new T.CylinderGeometry(r,r*1.12,h,6),j%2?0x289ebb:0x2dcbdb,x,h*.42,z,a,t);
        juntar(new T.ConeGeometry(r,r*1.52,6),0x92ffff,x+sin(t)*sin(a)*(h*.5+.76*r),h*.42+cos(a)*(h*.5+.76*r),z+cos(t)*sin(a)*(h*.5+.76*r),a,t)
     }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));
   g.setIndex(idx);g.computeVertexNormals();
   const m=new T.Mesh(g,new T.MeshPhongMaterial({vertexColors:true,flatShading:tipo==='minerio',shininess:38,specular:tipo==='erva'?0x292720:0x666975}));
   m.castShadow=m.receiveShadow=true;achados.set(tipo,m);return m
 }

 // Um molde por bioma, repetido por instância em torno do tronco.
 function folhagem(neve,q){
   const p=[],c=[],i=[];
   function ponto(x,y,z,tinta,luz){
     p.push(x,y,z);
     new T.Color(tinta).multiplyScalar(luz).toArray(c,c.length)
   }
   if(neve){
      const n=q<0?10:q<=1?16:24;
      for(let k=0;k<5;k++){
         const altura=.346+.118*k,r=.257-.029*k;
         for(let j=0;j<n;j++){
            const a=2*PI*j/n+k*1.74,x=sin(a),z=cos(a);
            const pino=j%2===0?1:.63;
            const w=r*pino*(1+.114*sin(j*4+k));
            const y=altura+.043*sin(3*a+k)-.067*pino;
            const o=p.length/3;
            if(q<=0){
               ponto(x*w,y,z*w,0x19535a,.91);
               ponto(x*w*.896,y+.047,z*w*.896,0xbcd4ea,.89);
               ponto(x*.002,altura+.238,z*.002,0xebfaff,.99);
               const sig=o+3-(j===n-1?n*3:0);
               i.push(o,sig,o+1,o+1,sig,sig+1,o+1,sig+1,o+2);
               continue
            }
            ponto(x*w*.33,altura-.038,z*w*.33,0x183a4d,.75);
            ponto(x*w,y,z*w,0x19535a,.81+.14*sin(a));
            ponto(x*w*.969,y+.028+.021*sin(j*5),z*w*.969,0x45847a,.87);
            ponto(x*w*.91,y+.037+.022*sin(j*5),z*w*.91,0xbcd4ea,.98);
            ponto(x*w*.59,altura+.072,z*w*.59,0xf8fcff,.85+.14*cos(6*a));
            ponto(x*.002,altura+.246,z*.002,0xebfaff,.89);
            const sig=o+6-(j===n-1?n*6:0);
            for(let l=0;l<5;l++)i.push(o+l,sig+l,o+1+l,o+1+l,sig+l,sig+1+l)
         }
      }
   }else{
      const n=q<0?7:q<2?8:12,m=q<0?3:q<2?5:8;
      for(let j=0;j<n;j++){
         const a=j*2.39996,x=sin(a),z=cos(a),r=.286+.084*cos(j*2);
         const cor=[0x27856a,0x88be3e,0x5ba137,0x367846][j%4];
         for(let l=0;l<m;l++){
            const o=p.length/3;
            for(const t of [l/m,(l+1)/m]){
               const h=.657+.203*sin(PI*t*.84)+t*(.101*sin(j*7)-.139)-.123*t*t;
               const w=.079*Math.pow(sin(t*PI),.63)+.003;
               const b=t>l/m?.062:0;
               ponto(x*(t*r+b)-z*w,h-w*.72,z*(t*r+b)+x*w,cor,.67);
               ponto(x*t*r,h,z*t*r,cor,1.26);
               ponto(x*(t*r+b)+z*w,h-w*.81,z*(t*r+b)-x*w,cor,.85)
            }
            i.push(o,o+1,o+3,o+3,o+1,o+4,o+1,o+2,o+4,o+2,o+5,o+4)
         }
      }
   }
   const g=new T.BufferGeometry();
   g.setAttribute('position',new T.Float32BufferAttribute(p,3));
   g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(i);g.computeVertexNormals();
   return g
 }

 return {criar,falesias,caravela,achado,folhagem}
})();
