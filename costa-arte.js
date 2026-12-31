// Geometria e materiais da costa. O mesmo código de ilha gera sempre as mesmas trilhas.
window.CostaArte=(()=>{
 const T=THREE,pi=Math.PI,{sin,cos,hypot,abs,max,min}=Math,clamp=(x,a,b)=>max(a,min(b,x));
 const cor=c=>new T.Color(c),vet=(x,y,z)=>new T.Vector3(x,y,z);
 const rampa=(a,b,v)=>{const s=clamp((v-a)/(b-a),0,1);return s*s*(3-2*s)};
 const mCel=new T.ShaderMaterial({
   uniforms:{dia:{value:1},foco:{value:0}},vertexColors:true,side:T.DoubleSide,
   vertexShader:`varying vec3 tinta;varying vec3 normalV;varying vec3 olhar;
   void main(){vec4 p=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*p;
   normalV=normalize(normalMatrix*normal);olhar=-p.xyz;tinta=color;}`,
   fragmentShader:`varying vec3 tinta;varying vec3 normalV;varying vec3 olhar;
   uniform float dia;uniform float foco;
   void main(){
    vec3 n=normalize(normalV);
    float l=dot(n,normalize(vec3(-.55,.89,.48)));
    float rim=dot(n,normalize(olhar));
    vec3 tom=mix(vec3(.52,.46,.65),vec3(1.0,.95,.91),smoothstep(-.11,-.03,l));
    tom+=vec3(.14,.115,.06)*smoothstep(.56,.59,l);
    vec3 luz=tinta*tom+vec3(.39,.29,.14)*smoothstep(.8,.94,1.-rim)*max(.0,n.y);
    luz=mix(luz,vec3(.028,.019,.054),.80*(1.-smoothstep(.10,.18,abs(rim))));
    gl_FragColor=vec4(luz*mix(vec3(.53,.61,.91),vec3(1.),dia)+foco,1.);
    #include <colorspace_fragment>
   }`
 });
 // Agrupar as peças rígidas de cada osso sem perder as articulações.
 function estilizar(b,longe=false,qualidade=1){
   if(b.mare){
     b.malha.castShadow=!longe&&qualidade>=2;
     if(b.vestes)b.vestes.castShadow=b.malha.castShadow;
     return b
   }
   const vivos=new Set([b.raiz,b.cabeca,b.tronco,b.echarpe,...b.pernas,...b.bracos,...b.joelhos,...b.cotovelos,b.cauda,...b.capas,...b.asas,...b.olhos]);
   if(!longe)for(const [m] of b.mechas)vivos.add(m);
   const grupos=new Map();
   b.raiz.updateMatrixWorld(true);
   b.raiz.traverseVisible(o=>{
      if(!o.isMesh||vivos.has(o))return;
      let p=o.parent;while(p&&!vivos.has(p))p=p.parent;
      if(!p)return;
      if(!grupos.has(p))grupos.set(p,{inversa:p.matrixWorld.clone().invert(),p:[],n:[],c:[],i:[],retirar:[]});
      const g=grupos.get(p),mat=g.inversa.clone().multiply(o.matrixWorld),nm=new T.Matrix3().getNormalMatrix(mat);
      let geo=o.geometry;
      if(!geo.userData.esculpida)geo=simplificar(geo,longe,qualidade);
      const a=geo.attributes,v=vet(),base=g.p.length/3,c=o.material.color;
      for(let j=0;j<a.position.count;j++){
         v.fromBufferAttribute(a.position,j).applyMatrix4(mat);g.p.push(v.x,v.y,v.z);
         v.fromBufferAttribute(a.normal,j).applyNormalMatrix(nm);g.n.push(v.x,v.y,v.z);
         g.c.push(c.r,c.g,c.b)
      }
      if(geo.index)for(const j of geo.index.array)g.i.push(j+base);
      else for(let i=0;i<a.position.count;i++)g.i.push(i+base);
      g.retirar.push(o)
   });
   for(const [pai,g] of grupos){
      const geo=new T.BufferGeometry();
      for(const [ch,v] of [['position',g.p],['normal',g.n],['color',g.c]])geo.setAttribute(ch,new T.Float32BufferAttribute(v,3));
      geo.setIndex(g.i);const m=new T.Mesh(geo,mCel);pai.add(m);m.castShadow=!longe&&qualidade>=2;
      for(const o of g.retirar){o.removeFromParent();o.geometry.dispose();o.material.dispose()}
   }
   return b
 }
 const esfera=new T.SphereGeometry(1,7,5),leve=new T.SphereGeometry(1,11,8);
 function simplificar(geo,longe,qualidade){
    if(geo.type==='SphereGeometry'&&geo.parameters.radius===1)return longe?esfera:qualidade<2?leve:geo;
    if(geo.type==='TorusGeometry'&&(longe||!qualidade)){
       const {radius,tube,arc}=geo.parameters;
       return new T.TorusGeometry(radius,tube,4,12,arc)
    }
    if(geo.type==='CylinderGeometry'&&geo.parameters.radialSegments>10){
       const {radiusTop:a,radiusBottom:b,height:h,openEnded:o,thetaStart:s,thetaLength:l}=geo.parameters;
       return new T.CylinderGeometry(a,b,h,longe?6:10,1,o,s,l)
    }
    return geo
 }
 function criar(cena,camera,renderer,ref,qualidade){
   const neve=/minion|drum/.test(ref),seco=ref==='paraiso-alabasta',portas=[];
   const lugar=Portos[ref].id,estilo=Regioes.ler(lugar).estilo;
   const campo=Regioes.cotidiano(lugar).campo,baratie=lugar==='baratie';
   const vulcao=/little-garden|punk-hazard/.test(ref),alto=ref.startsWith('skypiea'),zou=ref==='novo-zou';
   const selva=/little-garden|rusukaina|ninho-reis|calm-cintura/.test(ref);
   const coral=/fishman|sabaody|whole-cake|angel-island/.test(ref);
   const semente=[...ref].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,7)>>>0;
   let seed=semente;
   const rnd=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
   const escolher=a=>a[Math.floor(rnd()*a.length)],f=semente%71;
   const tesouros=[[-6,26],[28,-32],[-31,3],[-3.5,15],[6,19],[16,23],[-15,8],[14,8],[-5,-19],[19,-24]];
   const feras=[[-19,0],[0,-21],[25,0],[-28,-25],[19,35]];
   // Variação determinística do saque e dos encontros por porto.
   for(const [i,pt] of tesouros.entries())if(i!==0&&i!==6&&i!==4){
      pt[0]+=sin(semente+i*7)*.85;pt[1]+=cos(semente+i)*1.08
   }
   const clareiras=[...tesouros,...feras,[-15.9,-18],[-16,-24],[-26,22],[-28,-6],[18,27],[-5,31],[2.41,-12.5],[0,-47],[0,-38],[-9,-5.72],[8.8,-7.52],[29,19]];
   const ocupado=(x,z,r)=>clareiras.some(([a,b])=>hypot(a-x,b-z)<r+(b===-47?5:1.75));
   const bosques=[],copas=[],obst=[],moinhos=[],luzes=[],planos=new Map(),lotes=new Map(),temp=new T.Object3D();
   const geo={bloco:new T.BoxGeometry(),bola:new T.IcosahedronGeometry(1,qualidade===3?1:0),rocha:new T.DodecahedronGeometry(1),poste:new T.CylinderGeometry(1,1,1,7),pico:new T.CylinderGeometry(.015,1,1,9),tronco:new T.CylinderGeometry(.65,1,1,9),folha:new T.ConeGeometry(1,1,5),chao:new T.CircleGeometry(1,16)};
   const volume=new T.SphereGeometry(1,qualidade>1?20:14,qualidade>1?13:9);
   const piso=baratie?'tabuas':campo||seco||neve||alto||zou?'terra':'pedra';
   const tintas=Materiais.preparar(qualidade,piso,!campo);
   geo.piramide=new T.ConeGeometry(1,1,4);
   if(neve||seco)geo.frondes=Paisagem.folhagem(neve,qualidade);
   const copaDistante=new T.IcosahedronGeometry(1,0);
   const frondesDistantes=geo.frondes?Paisagem.folhagem(neve,-1):null;
   geo.copa=new T.IcosahedronGeometry(1,qualidade>=3?2:qualidade===0?0:1);
   const m=geo.copa.attributes.position;
   for(let i=0;i<m.count;i++){
      const x=m.getX(i),y=m.getY(i),z=m.getZ(i),f=1+.143*sin(x*8+y*7-z*5)+.053*sin(z*14+x*9);
      m.setXYZ(i,f*x,f*y,f*z);geo.copa.attributes.normal.setXYZ(i,x,y,z)
   }
   function fixo(g,c,x,y,z,w,h,d,rx=0,ry=0,rz=0){
     if(g==='copa')copas.push([x,y,z,w,h,c]);
     const tam=g==='copa'||g==='frondes'?29:40;
     const tile=g+':'+Math.floor(x/tam)+':'+Math.floor(z/tam);
     if(!lotes.has(tile))lotes.set(tile,[]);
     temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.rotation.set(rx,ry,rz,'YXZ');temp.updateMatrix();
     lotes.get(tile).push([temp.matrix.clone(),cor(c)])
   }
   const bloco=(...a)=>fixo('bloco',...a),poste=(c,x,y,z,r,h,...a)=>fixo('poste',c,x,y,z,r,h,r,...a);
   function solto(pai,tipo,c,x,y,z,w,h,d){
     if(!planos.has(c))planos.set(c,new T.MeshLambertMaterial({color:c,side:T.DoubleSide}));
     const p=new T.Mesh(tipo==='bola'?volume:geo[tipo],planos.get(c));p.position.set(x,y,z);p.scale.set(w,h,d);pai.add(p);return p
   }
   const circulo=(x,z,r)=>obst.push({x,z,r});
   function agrupar(){
      for(const [tile,l] of lotes){
         const k=tile.split(":")[0];
         const obj=new T.InstancedMesh(geo[k],tintas.material(k),l.length);
         l.forEach(([m,c],i)=>{obj.setMatrixAt(i,m);obj.setColorAt(i,c)});
         obj.castShadow=k!=='folha';obj.receiveShadow=k!=='copa';obj.computeBoundingSphere();
         obj.matrixAutoUpdate=false;
         if(k==='frondes'||k==='copa'&&qualidade){
            const {center,radius}=obj.boundingSphere;
            bosques.push({obj,center,radius,perto:geo[k],longe:k==='copa'?copaDistante:frondesDistantes})
         }
         cena.add(obj)
      }
      lotes.clear()
   }
   const forma=(x,z)=>baratie?hypot((x+4)/52,(z+6)/52):hypot((x+25)/(90+6*sin(f)),(z+14)/(87+6*cos(f)))+.043*sin(.078*x+f)*cos(.156*z)+.013*sin(.34*x+.21*z);
   const trilha=(x,z)=>min(abs(x-2.4*sin(z*.106)),abs(z-4*sin(x*.11)),x>0?abs(z-22+.8*sin(.3*x)):99,z<-4?abs(x+35+sin(z*.17)*3):99);
   function nivel(x,z){
      const borda=forma(x,z);
      let val=2.46+sin((x+f)*.14)*cos(z*.091)*.34+cos(z*.17+x*.09)*.21;
      const campo=rampa(12,44,hypot(x,z*.86));
      val+=campo*(1.41+1.24*sin(.093*x+f)*cos(.13*z)+1.06*sin(.22*z-.1*x));
      val+=rampa(22,46,z)*1.5*(1-rampa(5,27,abs(x)));
      val+=rampa(27,71,-z)*(4.8+3.5*cos(x*.1+f));
      val+=rampa(44,76,-x)*5.9;
      val+=rampa(0,6,trilha(x,z))*(.17*sin(.43*x)*cos(.61*z)+.13*cos(.27*z));
      // Convés circular do restaurante. A abertura no costado leva ao cais.
      const mar=baratie?2.46-6.86*rampa(.966,1.023,borda):val-(val+4.4)*rampa(.77,1.054,borda);
      return mar*(1-rampa(15,38,x)*(1-rampa(4,18,abs(z-22))))+(.92-.043*max(0,x-46))*rampa(15,38,x)*(1-rampa(4,18,abs(z-22)))
   }
   const altura=(x,z)=> (x>36&&x<66&&abs(z-22)<2.06)?max(1.16,nivel(x,z)):nivel(x,z);
   const costa=neve?0xdee9f1:seco?0xe8b75c:0x85b64b,pasto=neve?0xb5d1df:seco?0xc9a354:0x378474;
   const terreno=new T.PlaneGeometry(212,204,qualidade>=2?158:112,qualidade>=2?152:108);
   terreno.rotateX(-pi/2);terreno.translate(-23,0,-13);
   const a=terreno.attributes.position,colores=[],caminhos=[];
   for(let i=0;i<a.count;i++){
      const x=a.getX(i),z=a.getZ(i),y=nivel(x,z),t=trilha(x,z);
      a.setY(i,y);caminhos.push(1-rampa(1.15,2.7,t));
      let c=cor(costa).lerp(cor(pasto),clamp(.44+.32*sin(x*.21+f)*cos(z*.13)+.21*sin(z*.23)+rnd()*.13,0,1));
      c.lerp(cor(neve?0x98acbd:0xe8c280),1-rampa(1.6,2.46+rnd()*.29,t));
      c.lerp(cor(neve?0xc4d9ec:0xfbe0a6),1-rampa(.83,1.48,y));c.multiplyScalar(.89+rnd()*.16);
      if(estilo==='dual')c.lerp(cor(x<0?0xff541d:0x9cdeff),.73);
      if(estilo==='branca')c.lerp(cor(0xf3eee2),.89);
      if(estilo==='tumulo')c.lerp(cor(0x483956),.66);
      if(estilo==='doce')c.lerp(cor(0xef8cbc),.5);
      if(estilo==='coral')c.lerp(cor(0x2e96ac),.55);
      if(ref==='east-baratie')c.lerp(cor(Math.floor(z*2)%2?0xb17a45:0x996438),.87);
      colores.push(c.r,c.g,c.b)
   }
   terreno.setAttribute('trilho',new T.Float32BufferAttribute(caminhos,1));
   terreno.setAttribute('color',new T.Float32BufferAttribute(colores,3));terreno.computeVertexNormals();
   const solo=new T.Mesh(terreno,tintas.pintar(new T.MeshLambertMaterial({vertexColors:true}),'terra'));solo.receiveShadow=true;cena.add(solo);
   // As colisões precisam coincidir em todos os níveis de detalhe.
   seed=semente;
   const luz=new T.HemisphereLight(0xfff7e1,0xbac7fa,1.65),sol=new T.DirectionalLight(0xffecc3,2.05);
   sol.position.set(-36,52,28);cena.add(luz,sol,sol.target);
   if(qualidade>=2){
      renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=true;
      renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
      sol.castShadow=true;sol.shadow.mapSize.setScalar(qualidade===3?2048:1024);
      Object.assign(sol.shadow.camera,{left:-26,right:26,top:26,bottom:-26,near:.5,far:165});sol.shadow.camera.updateProjectionMatrix();
      sol.shadow.normalBias=.055;sol.shadow.bias=-.00029
   }
   const ceu=new T.Mesh(new T.SphereGeometry(350,28,18),new T.ShaderMaterial({
      side:T.BackSide,depthWrite:false,
      uniforms:{cima:{value:cor(0x2085d6)},base:{value:cor(0xffeac8)},reloj:{value:0},tela:tintas.ruido,
        solCeu:{value:vet()},dia:{value:1},poente:{value:0},chuva:{value:0}},
      vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
      fragmentShader:`varying vec3 v;uniform vec3 cima,base,solCeu;uniform float reloj,dia,poente,chuva;uniform sampler2D tela;
      float nuvem(vec2 p){
         vec3 a=texture2D(tela,p).rgb;
         vec3 b=texture2D(tela,p*2.73+vec2(.19,-.41)).rgb;
         return .53*a.r+.24*b.r+.12*a.g+.074*b.g+.036*a.b;
      }
      void main(){
         vec3 d=normalize(v);
         float y=max(d.y,0.),s=dot(d,solCeu),noite=1.-smoothstep(.3,.63,dia);
         vec3 azul=mix(base,cima,pow(smoothstep(-.035,.62,y),.46));
         vec3 disco=mix(vec3(1.19,1.13,1.13),vec3(2.4,1.78,.92),dia);
         vec3 sol=mix(vec3(.49,.72,1.),vec3(1.,.784,.493),dia);
         float foco=max(0.,s);
         azul+=sol*(.31*pow(foco,9.)+.79*pow(foco,139.))*(.36+dia*.66);
         azul+=disco*smoothstep(.9987,.99897,s);
         vec2 estrelas=d.xz/(.67+y)*284.;
         float amostra=texture2D(tela,(floor(estrelas)+.5)/256.).a;
         azul+=smoothstep(.983,.999,amostra)*(1.-smoothstep(.035,.26,length(fract(estrelas)-.5)))*noite*smoothstep(.05,.34,y);
         // As massas de nuvem têm base fria e borda clara na direção do sol.
         vec2 uv=d.xz*.211/(y+.129)+reloj*vec2(.00077,.00015);
         float alto=nuvem(uv),lateral=nuvem(uv+solCeu.xz*.012-uv*.041);
         float dens=alto-.56*y+.055*sin(d.x*9.+d.z*12.)+.12*chuva;
         float forma=smoothstep(.393,.434,dens)*smoothstep(.023,.142,y);
         float recorte=(1.-smoothstep(.395,.498,dens))*smoothstep(-.036,.104,alto-lateral+.045);
         vec3 cinza=mix(vec3(.028,.053,.152),vec3(.49,.701,.932),dia);
         cinza=mix(cinza,vec3(.51,.326,.488),poente);
         vec3 claro=mix(vec3(.14,.229,.45),vec3(1.09,1.02,.955),dia);
         claro=mix(claro,vec3(1.63,.839,.428),poente);
         float faixa=clamp(.39+(alto-lateral)*3.99+y*.83+.19*recorte,0.,1.);
         vec3 vapor=mix(cinza,claro,smoothstep(.21,.89,faixa))+recorte*sol*(.13+.65*pow(foco,12.));
         vapor*=1.-.36*chuva;
         vec3 c=mix(azul,vapor,forma*.974);
         c=mix(base,c,smoothstep(-.034,.113,y));
         gl_FragColor=vec4(c,1.);
         #include <colorspace_fragment>
      }`}));
   cena.fog=new T.FogExp2(0xaddaf0,.0091);cena.add(ceu);ceu.renderOrder=2;
   // A altura da própria malha guia o recife, inclusive na enseada do cais.
   const profundidade=new T.DataTexture(Uint8Array.from({length:a.count},(_,i)=>Math.round(255*clamp(.75-a.getY(i)/6,0,1))),
     terreno.parameters.widthSegments+1,terreno.parameters.heightSegments+1,T.RedFormat);
   profundidade.minFilter=profundidade.magFilter=T.LinearFilter;profundidade.needsUpdate=true;
   const mar=new T.Mesh(new T.PlaneGeometry(640,640,74,74),new T.ShaderMaterial({
     uniforms:{tempo:{value:0},dia:{value:1},nuvem:{value:alto?1:0},oleo:tintas.ruido,leito:{value:profundidade},ceu:ceu.material.uniforms.base,solCeu:ceu.material.uniforms.solCeu},
     vertexShader:`uniform float tempo;varying vec3 p;void main(){vec3 a=position;a.z+=.12*sin(a.x*.7+tempo)*cos(a.y*.31+tempo);p=(modelMatrix*vec4(a,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
     fragmentShader:`uniform float tempo,dia,nuvem;uniform sampler2D oleo,leito;uniform vec3 ceu,solCeu;varying vec3 p;void main(){
       vec2 a=p.xz;float v=sin(a.x*.87+tempo)*sin(a.y*1.12-tempo)+.27*cos(a.x*2.62+a.y*2.+tempo);
       float dist=length((a+vec2(25,14))/vec2(89,86));
       vec2 costa=(a+vec2(129.,115.))/vec2(212.,204.);
       float fundo=mix(texture2D(leito,costa).r,1.,smoothstep(.455,.5,max(abs(costa.x-.5),abs(costa.y-.5))));
       vec3 c=mix(vec3(.043,.852,.703),vec3(.005,.356,.638),smoothstep(.712,1.06,fundo+v*.032));
       c=mix(c,vec3(.008,.094,.49),smoothstep(.98,1.64,dist));
       vec2 ondas=texture2D(oleo,a*.067+tempo*vec2(.002,.009)).rg+texture2D(oleo,a.yx*.045-tempo*vec2(.012,.005)).gr-1.;
       vec3 normalOnda=normalize(vec3(ondas.x*.16,1.,ondas.y*.09));
       vec3 obs=normalize(cameraPosition-p);
       float reflexo=pow(1.-max(dot(obs,normalOnda),0.),4.);
       vec3 retorno=reflect(-obs,normalOnda);
       float brilho=pow(max(0.,dot(retorno,solCeu)),164.);
       vec2 sulco=a*vec2(.012,.08)+vec2(tempo*.008,tempo*.018);
       vec2 fita=texture2D(oleo,sulco+ondas*.014).rg;
       vec2 inversa=texture2D(oleo,sulco.yx*vec2(.58,1.25)-tempo*.017).gg;
       float faisca=smoothstep(.879,.936,.53*fita.r+.27*fita.g+.21*inversa.x+.24*ondas.x);
       float espuma=.761+.021*sin(p.x*1.65+p.z+tempo*1.55)+.059*ondas.x;
       float borda=1.-smoothstep(.009,.036,abs(fundo-espuma));
       float onda=1.-smoothstep(.009,.019,abs(fundo-espuma-.107-fita.g*.038));
       c=mix(c,ceu,.51*reflexo);
       c+=vec3(.03,.132,.146)*smoothstep(.37,.68,fita.g-.21*inversa.x+.11*v);
       c=mix(c,vec3(.754,1.,.985),max(borda,onda*smoothstep(.23,.52,fita.r)));
       c*=mix(vec3(.19,.277,.53),vec3(1.),dia);
       c+=vec3(1.,.907,.677)*(2.22*brilho+1.4*faisca)*dia;
       c=mix(c,ceu,max(nuvem*.92,smoothstep(64.,223.,length(p-cameraPosition))));
       gl_FragColor=vec4(c,1.);
       #include <colorspace_fragment>
     }`}));
   mar.renderOrder=1;mar.rotation.x=-pi*.5;cena.add(mar);
   const pedra=neve?0x7892af:seco?0xb76b4c:0x647d78;
   // Falésias de silhueta irregular com saliências, estratos e capim no topo.
   const picos=[];
   for(let i=0;i<54;i++){
     const ang=i*2.4,r=135+rnd()*66,x=r*sin(ang),z=r*cos(ang);
     if(z>12&&x>7)continue;
     picos.push([x,z,14+rnd()*45,10+rnd()*17])
   }
   Paisagem.falesias(cena,picos,neve,seco);
   if(!baratie)for(let i=0;i<44;i++){
      const x=-110+146*rnd(),z=-64-rnd()*27,r=6+rnd()*12,h=6+rnd()*(vulcao?37:21);
      if(ocupado(x,z,r))continue;
      fixo('rocha',pedra,x,nivel(x,z)-1,z,r,h,r,.12,rnd(),.13);
      fixo('rocha',neve?0xffffff:seco?0xd28853:0x66944d,x,h*.67+nivel(x,z),z,r*.76,h*.23,r*.82,.11,rnd(),.1);
      circulo(x,z,r*.8)
   }
   // Telhas, reboco, madeira e vidro variam com a arquitetura de cada porto.
   const cores={
     barco:[0x306863,0x9f3e30,0xfeedce,0xeab882,0x59372b],
     forte:[0x284863,0x416691,0xe0e6eb,0xb8c4c9,0x45546b],
     mansao:[0x614660,0x486190,0xffecd2,0xf2d4b6,0x603a42],
     neve:[0x345583,0x43749e,0xe8dfde,0xcca798,0x4c3542],
     pagode:[0x253651,0x314957,0xffead5,0xfcddb4,0x973727],
     agua:[0xb13635,0x984231,0xfcb27a,0xfadebd,0x744049],
     coral:[0xe66f87,0x956bb7,0xffddc8,0x9be2dc,0x335a80],
     doce:[0xd55c8f,0x864d87,0xfde3b2,0xfeafcf,0x7c3e46],
     baleia:[0x2a795e,0x1a6152,0xc19050,0xe2be7d,0x583e31],
     deserto:[0x20818a,0x5398a2,0xffde99,0xe9ac72,0x944538],
     tumulo:[0x402e49,0x252935,0x93879b,0x72617b,0x362840],
     nuvem:[0x7bade0,0xd47d97,0xfff7e6,0xffddae,0x816288],
     fabrica:[0x20718c,0x275a79,0xe5f2ef,0xbac6da,0x363f5c],
     mangue:[0xbc5b43,0x315955,0xeff5c5,0xffdc95,0x4a4334],
     vila:[0xb44030,0x2d6977,0xffebc8,0xf5c783,0x6d3b30]
   }[estilo];
   const vigas=cores?.[4]||0x654037,madeira=0x995131,ouro=0xf4b553,cru=0xffefcf,azul=0x257695,vidro=0x28506b;
   const telhas=cores?cores.slice(0,2):[0xc04432,0xb24933,0x326789,0xd46c3e];
   const paredes=cores?cores.slice(2,4):[0xffe3b0,0xfff3d9,0xffecc1,0xf5cf90];
   function acabamento(x,y,z,w,d,h,t,frente,id){
      const topo=y+h;
      if(estilo==='forte'){
         for(let j=-3;j<=3;j++)bloco(0xd1dae4,x+j*w/7,topo+.22,frente+.41,w/11,.66,.56);
         for(const k of [-1,1]){
            const u=x+k*w*.412;
            bloco(0x214673,u,topo-1.82,frente+.44,.66,3.78,.066);
            bloco(ouro,u,topo-3.49,frente+.5,.66,.095,.06)
         }
      }else if(estilo==='pagode'){
         for(const k of [-1,1]){
            bloco(t,x+k*w*.327,topo-.51,z,w*.61,.27,d+1.52,0,0,-k*.38);
            bloco(ouro,x+k*w*.623,topo-1.04,z,.19,.16,d+1.58);
            poste(vigas,x+k*w*.39,y+h*.5,frente+.38,.154,h);
            fixo('bola',0xf14b30,x+k*1.22,y+3.75,frente+.6,.3,.54,.3);
            poste(ouro,x+k*1.22,y+3.27,frente+.6,.18,.14)
         }
      }else if(estilo==='doce'||estilo==='coral'||estilo==='nuvem'){
         for(let j=-6;j<=6;j++){
            const alto=topo+w*(.30-.047*abs(j)),u=x+w*j/11;
            fixo('bola',estilo==='coral'?0xffc9ac:0xfff7eb,u,alto,frente+.65,.54,.43+(j%2)*.12,.37);
            if(j%2===0)fixo('bola',j%4?0x4fc8c5:0xf56b80,u,alto+.17,frente+.91,.166,.16,.15)
         }
      }else if(estilo==='agua'||estilo==='mansao'||estilo==='vila'||estilo==='moinho'){
         // Sacadas projetadas sobre a rua, com balaústres e suportes.
         const v=topo-h*.302;
         bloco(vigas,x,v-.66,frente+.59,w*.867,.16,.95);
         bloco(madeira,x,v-.068,frente+1,w*.87,.092,.12);
         for(let j=-6;j<=6;j++)poste(j%3?cru:vigas,x+j*w*.07,v-.37,frente+1,j%3?.036:.08,.596);
         for(const k of [-1,1])bloco(vigas,x+k*w*.37,v-1,frente+.51,.14,.91,.152,-.87)
      }else if(estilo==='baleia'||estilo==='arvore'){
         for(const k of [-1,1]){
           fixo('tronco',vigas,x+k*w*.38,y+h*.55,frente+.16,.39,h*1.23,.42,0,0,k*.12);
           for(let j=0;j<5;j++)fixo('copa',j%2?0x4a9665:0x6aab54,x+k*w*.43,topo+.82,z+j-2,1.68,1.21,1.66)
         }
      }
      if(!id||estilo==='forte')return;
      // Emblema de caneca ou caixote no alto da entrada.
      const cy=y+3.65;
      bloco(vigas,x,cy,frente+.24,1.53,1.16,.24);
      bloco(ouro,x,cy,frente+.39,1.44,1.09,.083);
      bloco(id===1?0x8f3234:0x1a6071,x,cy,frente+.45,1.33,.98,.066);
      if(id===1){
         bloco(ouro,x-.07,cy-.04,frente+.51,.52,.6,.09);
         for(let j=-1;j<=1;j++)fixo('bola',cru,x-.07+j*.189,cy+.23,frente+.55,.15,.13,.082);
         for(const k of [-1,1])bloco(ouro,x+.3,cy+k*.134,frente+.52,.209,.069,.07);
         bloco(ouro,x+.392,cy,frente+.52,.079,.309,.07)
      }else{
         bloco(ouro,x,cy,frente+.51,.64,.58,.09);
         for(const k of [-1,1])bloco(vigas,x,cy,frente+.57,.084,.79,.065,0,0,k*.79)
      }
   }

   const barril=(x,y,z)=>{
     poste(madeira,x,y+.44,z,.39,.88);for(const v of [.12,.73])poste(0x454252,x,y+v,z,.408,.074);
     poste(0xe39f59,x,y+.89,z,.34,.043)
   };
   const casas=[[-8.6,3.8,7,1], [9,2.16,6.2,2],[-9,-10,6.5,0],[9,-12,7.4,0],[-21,12,6.9,0],[20,-6,5.4,0],[-22,-14,8.6,0],[23,-18,6.44,0],[-9,-28,6,0],[7,-30,5.9,0],[30,13,5.3,0]];
   function casa(x,z,w,id){
      const y=nivel(x,z)-.12,h=id===1?6.46:w*.55+rnd()*2.6,d=w*.86,t=escolher(telhas),pared=escolher(paredes),cor=id===1?0xa8332c:id===2?0x257d9e:t;
      obst.push({x,z,w:w*.51,d:d*.51});
      bloco(pared,x,y+h/2-.3,z,w,h+.6,d);
      bloco(0x776050,x,y-.28,z,w+.28,1.24,d+.25);
      const frente=z+d/2;
      portas.push({x,z:frente+1.33});
      clareiras.push([x,frente+1.33]);
      if(baratie){
         // Cabines do convés. Contorno de latão, vigias redondas e uma
         // balaustrada em volta do teto plano ocupam a área de cada sala.
         const verde=0x216161;
         for(let j=0;j<8;j++)bloco(j%2?0xffedc3:0xe5d1ab,x,y+h*(j+.5)/8,z,w+.05,h/8,d+.08);
         for(const v of [.15,.9,1]){
           bloco(verde,x,y+h*v,z,w+.37,.32,d+.33);
           bloco(ouro,x,y+h*v+.18,z,w+.39,.054,d+.35)
         }
         for(const k of [-1,1]){
           for(let j=-2;j<=2;j++){
              const u=x+w*j/5;
              poste(vigas,u,y+h+.66,z+k*d*.5,.06,.99);
              for(const [r,c] of [[.52,ouro],[.416,vidro],[.297,0x3a8a97]]){
                 poste(c,u,y+h*.728,z+k*(d*.5+.42-r*.53),r,.149,pi/2);
                 poste(c,x+k*(w*.5+.42-r*.53),y+h*.728,z+j*d/5,r,.149,0,0,pi/2)
              }
           }
           bloco(ouro,x,y+h+1.14,z+k*d*.5,w+.11,.115,.115);
           bloco(ouro,x+k*w*.5,y+h+1.14,z,.115,.115,d+.11);
           for(const l of [-1,1])poste(verde,x+k*w*.494,y+h*.5,z+l*d*.486,.21,h);
           if(id)for(const [r,c] of [[.675,ouro],[.553,verde],[.423,vidro]])poste(c,x+k*w*.308,y+2,frente+.49-r*.45,r,.156,pi/2)
         }
         poste(verde,x,y+h+1.22,z,1.46,2.16);
         poste(cru,x,y+h+2.47,z,1.62,.42);
         poste(verde,x,y+h+2.85,z,1.42,.34);
         if(id===1){
           // Emblema de peixe acima da entrada do salão.
           fixo('bola',verde,x,y+h+1.12,frente+.36,1.91,.87,.24);
           fixo('pico',verde,x+1.97,y+h+1.12,frente+.28,.9,1.46,.24,0,0,1.57);
           fixo('bola',cru,x-1.05,y+h+1.33,frente+.62,.247,.247,.062);
           fixo('bola',vigas,x-1.083,y+h+1.34,frente+.696,.134,.134,.051)
         }
         porta();return
      }
      for(const k of [-1,1]){
        for(const l of [-1,1])bloco(vigas,x+k*(w*.5-.07),y+h*.5,z+l*d*.495,.21,h,.22);
        for(const o of [.23,.9]){
           bloco(vigas,x,y+h*o,frente+.05,w,.144,.115);
           bloco(vigas,x+k*w*.502,y+h*o,z,.146,.14,d);
        }
        for(const j of [0,1]){
           const u=x+k*w*.294,v=y+h*(j?.713:.39);
           if(!j&&h<4.9)continue;
           bloco(vigas,u,v,frente+.075,1.23,1.32,.17);bloco(vidro,u,v,frente+.18,1,1.1,.064);
           bloco(cru,u,v,frente+.231,.044,1.08,.052);bloco(cru,u,v,frente+.231,1,.06,.054);
           for(const lado of [-1,1])bloco(cor,u+lado*.784,v,frente+.22,.323,1.19,.08,0,lado*.25);
           bloco(madeira,u,v-.68,frente+.25,1.54,.13,.39);
           for(let i=0;i<5;i++)fixo('bola',i%2?0xf45143:0x61883d,u-.48+.22*i,v-.55,frente+.35,.165,.165,.162)
        }
        bloco(t,x+k*w*.25,y+h+w*.138,z,w*.667,.235,d+1.23,0,0,-k*.574);
        for(let j=0;j<7;j++)bloco(neve?0xf6fbff:t,x+k*(w*.566-j*w*.084),y+h+(j*.054-.029)*w,z,w*.14,.128,d+1.16,0,0,-k*.55);
        bloco(vigas,x+k*w*.25,y+h+w*.13,frente+.61,w*.668,.185,.148,0,0,-k*.574);
        bloco(cor,x+k*(w*.5+.146),y+h*.708,z, .29,.94,d*.22);
      }
      for(let i=0;i<14;i++)bloco(pared,x,y+h+i*w*.022,z,w*(1-i/14),w*.026,d);
      acabamento(x,y,z,w,d,h,t,frente,id);
      porta();
      function porta(){
         bloco(vigas,x,y+1.26,frente+.1,1.62,2.65,.19);
         for(let k=-2;k<=2;k++)bloco(k%2?madeira:0xb36238,x+k*.261,y+1.21,frente+.22,.245,2.33,.12);
         fixo('bola',ouro,x+.416,y+1.12,frente+.35,.09,.09,.09);
         for(const a of [.55,1.92]){
            bloco(0x393443,x-.4,y+a,frente+.293,.53,.083,.041);
            fixo('bola',ouro,x-.231,y+a,frente+.319,.029,.029,.022)
         }
         for(const k of [-1,1]){
            const dx=x+k*1.087;
            bloco(vigas,dx,y+2.09,frente+.265,.105,.089,.57);
            poste(0x282c40,dx,y+1.91,frente+.53,.037,.34);
            poste(0xffca63,dx,y+1.67,frente+.53,.108,.27);
            for(const h of [1.52,1.82])poste(0x30394c,dx,y+h,frente+.53,.148,.062);
            luzes.push(vet(dx,y+1.67,frente+.61))
         }
         bloco(0xc69571,x,y+.096,frente+.56,2.1,.27,1.07);
      }
      poste(0x845546,x+w*.29,y+h+.63,z-.64,.36,2.44);
      poste(vigas,x+w*.29,y+h+1.77,z-.64,.456,.24);
      bloco(vigas,x,y+h+w*.31,z,.27,.24,d+1.37);
      if(id){
         for(let j=0;j<11;j++){
            const u=x+(j-5)*.47,c=j%2===0?cor:cru;
            bloco(c,u,y+2.86,frente+1.13,.47,.12,2.17,.31);
            bloco(c,u,y+2.44,frente+2.14,.467,.39,.11);
            fixo('bola',c,u,y+2.25,frente+2.14,.23,.137,.061)
         }
         for(const k of [-1,1])poste(madeira,x+k*2.45,y+1.33,frente+1.97,.067,2.79);
         // Caixa de feira, frutas, ferragens e folhagem sob o toldo.
         bloco(vigas,x-1.92,y+.267,frente+.731,1.22,.51,.856);
         for(let i=0;i<3;i++)bloco(madeira,x-1.92,y+.116+.18*i,frente+1.172,1.28,.148,.046);
         for(let i=0;i<12;i++)fixo('bola',[0xd8452a,0x91ae42,0xffb42f][i%3],x-2.36+.293*(i%4),y+.598+.11*(i%3===1),frente+.49+.238*Math.floor(i/4),.146,.131,.134);
         for(const k of [-1,1])for(const v of [.21,2.136])poste(ouro,x+k*2.45,y+v,frente+1.97,.083,.074);
         barril(x+2.91,y,frente+1.03);barril(x+1.87,y,frente+1.36)
      }
   }
   if(!campo)casas.forEach(([x,z,w,id],j)=>{
      if(j>3){
         if(baratie)return;
         x+=1.63*sin(f+j*2);z+=1.34*cos(f+j);
         if(ocupado(x,z,w*.62))return
      }
      casa(x,z,w,id)
   });
   // Fazenda e torre de sinalização.
   function torre(x,z,molino){
     const y=nivel(x,z),h=molino?10:15;
     circulo(x,z,2.53);
     fixo('tronco',0xffedc7,x,y+h*.5-1,z,2.75,h+2,2.75);
     for(let k=0;k<4;k++)poste(molino?vigas:0xbc463d,x,y+(k+.56)*h/4,z,2.68-.211*k,molino?.24:1.52);
     poste(vigas,x,y+h,z,2.56,.57);poste(ouro,x,y+h+.26,z,2.59,.096);
     if(!molino){poste(0xffda7a,x,y+h+1.25,z,1.27,1.64);luzes.push(vet(x,y+h+1,z))}
     fixo('pico',0xb9422a,x,y+h+(molino?1.72:3.34),z,2.62,3.35,2.62);
     poste(ouro,x,y+h+(molino?3.52:5.12),z,.113,1.2);
     if(molino){
       const eixo=new T.Group();eixo.position.set(x,y+h-.68,z+2.88);cena.add(eixo);moinhos.push(eixo);
       for(let i=0;i<4;i++){
          const g=new T.Group();g.rotation.z=pi*i/2;eixo.add(g);
          solto(g,'bloco',madeira,0,3.51,0,.18,7,.21);
          solto(g,'bloco',cru,.62,4.53,0,1.13,4.77,.083);
          for(let j=0;j<5;j++)solto(g,'bloco',j===4?0xd7503a:madeira,.62,2.62+j*.93,.07,1.18,j===4?.32:.046,.056)
       }
       solto(eixo,'bola',ouro,0,0,.11,.48,.48,.48)
     }
   }
   if(!campo){
     if(baratie){
        for(let j=0;j<112;j++){
          const a=j*2*pi/112,x=-4+51.16*sin(a),z=-6+51.16*cos(a);
          if(x>0&&abs(z-22)<6)continue;
          bloco(0x29675e,x,1.08,z,3.04,2.56,1.23,0,a);
          bloco(ouro,x,2.16,z,3.03,.133,1.28,0,a);
          poste(vigas,x,2.83,z,.094,1.23);
          bloco(madeira,x,3.41,z,3.07,.163,.179,0,a)
        }
        // Mastros, velas, passarelas e vigias do restaurante flutuante.
        for(const [x,z] of [[-16,-22],[14,12]]){
          const y=nivel(x,z);circulo(x,z,.51);
          poste(madeira,x,y+10,z,.29,21);
          for(let j=-1;j<=1;j++)bloco(vigas,x,y+14+j*4,z,12-1.77*j,.17,.21);
          for(let i=0;i<12;i++){
            const p=i/12;
            bloco(i%5===0?0x37887b:cru,x,y+10.33+i*.662,z+.13+1.23*sin(p*2*pi)**2,12-2*p,.75,.14,.55*sin(p*4*pi))
          }
          bloco(0xa13339,x+1.47,y+20.1,z,2.96,1.23,.073)
        }
        for(const k of [-1,1]){
          const x=k*17,z=-31;
          poste(0x316e61,x,7,z,4.7,11);poste(0xfde8bd,x,11,z,5,2);
          for(const j of [4,7,9,12])poste(ouro,x,j,z,4.94,.214);
          for(let j=-2;j<=2;j++)fixo('bola',vidro,x+4.6*sin(j*.54),7.96,z+4.64*cos(j*.54),.59,.67,.62);
          fixo('pico',0x26554e,x,14,z,5.11,4.8,5.11);
          poste(0x34394a,x,16,z,1.1,7);poste(0xb44838,x,19,z,1.34,.64);
          obst.push({x,z,r:4.84})
        }
        for(let j=0;j<7;j++){
          const u=-56+1.04*j;
          fixo('bola',j%2?0x38857b:0x306e63,u,7,13,3,2.74+j*.3,4.6-j*.19)
        }
        for(const k of [-1,1]){
          fixo('bola',cru,-55,8.8,13+k*3.73,1.16,1.12,.68);
          fixo('bola',0x1c3042,-55.35,8.65,13+k*4.21,.71,.69,.23);
          fixo('folha',0xe8aa47,-50,8,13+k*5.21,2.45,8,1.86,-k*1.1)
        }
     }else{
       torre(-16,-22,lugar==='foosha');torre(38,-15,false)
     }
   }
   // Cais e caravela do capitão.
   for(let i=0;i<54;i++)bloco(i%3?0xb67144:0x995936,36+i*.547,1.034,22,.53,.26,4.15);
   for(let i=0;i<11;i++)for(const k of [-1,1]){
      poste(vigas,36+i*2.8,.473,22+2*k,.149,3.04);poste(0xf2d48e,36+i*2.8,1.75,22+2*k,.154,.22)
   }
   const navio=Bordo.estado(),vela=navio.cor||'#0e8393';
   const lona=Paisagem.caravela(cena,vela,poste,fixo);
   obst.push({x:58,z:14,w:3.86,d:8.26});
   if(campo)clareiras.push([-7,7.1],[7,7.1],[10,-8.5],[-12,-6.9]);
   const limiteRua=selva?3:4;
   const paleta=ref==='novo-wano'?[0xdf8b9c,0xf7a9c8,0xeac1dd,0xffd5da]:neve?[0xdaefff,0x73949c,0x4d836c]:coral?[0xe77873,0xf8b9bf,0xaf789e]:seco?[0x8eac50,0x849341,0x66854b]:[0x4f9940,0x82bb42,0x278558,0x339748,0x9aca4c];
   function arvore(x,z,h){
     const y=nivel(x,z),r=h*.059;
     circulo(x,z,r);
     obst[obst.length-1].copa=h;
     for(let i=0;i<4;i++){
       const a=1.57*i+x+z;
       fixo('tronco',vigas,x+sin(a)*r*.78,y+r*.44,z+cos(a)*r*.78,r*.59,r*3.23,r*.59,-.47,a,.085)
     }
     fixo('tronco',vigas,x,y+h*.32,z,r,h*.72,r,.03,.5,.052);
     if(neve||seco){
       // Manter o sorteio original dos próximos obstáculos separado da arte.
       for(let i=0;i<(neve?2:4);i++)rnd();
       fixo('frondes',0xffffff,x,y,z,h,h,h,0,x+z);
       if(seco)for(let j=0;j<3;j++){
          const t=j*2.1+x;
          fixo('bola',0x7a4626,x+.12*sin(t),y+h*.637,z+.12*cos(t),.148,.179,.148)
       }
     }else{
       for(const k of [-1,1])fixo('tronco',madeira,x+r*k,y+h*.48,z,r*.57,h*.356,r*.6,0,.2,-k*.49);
       for(let j=0;j<7;j++){
          const t=j*2.39,sinA=sin(t),v=h*(.174+.081*rnd());
          const folha=escolher(paleta);
          fixo('copa',folha,x+sinA*h*.224,y+h*(.6+j*.046),z+cos(t)*h*.22,v,v*.88,v,.25,t,.12);
          if(qualidade&&j<4)fixo('copa',folha,x+sinA*h*.338,y+h*(.531+j*.05),z+cos(t)*h*.35,v*.61,v*.51,v*.63,-.38,-t,.25)
       }
     }
   }
   if(!baratie)for(let i=0;i<(selva?480:303);i++){
      const x=-101+156*rnd(),z=-67+132*rnd(),h=4.1+6.6*rnd()+(selva?4:0);
      if(ocupado(x,z,h*.065)||trilha(x,z)<limiteRua||nivel(x,z)<1.52||hypot(x,z)<(selva?10:24)||abs(x)<6&&z>0||x>9&&abs(z-22)<4)continue;
      arvore(x,z,h)
   }
   if(!baratie)for(const [x,z] of [[-7,15],[10,16],[-12,24],[15,26],[15,-7],[-15,-5],[22,27],[-4,-17]])arvore(x,z,6.1+rnd()*2.9);
   if(!baratie)for(let j=0;j<78;j++){
      const x=-97+154*rnd(),z=-65+121*rnd(),n=nivel(x,z),r=1+rnd()*2;
      if(n<.13||ocupado(x,z,r)||trilha(x,z)<4||hypot(x,z)<25)continue;
      fixo('rocha',pedra,x,n,z,r,r*.84,r*.96,.12,rnd(),.26);
      circulo(x,z,r*.86)
   }
   if(!campo)for(const z of [12,-6,-23]){
     for(const k of [-1,1])poste(vigas,k*4.75,nivel(k*4.75,z)+2.69,z,.087,5.63);
     for(let j=0;j<20;j++){
       const x=j*.48-4.56,y=nivel(0,z)+4.81+.046*x*x;
       bloco(vigas,x,y,z,.513,.034,.044,0,0,.09*x);
       if(j%2===1)fixo('folha',[0xf46036,0xffbe38,0x16a49c][j%3],x,y-.328,z,.241,.665,.034,pi,0,.06*x)
     }
   }
   if(vulcao){
      fixo('tronco',0x5a3f47,-19,13,-60,26,29,26);
      poste(0xff4e1c,-19,27.56,-60,16.41,.29);
      for(let j=0;j<12;j++)fixo('bola',0x8e7a83,-19+j*1.4,28+j*2,-61,4+j*.41,4,4+.28*j)
   }
   if(zou){
      for(let i=0;i<20;i++)fixo('tronco',0x655746,-6+cos(i)*5,6,-42+sin(i)*6,3,27,3,.105,i,.2);
      for(let i=0;i<45;i++)fixo('bola',escolher(paleta),-6+cos(i)*rnd()*16,21+8*rnd(),-42+sin(i)*rnd()*14,9,6,9)
   }
   // Cada região tem marcos e pontos de coleta próprios, preservando as saídas e os caminhos.
   const wano=ref==='novo-wano',agua=ref==='paraiso-water-seven',fundo=ref==='novo-fishman-island';
   const flutuantes=[];
   if(wano){
      for(let i=0;i<5;i++){
         const r=8-i;
         bloco(0xffeed8,18,6+i*4,-45,r*1.62,4,r*1.57);
         fixo('pico',0x264053,18,8.64+i*4,-45,r*1.87,4.6,r*1.87,0,.77);
         for(const k of [-1,1]){
           poste(0xae302d,18+k*r*.72,6+i*4,-45+r*.79,.36,4);

         }
      }
      for(const z of [-12,-26]){
        for(const k of [-1,1])poste(0xad2926,3.45*k,nivel(0,z)+3,z,.29,6.4);
        bloqueTorii(z)
      }
      function bloqueTorii(z){
        const y=nivel(0,z);
        bloco(0xba302a,0,y+5.18,z,8.9,.38,.4);bloco(0x272039,0,y+6.38,z,10,.52,1);
        bloco(0xebae54,0,y+5.74,z,.8,1.15,.24)
      }
   }
   if(seco){
      for(const [x,z,r] of [[-51,-30,22],[-82,-51,16],[41,-56,18]]){
         fixo('piramide',0xdf9850,x,nivel(x,z)+r*.6-2,z,r,r*1.2,r,0,pi/4);
         fixo('piramide',0xffcf58,x,nivel(x,z)+r*1.14-2,z,r*.12,r*.147,r*.12,0,pi/4);
         obst.push({x,z,w:r*.69,d:r*.69})
      }
   }
   if(alto){
     for(let i=0;i<9;i++){
        const x=-89+21*i,z=-60-cos(i)*33,y=18+sin(i*7)*9;
        fixo('pico',0x789fa7,x,y,z,10,13,10,pi,0);
        for(let j=-2;j<=2;j++)fixo('bola',0xfff8ef,x+j*3,y+6,z,5,3.1,6);
        fixo('bola',0x81cd79,x,y+7,z,7.4,2.8,7.4);
        for(let j=0;j<3;j++)poste(0xfff1c4,x+3*j-3,y+11,z,.5,9-j*2)
     }
   }
   if(agua){
      // Cidade em terraços e canais elevados vistos acima do bairro das docas.
      for(let i=0;i<4;i++){
        const y=11+i*5,r=29-i*5,z=-57;
        poste(0xf1ca97,-11,y,z,r,5.4);poste(0x9c5340,-11,y+2.59,z,r+.5,.58);
        for(let j=-7;j<=7;j++){
          const u=j*.172;
          bloco(0x245b6a,-11+r*sin(u),y,z+r*cos(u),.98,2.03,1.17,0,u)
        }
        for(const k of [-1,1])bloco(0x73dbea,-11+k*5,y,z+r+.45,2.71,5.82,1.65,.04,k*.31)
      }
      poste(0xeef2da,-11,32,-57,2.24,9);poste(0x60d4ea,-11,36,-57,5,.76);
      for(const x of [-35,36]){
         for(let i=0;i<10;i++){
           const z=-47+i*8;
           bloqueCanal(x,z,nivel(x,z))
         }
      }
      function bloqueCanal(x,z,y){
         bloco(0x29b8cd,x,y+.2,z,6,.34,8.2);
         for(const k of [-1,1]){
           bloco(0xede1be,x+k*3.3,y+.3,z,.56,1.57,8.2);
           poste(0xc5836e,x+k*3.3,y+.75,z,.5,2.4)
         }
         if(z===1||z===25||z===-23)bloco(0x976649,x,y+.75,z,8,.45,3.8)
      }
   }
   if(lugar==='sabaody'){
      for(const [x,z] of [[-19,-44],[27,-40],[-46,35],[33,41]]){
         fixo('tronco',0x4c7770,x,14,z,6.68,41,6.73);
         for(let j=0;j<8;j++){
            const r=j*.785;
            fixo('tronco',0x538c79,x+5*sin(r),7,z+5*cos(r),1.41,17,1.42,-.54,r);
            fixo('copa',j%2?0x5ebd84:0x37a798,x+7*sin(r),32+j%3,z+7*cos(r),11,5,11)
         }
      }
   }
   if(fundo||lugar==='sabaody'){
      for(let j=0;j<23;j++){
         const x=sin(j*2.41)*31,z=-12+32*cos(j*2.41);
         if(trilha(x,z)<2.6)continue;
         for(let i=0;i<6;i++){
           const h=.8+sin(i)*.6;
           fixo('tronco',j%2?0xff7b72:0xa78adf,x+cos(i)*.28,nivel(x,z)+h*.46,z+sin(i)*.28,.12,h,.16,.4,i,.24)
         }
      }
      for(let j=0;j<29;j++){
         const o=new T.Mesh(geo.bola,new T.MeshBasicMaterial({color:0x97edff,transparent:true,opacity:.19,depthWrite:false}));
         o.scale.setScalar(.13+.43*(j%5)/5);o.position.set(21*sin(j*2.11),1,-14+23*cos(j*1.61));cena.add(o);flutuantes.push(o)
      }
   }
   if(ref==='east-foosha'||ref==='east-syrup'){
      for(let j=0;j<2;j++){
         const x=j?-28:25;
         for(let i=0;i<14;i++){
            const z=6+i*.7;
            bloco(0x896039,x,nivel(x,z),z,9,.37,.387);
            for(let k=-4;k<=4;k++)fixo('folha',i%2?0x93bb48:0xf5c049,x+k,nivel(x+k,z)+.31,z,.25,.87,.148,.16,k,.18)
         }
         for(const k of [-1,1])for(let l=0;l<8;l++){
            const z=5+l*1.7,y=nivel(x+k*5,z);poste(vigas,x+k*5,y+.48,z,.088,1.02);
            if(l<7)bloco(madeira,x+k*5,y+.69,z+.8,.12,.16,1.77)
         }
      }
   }
   if(/shells|loguetown|lobby|dressrosa|drum|lvneel|mary|mariejois/.test(ref)){
      for(const k of [-1,1]){
         const x=22+k*6;
         poste(0xd9ccc2,x,11,-45,3.38,14);
         poste(0x8995a5,x,17.71,-45,3.74,1.44);
         fixo('pico',0x3d596f,x,21,-45,4.04,6,4.04)
      }
      bloco(0xe8ded1,22,9,-45,14,13,7);
      for(let j=0;j<4;j++)bloco(0x304455,17+j*3,13,-41.44,1.14,2.37,.42)
   }
   if(/egghead|spider|weatheria/.test(ref)){
      for(let i=0;i<7;i++){
         const x=22+i*4,z=-41-i*3;
         poste(0xd3e4ef,x,12,z,3,20+sin(i)*6);
         for(let j=0;j<4;j++)poste(j%2?0x65fbfe:0x196590,x,16+j*1.7+sin(i)*3,z,3.16,.75)
      }
   }

   // Pontos de referência visíveis desde as trilhas.
   if(ref.startsWith('red-')||ref.startsWith('reverse-')){
      for(let j=0;j<26;j++){
        const x=-134+j*10,z=-98+sin(j*.5)*5,h=49+8*cos(j*.8);
        fixo('tronco',j%2?0xbe5943:0x9b4540,x,h*.44,z,10,h,14,.04,j,.02);
        fixo('rocha',0xe09469,x,h*.94,z,10,3,10)
      }
   }
   if(campo){
      for(const [x,z] of [[-7,4],[7,4],[10,-11.6],[-12,-10]]){
        const y=nivel(x,z);
        portas.push({x,z:z+3.1});
        for(const k of [-1,1]){
          bloco(k===1?0xf0c578:0xd38846,x+k*.97,y+1.16,z,.118,3.69,4.47,0,0,k*.67);
          poste(madeira,x,y+1.48,z+k*2,.082,3.25)
        }
        obst.push({x,z,w:1.95,d:2});
        barril(x+2.46,y,z+.8)
      }
   }
   if(ref==='paraiso-little-garden'){
      // A ossada acompanha o caminho de entrada. As costelas ficam fora da trilha.
      for(let j=0;j<9;j++){
         const z=13+j*1.47,amplitude=1+.3*sin(j*.41);
         for(const k of [-1,1]){
            const x=k*(7.48+amplitude),y=nivel(x,z),fator=amplitude*(1+.11*cos(1.76*j+k));
            if(ocupado(x,z,.43))continue;
            circulo(x,z,.44);
            const limite=j%5===2?3:6;
            for(let u=0;u<limite;u++){
               const ponto=t=>[x+k*fator*(.315*t-.112*t*t),y+fator*(1.19*t-.068*t*t)-.24,z+.086*t];
               const [x1,y1,z1]=ponto(u),[x2,y2,z2]=ponto(u+1),r=.46-.054*u;
               fixo(u+1===limite&&limite===6?'pico':'tronco',u<2?0xddc692:0xffe6bc,(x1+x2)*.5,(y1+y2)*.5,(z1+z2)*.5,
                 r,hypot(x2-x1,y2-y1)+.132,r*.88,.08,0,-Math.atan2(x2-x1,y2-y1));
               if(u)fixo('bola',0xf9dfb7,x1,y1,z1,r,r,r*.84)
            }
         }
      }
      // Um herbívoro de pescoço longo no vale ao lado da cratera.
      const x=22,z=-38,y=nivel(x,z),pele=0x497f77;
      fixo('bola',pele,x,y+4,z,3.3,2.95,6);
      for(const k of [-1,1])for(const l of [-1,1])poste(pele,x+k*1.67,y+1.61,z+l*2.34,.83,4.76);
      fixo('tronco',pele,x-1.42,y+8.8,z+4,1.49,11,1.72,.2,0,.28);
      fixo('bola',pele,x-3,y+14,z+5.4,1.33,1,1.69);
      for(const k of [-1,1])fixo('bola',0x172435,x-3+k*.99,y+14.26,z+6,.24,.25,.21);
      for(let i=0;i<7;i++)fixo('pico',0xe5ac5b,x,y+6.4+.12*i,z-3+i, .61,1.9,.65);
      fixo('pico',pele,x,y+4,z-8,1.83,12,1.82,-1.58);
      circulo(x,z,4.9)
   }
   // A borda elevada de Zou termina em uma camada de névoa.
   if(zou){
      for(let i=0;i<60;i++){
         const a=i*pi/30;
         fixo('tronco',i%2?0x746a6c:0x827873,-25+cos(a)*79,-13,-14+sin(a)*79,7,26,7,0,a)
      }
      for(const k of [-1,1]){
        fixo('bola',0x887e83,57,-14,18+k*29,24,24,19);
        fixo('pico',0xffe5b8,83,3,18+k*17,3.4,31,3.4,0,0,-1.08)
      }
      fixo('bola',0x766d79,66,-12,18,24,21,28);
      for(let j=0;j<13;j++)fixo('bola',0x726975,85+j*2.3,-3+.126*j*j,18,7-j*.26,6.5-j*.24,6.7-j*.26);
      mar.position.y=-35;mar.material.uniforms.nuvem.value=.85
   }
   if(ref==='west-kano')for(let j=0;j<11;j++){
     const x=-70+j*9.4,z=-61+9*sin(j),h=17+9*cos(3*j);
     fixo('tronco',0x857675,x,h*.52,z,3.7,h,3.7);
     fixo('bola',0x548862,x,h,z,3,1.2,3);
   }
   const aves=[];
   if(Era.mov)for(let j=0;j<(qualidade?8:3);j++){
      const g=new T.Group();cena.add(g);
      const ave=Fauna.criar('gaivota',g);
      ave.mesh.castShadow=false;
      aves.push({g,ave})
   }
   let halos;
   if(!campo){
      for(const z of [-22,-6,12,20])for(const k of [-1,1]){
         const x=k*4.7,y=nivel(x,z);
         poste(vigas,x,y+1.46,z,.065,3.37);poste(ouro,x,y+2.98,z,.25,.08);
         poste(0xffbd51,x,y+2.69,z,.19,.51);poste(vigas,x,y+2.41,z,.216,.07);luzes.push(vet(x,y+2.69,z))
      }
      const brilho=new T.ShaderMaterial({
         transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{forca:{value:0}},
         vertexShader:`varying vec2 centro;
           void main(){
              centro=position.xy*2.;
              vec4 p=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
              p.xy+=position.xy*1.69;
              gl_Position=projectionMatrix*p;
           }`,
         fragmentShader:`uniform float forca;varying vec2 centro;
           void main(){
              float halo=max(0.,1.-length(centro));
              gl_FragColor=vec4(1.,.59,.18,forca*halo*halo);
           }`
      });
      halos=new T.InstancedMesh(new T.PlaneGeometry(),brilho,luzes.length);
      luzes.forEach((v,j)=>halos.setMatrixAt(j,new T.Matrix4().setPosition(v)));
      cena.add(halos)
   }
   function ambiente(t,dia){
     for(const [i,{g,ave}] of aves.entries()){
        const a=t*.14+i*.22;
        g.position.set(6+cos(a)*(35+i*2),13+sin(t+i)+2*i,-17+sin(a)*21);
        g.rotation.set(-.083*cos(t+i),Math.atan2(-sin(a)*(35+i*2),cos(a)*21),.209+.083*sin(t+i),'YXZ');
        ave.animar(t+i*1.31)
     }
     if(halos){
        halos.visible=dia<.9;
        halos.material.uniforms.forca.value=(1-dia)*(.76+(Era.mov?.07*sin(6*t):0))
     }
   }

   // O arco marca a entrada da trilha do guardião.
   for(const k of [-1,1]){
     const y=nivel(k*3,-39);
     obst.push({x:k*3,z:-39,w:.74,d:.74});
     poste(pedra,k*3,y+3.28,-39,.677,7.14);bloco(0xc7b8a0,k*3,y+6.43,-39,1.97,1.07,1.73)
   }
   bloco(0x988875,0,nivel(0,-39)+7.14,-39,9,.88,1.44);
   const marcos=Regioes.construir({ref,fixo,bloco,poste,nivel,obst,ocupado,seed:semente});
   tintas.sombras(obst);agrupar();
   const jardim=Paisagem.criar({cena,qualidade,semente,nivel,trilha,forma,tintas,estilo,neve,seco,baratie,selva,ref,copas});
   let chuva,clima='Céu limpo',ciclo=-1,ultimoSol=-99;
   if(qualidade&&Era.mov){
      const pos=new Float32Array(480*3);for(let j=0;j<pos.length;j++)pos[j]=rnd()*40-20;
      const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(pos,3));
      chuva=new T.Points(g,new T.PointsMaterial({color:0xeafcff,transparent:true,opacity:.8,size:neve?.088:.054}));cena.add(chuva)
   }
   let ultimaChuva=0;
   function animar(t,p){
     const hora=ref==='paraiso-enies-lobby'?12:estilo==='tumulo'?22:(Date.now()/120000+9)%24;
     const angulo=(hora-6)*pi/12,luzDia=rampa(-.32,.34,sin(angulo)),dia=.18+.82*luzDia,calor=(1-rampa(.0,.52,abs(sin(angulo))))*rampa(-.32,-.035,sin(angulo));
     if(~~(t*2)!==ciclo){
       ciclo=~~(t*2);
       clima=neve?'Neve':seco?'Tempo seco':vulcao?'Cinzas':(Math.floor(Date.now()/360000)+f)%6===0?'Chuva':'Céu limpo';
       const u=ceu.material.uniforms;
       u.cima.value.set(0x071144).lerp(cor(clima==='Chuva'?0x5076a0:0x1166ca),luzDia).lerp(cor(0x553f93),calor*.53);
       u.base.value.set(0x34598d).lerp(cor(0xabe6ff),luzDia).lerp(cor(0xffae79),calor);
       u.solCeu.value.set(cos(angulo)*.82,abs(sin(angulo))*.82+.17,.46).normalize();
       u.dia.value=luzDia;u.poente.value=calor;u.chuva.value=Number(clima==='Chuva');
       cena.fog.color.copy(u.base.value);
       cena.fog.density=clima==='Chuva'||neve?.0125:.00865;
       luz.color.set(0x748ae3).lerp(cor(0xdaf1ff),luzDia);
       luz.groundColor.set(0x7470c1).lerp(cor(0xb6a8d1),luzDia);
       luz.intensity=1.01+dia*.42;sol.intensity=.33+dia*(clima==='Chuva'?1.63:3.15);
       sol.color.set(0x85acff).lerp(cor(0xffefd0),luzDia).lerp(cor(0xff9b64),calor);
       mCel.uniforms.dia.value=dia;mar.material.uniforms.dia.value=dia;
       if(chuva)chuva.visible=['Chuva','Neve','Cinzas'].includes(clima);
     }
     const decorrido=clamp(t-ultimaChuva,0,.16);ultimaChuva=t;
     if(chuva?.visible){chuva.position.copy(p);const a=chuva.geometry.attributes.position;for(let i=0;i<a.count;i++)a.setY(i,((a.getY(i)+20+(clima==='Chuva'?-14:-2.2)*decorrido+40)%40)-20);a.needsUpdate=true}
     if(qualidade>=2&&t-ultimoSol>(qualidade===3?.044:.107)){
       // Manter o mapa de sombras fixo durante a passada reduz a cintilação
       // nas telhas e nas folhas. Recentrar só ao sair do miolo do mapa.
       if(ultimoSol<0||sol.target.position.distanceToSquared(p)>36){
          sol.position.set(p.x-36,p.y+52,p.z+28);sol.target.position.copy(p)
       }
       renderer.shadowMap.needsUpdate=true;ultimoSol=t
     }
     ceu.position.copy(camera.position);ceu.material.uniforms.reloj.value=Era.mov?t:0;
     lona.value=mar.material.uniforms.tempo.value=Era.mov?t:0;
     if(Era.mov)for(const m of moinhos)m.rotation.z=t*.39;
     if(fundo){cena.fog.color.set(0x247ba2);cena.fog.density=.028;ceu.material.uniforms.cima.value.set(0x3eace2);ceu.material.uniforms.base.value.set(0x105d88)}
     if(Era.mov)flutuantes.forEach((b,j)=>b.position.y=1+(t*(.7+j*.024)+j*3)%17);
     for(const {obj,center,radius,perto,longe} of bosques){
        const d=camera.position.distanceTo(center)-radius;
        const corte=qualidade<2?18:33;
        if(d>corte)obj.geometry=longe;
        else if(d<corte-4)obj.geometry=perto;
        obj.castShadow=p.distanceTo(center)<radius+37
     }
     tintas.atualizar(Era.mov?t:0,dia);ambiente(t,dia);
     jardim.animar(Era.mov?t:0,p,camera.position,dia,sol.color,clima);
     return [hora,clima]
   }
   return {portas,marcos,altura,nivel,forma,obst,tesouros,feras,animar,selva,zou,neve,vulcao,alto,coral,solto,rnd}
 }
 return {criar,estilizar}
})();
