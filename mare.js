// Os modelos e o cenário compartilham as faixas de luz. A luz do ambiente,
// a névoa, os mapas de textura e as sombras continuam sob controle da cena.
window.Mare=(()=>{
 'use strict';
 const T=window.THREE;
 if(!T)return;
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cor=c=>new T.Color(c);
 const {abs,min,max,sign,sin,cos,PI}=Math,lim=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
 const pintados=new WeakSet();
 function tinta(mat,ator=false,estado=null){
   if(!mat||pintados.has(mat)||mat.transparent||!(mat.isMeshStandardMaterial||mat.isMeshLambertMaterial||mat.isMeshPhongMaterial))return mat;
   pintados.add(mat);
   const anterior=mat.onBeforeCompile,chave=mat.customProgramCacheKey();
   mat.customProgramCacheKey=()=>chave+'-mare-'+(estado?'rig':ator?'ator':'local');
   mat.onBeforeCompile=function(shader,render){
     anterior.call(this,shader,render);
     if(estado){
       Object.assign(shader.uniforms,estado);
       shader.vertexShader='attribute vec2 expressao; uniform float fechar; varying float pulso;\n'+shader.vertexShader
         .replace('#include <begin_vertex>','#include <begin_vertex>\ntransformed.y -= expressao.x*fechar; pulso=expressao.y;');
       shader.fragmentShader='uniform float armadura; varying float pulso;\n'+shader.fragmentShader
         .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.013,.012,.039),pulso*armadura);');
     }
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 vistaMare=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
       float borda=abs(dot(normal,vistaMare));
       float relevo=dot(normal,normalize(vec3(-.53,.76,.52)));
       vec3 tom=mix(vec3(.56,.56,.78),vec3(.98,.97,.98),smoothstep(-.14,-.045,relevo));
       tom+=vec3(.145,.107,.06)*smoothstep(.51,.57,relevo);
       vec3 tintaMare=diffuseColor.rgb*tom;
       ${ator?`
       outgoingLight=mix(min(outgoingLight,1.33*diffuseColor.rgb+.04),tintaMare,.65);
       outgoingLight+=vec3(.32,.46,.68)*smoothstep(.67,.94,1.-borda)*max(0.,normal.y+.25);
       outgoingLight=mix(outgoingLight,vec3(.013,.009,.029),.71*(1.-smoothstep(.068,.155,borda)));`:`
       outgoingLight*=mix(vec3(1.),tom,.62);
       outgoingLight+=.07*tintaMare;
       outgoingLight*=1.-.28*(1.-smoothstep(.06,.19,borda));
       outgoingLight+=.035*vec3(.72,.87,1.)*max(0.,normal.y)*(1.-smoothstep(.08,.37,borda));`}
       #include <opaque_fragment>
     `);
   };
   mat.needsUpdate=true;
   return mat
 }
 function cenario(cena){
   cena.traverse(o=>{if(o.isMesh){
     if(Array.isArray(o.material))o.material.forEach(m=>tinta(m));else tinta(o.material)
   }});
 }
 // Armazenamento intercalado de 18 bytes por vértice, seguido dos índices locais.
 const fontes=new Map();
 function fonte(id){
   if(fontes.has(id))return fontes.get(id);
   const {ossos,partes,bin}=window.MareDados[id],raw=atob(bin);
   const bytes=new Uint8Array(raw.length);
   for(let i=0;i<raw.length;i++)bytes[i]=raw.charCodeAt(i);
   let offset=0;
   const dados={id,ossos,partes:partes.map(p=>{
     const bloco={...p,bytes:new Uint8Array(bytes.buffer,offset,p.n*18),sinal:new Int8Array(bytes.buffer,offset,p.n*18),
       pos:new Int16Array(bytes.buffer,offset,p.n*9),indices:new Uint16Array(bytes.buffer,offset+p.n*18,p.q)};
     offset+=p.n*18+p.q*2;
     return bloco;
   })};
   fontes.set(id,dados);return dados
 }
 function criar(c,itens,info,m){
   const id=info.id,tem=(...nomes)=>nomes.includes(id);
   const modelo=fonte(['rio','kael','atlas','kael','rio','atlas'][c.porte]);
   const corte=fonte(['kael','atlas','rio','kael','atlas'][c.penteado]);
   const {ossos}=modelo;
   const hip=ossos[1][3],ombro=ossos[5][3],pescoco=ossos[12][3],craneo=ossos[13][3];
   const Y=m.base+m.ombroY-.078,H=m.topo-.587*m.cabeca/.51,S=m.cabeca*4;
   const alto=y=>y<hip?m.base*y/hip:y<ombro?m.base+(y-hip)*m.ombroY/(ombro-hip):
      y<pescoco?Y+(y-ombro)*.155/(pescoco-ombro):y<craneo?mix(Y+.155,H,(y-pescoco)/(craneo-pescoco)):H+(y-craneo)*S;
   const pelo=tem('mink','yet','yetao');
   const pele=pelo?cor(c.pele).lerp(cor(c.cabelo),id==='mink'?.25:.52):cor(c.pele);
   const roupa=itens.find(i=>i.equipado==='roupa'),arma=itens.find(i=>i.equipado==='arma');
   const pano=cor(c.roupa),tintaCabelo=cor(c.cabelo);
   const paleta={Pele:pele,Cabelo:tintaCabelo,Mechas:tintaCabelo.clone().multiplyScalar(1.78).addScalar(.014),
     Íris:cor(c.olhos),Tecido:pano,Cetim:cor(c.faixa),Vivo:cor(c.faixa).multiplyScalar(1.7),
     Calça:cor(['#333e5b','#392233','#365451','#dae1e9'][c.traje]).lerp(pano,.11),
     Forro:cor(['#765044','#282336','#80522e','#313957'][c.traje])};
   const massa=[.396,.499,.614,.499,.396,.614][c.porte];
   const ax=m.ombro/massa,az=m.dorso/[.222,.268,.337,.268,.222,.337][c.porte];
   const pelve=m.quadril/[.311,.369,.439,.369,.311,.439][c.porte];
   const cintura=m.cintura/[.266,.323,.426,.323,.266,.426][c.porte];
   const largura=m.biceps/[.12,.158,.193,.158,.12,.193][c.porte];
   const musculo=c.musculos*.043,braco=m.braco/.601;
   const ombroX=ossos[5][2],lateral=max(0,(pelve-ax)*.13,(cintura-ax)*.132);
   const maxilar=[1,1.075,1.18][c.rosto];
   // A peça e os pivôs passam pela mesma transformação na pose de repouso.
   // A mistura pelos pesos do ombro evita degraus na axila e nas mangas.
   function forma(x,y,z,a,face){
     if(face)return [x*S,H+(y-craneo)*S,z*S];
     const t=(y-hip)/(ombro-hip),f=lim((t-.3)*1.58),g=lim((y-ombro)/(craneo-ombro));
     const larguraTronco=t<.3?mix(pelve,cintura,lim(t/.3)):mix(cintura,ax,f);
     const barriga=1+(c.porte===3?.46:c.porte===5?-.14:0)*max(0,1-abs(t-.37)*2);
     const sx=mix(larguraTronco*(1+musculo*lim(1-t*2)),1,g);
     let X=2.1*x*sx,Z=2.1*z*mix(az*barriga,1,g),A=alto(y);
     if(a){
       const alonga=lim((ombro-y)/.36);
       const px=ombroX+(.09*alonga);
       const centro=px+ombroX*(ax-1)+lateral*alonga;
       const rx=1+(largura-1)*(.34+.66*lim((y-1.07)*4));
       X=mix(X,2.1*sign(x)*(centro+(abs(x)-px)*rx),a);
       Z=mix(Z,z*2.1*rx,a);
       A=mix(A,Y+2.15*(y-ombro)*braco,a);
     }
     return [X,A,Z]
   }
   const raiz=new T.Group(),juntas={},bones=[],pontos=[];
   raiz.name='Maré · '+modelo.id+' · '+info.nome;
   for(const [i,[nome,p,x,y,z]] of ossos.entries()){
     const b=new T.Bone();b.name=nome;juntas[nome]=b;bones.push(b);
     const pos=v(...forma(x,y,z,+(i>=5&&i<=7||i>=9&&i<=11),i===13));pontos.push(pos);
     b.position.copy(pos);if(p>=0)b.position.sub(pontos[p]);(bones[p]||raiz).add(b)
   }
   const duplos=[];
   if(id==='bracos')for(const lado of ['R','L']){
     const cot=juntas['Forearm'+lado],mao=juntas['Hand'+lado],extra=new T.Bone();
     extra.name='Cotovelo'+lado;extra.position.copy(mao.position).multiplyScalar(.44);
     mao.position.sub(extra.position);cot.add(extra);extra.add(mao);bones.push(extra);duplos.push(extra)
   }
   const partes=modelo.partes.filter(p=>p.parte!==5&&!(id==='sereia'&&(p.parte>=8||p.parte===1&&['Calça','Couro'].includes(p.mat)))&&
     !(p.parte===4&&['Vivo','Ouro'].includes(p.mat)));
   if(c.penteado!==4)partes.push(...corte.partes.filter(p=>p.parte===5));
   const total=partes.reduce((n,p)=>n+p.n,0),pos=new Float32Array(total*3),norm=new Float32Array(total*3);
   const cores=new Float32Array(total*3),idx=new Uint8Array(total*4),pesos=new Float32Array(total*4);
   const expr=new Float32Array(total*2),indices=[];
   let base=0;
   for(const p of partes){
     const {bytes,sinal,mat,parte}=p,face=parte>=3&&parte<=5;
     const tinta=paleta[mat]||cor(p.cor),offset=parte===5?craneo-corte.ossos[13][3]:0;
     const ocultos=new Uint8Array(p.n);
     for(let j=0;j<p.n;j++){
       const k=18*j,i=j+base,r=i*3;
       let x=p.pos[9*j]/1e4,y=p.pos[9*j+1]/1e4+offset,z=p.pos[9*j+2]/1e4;
       let a=0;
       for(let l=0;l<4;l++){
         let osso=bytes[k+9+l],peso=bytes[k+13+l]/255;
         if(osso>=5&&osso<=7||osso>=9&&osso<=11)a+=peso;
         if(id==='bracos'&&(osso===6||osso===10)&&y<mix(ossos[osso][3],ossos[osso+1][3],.44))osso=osso===10?22:23;
         idx[i*4+l]=osso;pesos[i*4+l]=peso;
       }
       if(face&&parte!==5){
         const h=y-craneo,u=abs(x);
         if(parte===4&&modelo.id==='atlas'&&((mat==='Contorno'&&h<-.005)||(mat==='Boca'&&h>.04&&u>.014)))ocultos[j]=1;
         if(z>0){
           const boca=lim(1-abs(h-.013)/.014)*lim(1-u/.046);
           const nariz=lim(1-abs(h-.043)/.024)*lim(1-u/.019);
           const olho=lim(1-abs(h-.076)/.037)*lim((u-.008)/.015);
           x*=1+(maxilar-1)*lim((.084-h)*13)+[0,.082,-.18][c.nariz]*nariz;
           z+=[-.002,.006,.001][c.nariz]*nariz;
           y+=boca*(min(u,.026)*[.2,0,-.25][c.boca])+olho*(u-.032)*[0,-.14,.18][c.olhar];
           if(parte===4&&h>.058&&h<.089&&u>.012)expr[i*2]=(h-.073)*S;
         }
       }
       if(parte===5&&c.penteado===3&&z<-.08)y-=.14*lim((craneo+.192-y)*6)*lim((-z-.08)*16);
       const [X,A,Z]=forma(x,y,z,lim(a),face);
       pos[r]=X;pos[r+1]=A;pos[r+2]=Z;
       for(let n=0;n<3;n++)norm[r+n]=sinal[k+6+n]/127;
       const metal=id==='metal'&&x<0&&a>.45;
       const pigmento=metal?(mat==='Pele'?aco:mat==='Couro'?azulMetal:tinta):tinta;
       pigmento.toArray(cores,r);expr[i*2+1]=lim(a)*lim((ombro-y)*6)
     }
     for(let j=0;j<p.q;j+=3){
       const a=p.indices[j],b=p.indices[j+1],d=p.indices[j+2];
       if(!ocultos[a]&&!ocultos[b]&&!ocultos[d])indices.push(base+a,base+b,base+d)
     }
     base+=p.n
   }
   const geo=new T.BufferGeometry();
   for(const [nome,arr,n] of [['position',pos,3],['normal',norm,3],['color',cores,3],['skinIndex',idx,4],['skinWeight',pesos,4],['expressao',expr,2]])
     geo.setAttribute(nome,new T.BufferAttribute(arr,n));
   geo.setIndex(indices);geo.normalizeNormals();
   const estado={fechar:{value:0},armadura:{value:0}};
   const mesh=new T.SkinnedMesh(geo,tinta(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),true,estado));
   mesh.name='Maré · malha';raiz.add(mesh);raiz.updateMatrixWorld(true);
   mesh.bind(new T.Skeleton(bones));mesh.normalizeSkinWeights();mesh.castShadow=true;
   // Esfera fixa com folga para ataques e saltos, sem recalcular a pele a cada quadro.
   mesh.boundingSphere=new T.Sphere(v(0,m.base,0),max(m.base+.43,H-m.base+.96,Y-m.base+2.04*braco+m.ombro));
   const {Head:cabeca,Spine:tronco,Chest:peito}=juntas;
   const par=n=>[juntas[n+'R'],juntas[n+'L']];
   const bracos=par('UpperArm'),pernas=par('Thigh'),cotovelos=par('Forearm'),joelhos=par('Calf');
   const asas=[],capas=[],mechas=[],olhos=[{scale:{get y(){return 1-estado.fechar.value},set y(n){estado.fechar.value=1-n}}}];
   const materiais=new Map();
   function grupo(p,x=0,y=0,z=0){
     const g=new T.Group();p.add(g);g.position.set(x,y,z);return g
   }
   function peca(p,g,c,x=0,y=0,z=0){
     if(!materiais.has(c))materiais.set(c,tinta(new T.MeshLambertMaterial({color:c,side:T.DoubleSide}),true));
     const o=new T.Mesh(g,materiais.get(c));o.position.set(x,y,z);o.castShadow=true;p.add(o);return o
   }
   function oval(p,c,x,y,z,w,h=w,d=w){
     const o=peca(p,new T.SphereGeometry(1,16,10),c,x,y,z);o.scale.set(w,h,d);return o
   }
   function linha(p,c,a,b,r,s=r){
     const delta=v(...b).sub(v(...a)),centro=v(...a).addScaledVector(delta,.5);
     const o=peca(p,new T.CylinderGeometry(s,r,delta.length(),10),c,...centro.toArray());
     o.quaternion.setFromUnitVectors(v(0,1,0),delta.normalize());return o
   }
   function arco(p,c,x,y,z,r,d){
     return peca(p,new T.TorusGeometry(r,d,6,30),c,x,y,z)
   }
   function curva(p,c,pts,r){
     return peca(p,new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(a=>v(...a))),20,r,7),c)
   }
   const face=grupo(cabeca,0,0,.04*S);face.scale.setScalar(S);
   const ouro='#f4bb58',noite='#191931',marfim='#ffedd3',fio=c.cabelo,parLados=[-1,1];
   const cauda=grupo(raiz,0,m.base,-.18),echarpe=grupo(peito,0,Y-pontos[3].y,-m.dorso);
   const barba=c.barba;
   const asasNegras=id==='lunar';
   const alturaCinto=alto(hip+.17),coresMar=['#108f96','#315683','#e25561'],escama=coresMar[c.especie];
   if(tem('peixe','wotan','sereia')){
     if(c.especie===1){
       const barbatana=peca(peito,new T.ConeGeometry(.27,.75,4),escama,0,.16,-m.dorso-.236);
       barbatana.scale.x=.31;barbatana.rotation.x=-.77
     }else if(c.especie===2){
       for(let j=-2;j<=2;j++)linha(face,escama,[.034*j,.19,-.056],[.066*j,.326-.014*abs(j),-.102],.025,.002)
     }
   }
   // A origem da face é a articulação do crânio. Acessórios acompanham o giro e a escala.
   if(c.penteado===4){
     const touca=peca(face,new T.SphereGeometry(1,30,14,0,PI*2,0,1.51),fio,0,.124,-.022);
     touca.scale.set(.105,.119,.127);touca.rotation.x=id==='olho'?-.26:.12;
   }
   if(c.penteado===3)for(let j=-3;j<=3;j++){
     const g=grupo(face,j*.031,.122,-.146+.003*j*j);
     linha(g,fio,[0,0,0],[j*.018,-.399+.013*abs(j),-.062],.046,.002);
     mechas.push([g,0])
   }
   if(barba>=2){
     const larga=barba>=3;
     oval(face,fio,0,-.029,.059,larga?.051:.024,.016,.022);
     linha(face,fio,[0,-.031,.059],[0,barba===4?-.11:-.065,.068],larga?.031:.019,.002)
   }
   for(const k of parLados){
     if(barba===1||barba>=3){
       linha(face,fio,[0,.023,.094],[k*.033,.014,.084],.005,.003);
       linha(face,fio,[k*.033,.014,.084],[k*.041,barba===4?.021:.008,.08],.003,0)
     }
     if(barba>=3)curva(face,fio,[[0,-.032,.066],[k*.045,-.014,.059],[k*.066,.007,.041],[k*.079,.052,.018]],.012);
     if(c.acessorio===0)arco(face,ouro,k*.095,.036,.012,.014,.0028);
     if(c.acessorio===2)arco(face,ouro,k*.036,.074,.104,.029,.0024);
     if(c.acessorio===2)linha(face,ouro,[k*.065,.074,.104],[k*.098,.076,0],.002)
   }
   if(c.acessorio===2)linha(face,ouro,[-.008,.074,.104],[.008,.074,.104],.0021);
   if(c.acessorio===1){
     oval(face,noite,-.036,.074,.092,.032,.024,.01);
     curva(face,noite,[[-.098,.105,0],[-.058,.084,.087],[-.033,.074,.098],[.056,.064,.088],[.105,.056,.002]],.004)
   }
   if(c.acessorio===3||c.tatuagem===2)for(let j=0;j<(c.tatuagem===2?3:1);j++){
     const x=-.058+j*.009;
     curva(face,'#973137',[[x,.112,.073],[x+.013,.079,.093],[x+.029,.037,.087]],.0017)
   }
   if(c.chapeu){
     const chap=c.chapeu,tecido=chap===2?noite:c.faixa;
     oval(face,tecido,0,.204,-.035,.162,chap===1?.041:.105,.178);
     if(chap===2){
       const borda=oval(face,noite,0,.197,-.024,.252,.025,.216);borda.rotation.x=.1;
       for(const k of parLados)linha(face,ouro,[0,.198,.192],[k*.222,.251,.059],.006);
       oval(face,ouro,0,.232,.151,.022,.027,.007)
     }else if(chap===3)oval(face,tecido,.027,.253,-.04,.185,.066,.171).rotation.z=-.24;
     else linha(face,tecido,[.1,.211,-.118],[.196,.083,-.203],.036,.003)
   }
   const cabecaAlta=grupo(face);cabecaAlta.name='Linhagem · '+info.nome;
   if(tem('mink','tontatta')){
     if(id==='mink'){
       for(const k of parLados){
         const coelho=c.especie===1;
         const o=grupo(cabecaAlta,k*.093,.191,-.041);o.rotation.z=-k*(coelho?.19:.37);
         if(coelho){
           oval(o,fio,0,.1,0,.04,.162,.037);oval(o,'#eb957b',0,.108,.026,.026,.132,.016)
         }else{
           linha(o,fio,[0,0,0],[0,.151,0],.069,.003);
           linha(o,'#eb957b',[0,.031,.041],[0,.129,.012],.036,.002)
         }
         oval(face,marfim,k*.015,.022,.091,.02,.014,.019);
         if(c.especie===2)for(let j=0;j<3;j++)linha(face,noite,[k*.077,.061-.011*j,.05],[k*.045,.047-.011*j,.084],.005,.001)
       }
       oval(face,noite,0,.04,.108,.014,.008,.008);
     }else linha(face,c.pele,[0,.046,.1],[0,.037,.179],.014,.004);
     const mat=id==='mink'?fio:'#eeb66d';
     curva(cauda,mat,[[0,0,0],[.37,-.26,-.41],[.79,-.06,-.58],[.84,.27,-.57]],.064);
     oval(cauda,mat,.84,.27,-.57,.092,.15,.088)
   }
   if(id==='olho'){
     oval(face,noite,0,.133,.105,.035,.019,.007);
     oval(face,marfim,0,.133,.108,.03,.015,.006);
     oval(face,c.olhos,0,.133,.115,.012,.013,.002);
     oval(face,noite,0,.133,.117,.006,.009,.002);
     oval(face,'#fff',-.005,.14,.12,.003)
   }
   if(id==='cogumelo'){
     oval(face,'#d33841',0,.219,-.031,.243,.121,.218);
     for(let j=0;j<10;j++)oval(face,marfim,.206*sin(j*.628),.273,.185*cos(j*.628)-.031,.029,.024,.028)
   }
   if(tem('yet','yetao'))for(let j=0;j<18;j++){
     const x=sin(j*.349),z=cos(j*.349),l=id==='yetao'?'#d6e5fb':fio;
     const frente=lim((z-.42)*2.1);
     linha(face,l,[.092*x,.07-.097*frente,.078*z-.021],[.147*x,-.106-.034*(j%2),.144*z-.028],.034,.002)
   }
   if(id==='pescoco')for(let j=0;j<5;j++)
     arco(juntas.Neck,ouro,0,.12+j*.104,.012,.158,.018).rotation.x=PI/2;
   if(id==='serpente'){
     curva(peito,ouro,[[-.10,.183,.33],[0,.162,.35],[.054,.103,.359],[-.043,.05,.36],[0,-.024,.347]],.012);
     oval(peito,ouro,0,-.024,.347,.024,.035,.014)
   }
   if(id==='metal'){
     oval(face,noite,-.047,.081,.087,.054,.034,.016);
     oval(face,'#4efaff',-.045,.078,.102,.033,.009,.004);
     oval(bracos[0],'#384765',0,-.069,-.008,m.biceps*1.43,.24,m.biceps*1.41);
     arco(bracos[0],ouro,0,-.146,-.005,m.biceps*1.33,.031).rotation.x=PI/2;
   }
   let chama;
   if(asasNegras){
     chama=grupo(peito,0,Y-pontos[3].y,-.54);
     for(let j=-3;j<=3;j++){
       const a=j*.086;
       linha(chama,j%2?'#ffbd24':'#fe5823',[a,.01,-.06],[a*1.6+.116,1.06-.17*abs(j),-.196],.145,.001)
     }
     oval(chama,'#ffeb80',0,.22,-.18,.196,.33,.126)
   }
   for(const [i,k] of parLados.entries()){
     if(tem('oni','numan','ancestral')){
       const gigante=id!=='oni',p=[k*(gigante?.209:.118),.217,-.005];
       linha(cabecaAlta,marfim,[k*.086,.139,.005],p,.039,.024);
       linha(cabecaAlta,ouro,[k*.086,.139,.005],[p[0]*.95,.204,-.005],.041,.028);
       linha(cabecaAlta,marfim,p,[k*(gigante?.168:.15),gigante?.365:.326,.025],.024,.001)
     }
     if(tem('oni','ancestral','yetao'))linha(face,marfim,[k*.023,.006,.089],[k*.032,id==='oni'?.038:.052,.107],.009,0);
     if(tem('shandia','ceu','birka','lunar')){
       const asa=grupo(peito,k*m.peito*.56,.22,-m.dorso*1.11);asas.push(asa);
       const cor=asasNegras?'#211f38':'#fff6d9',sombra=asasNegras?'#38345b':'#b9d3ef';
       asa.scale.setScalar(asasNegras?1.38:.85);
       if(id==='birka')asa.rotation.z=-k*1.35;
       curva(asa,cor,[[0,-.2,0],[k*.28,.34,-.16],[k*.81,.59,-.2],[k*1.14,.91,-.31]],.072);
       for(let j=0;j<9;j++){
         const t=j/8;
         const pena=oval(asa,j%2?cor:sombra,k*(.33+t*.607),-.36+t*1.015,-.115-.208*t,.152,.51-.092*t,.052);
         pena.rotation.z=k*(.39-t*1.17)
       }
       if(id==='shandia')for(let j=0;j<2;j++)linha(face,'#a12528',[k*.042,.059-j*.009,.086],[k*.068,.031-j*.01,.051],.004,.001)
     }
     if(tem('ceu','coral')){
       const tom=id==='coral'?'#fc6953':fio;
       curva(cabecaAlta,tom,[[k*.058,.164,-.033],[k*.062,.275,-.031],[k*.125,.321,-.02]],.006);
       oval(cabecaAlta,tom,k*.125,.321,-.02,.016);
       if(id==='coral')for(let j=0;j<3;j++)linha(cabecaAlta,tom,[k*.082,.229,-.03],[k*(.045+.049*j),.313-.018*j,-.014],.018,.006)
     }
     if(id==='sombra')for(let j=0;j<4;j++)
       linha(peito,j%2?'#392963':'#181431',[k*.186,.226,-.19],[k*(.41+j*.22),1.04-.189*j,-.37],.127,.002);
     if(tem('sereia','peixe','wotan')){
       for(let j=0;j<3;j++){
         linha(face,'#245568',[k*.068,.057-j*.011,.065],[k*.053,.041-j*.011,.08],.0035,.001);
         linha(cabecaAlta,escama,[k*.089,.065,-.01],[k*(.172-.012*j),.146-.052*j,-.069],.021,0)
       }
       linha(cotovelos[i],escama,[0,-.17,-.084],[k*.079,-.39,-.333],.126,0)
     }
     if(id==='bracos')oval(duplos[i],c.pele,0,0,0,.139,.161,.139);
     if(c.tatuagem===1){
       const r=.131*largura+.034;
       for(let h=0;h<3;h++)arco(bracos[i],h===1?c.faixa:noite,k*.042,-.148-.049*h,0,r,.016).rotation.x=1.49
     }
     const aba=grupo(peito,k*m.cintura*.76,alturaCinto-pontos[3].y,-m.dorso*.42);capas.push(aba);
     if(c.traje===1||c.traje===3||roupa){
       const longa=c.traje===3||roupa;
       const tecido=longa?(roupa?'#364765':'#fff2d8'):c.roupa;
       const casaca=oval(aba,tecido,0,-.29,-m.dorso*.77,m.quadril*.94,longa?.86:.51,.084);
       casaca.rotation.x=.23;
       linha(aba,ouro,[k*m.quadril*.65,.024,-m.dorso],[k*m.quadril*.65,longa?-.88:-.578,-m.dorso-.19],.014);
       oval(bracos[i],tecido,0,.052,0,m.biceps+.081,.105,m.biceps+.095);
       oval(bracos[i],ouro,0,.011,0,m.biceps+.082,.059,m.biceps+.097)
     }
   }
   if(id==='sereia'){
     cauda.position.set(0,alturaCinto+.036,0);
     const h=cauda.position.y,w=max(.39,m.quadril*1.36);
     // Malha contínua que se afina do cinto até a nadadeira.
     const pontosCauda=[],uv=[],tri=[];
     for(let j=0;j<=32;j++){
       const t=j/32,rx=w*(.94+.16*sin(t*PI*2)-.79*t),z=-t*t*.74;
       for(let l=0;l<32;l++){
         const a=l*PI/16;
         pontosCauda.push(rx*sin(a),-h*t+.14*t*t,z+rx*.77*cos(a));
         cor(escama).lerp(cor('#c4f9ff'),.18*(1+cos(a))+.087*(j%3===0)).toArray(uv,uv.length);
         const q=j*32+l,r=j*32+(l+1)%32;
         if(j)tri.push(q-32,q,r,r,r-32,q-32)
       }
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(pontosCauda,3));g.setAttribute('color',new T.Float32BufferAttribute(uv,3));g.setIndex(tri);g.computeVertexNormals();
     const o=peca(cauda,g,'#fff');o.material.vertexColors=true;
     for(const k of parLados){
       const fin=oval(cauda,escama,k*.244,-h+.19,-.943,.412,.061,.179);
       fin.rotation.set(.52,k*.67,k*.32)
     }
   }
   if(c.traje===2){
     arco(peito,c.faixa,0,Y-pontos[3].y+.13,-.042,.243,.071).rotation.x=1.57;
     for(const k of parLados)linha(echarpe,c.faixa,[0,.12,.01],[.39*k,-.46,-.36],.103,.01)
   }
   if(itens.some(i=>i.equipado==='reliquia'))oval(peito,'#64faff',0,.12,m.dorso*1.21,.056,.084,.046);
   if(itens.some(i=>i.equipado==='acessorio'))arco(cotovelos[1],ouro,.066,-.378*braco,.182,.15,.027).rotation.x=PI/2;
   if(arma){
     const mao=grupo(juntas.HandR,-.026,-.137*braco,.072);mao.name=arma.nome;
     mao.rotation.x=1.04;mao.rotation.z=.26;
     const lamina=arma.encanto?'#7effff':'#e5f1ff';
     linha(mao,noite,[0,-.29,0],[0,.29,0],.051);
     if(/arco|besta/i.test(arma.nome)){
       curva(mao,ouro,[[0,.18,-.94],[0,0,0],[0,.18,.94]],.036);
       linha(mao,marfim,[0,.18,-.94],[0,.18,.94],.009)
     }else if(/pistola|rifle|canhão|arma de fogo/i.test(arma.nome)){
       linha(mao,noite,[0,.11,0],[0,/pistola/i.test(arma.nome)?.58:1.28,0],.099,.075);
       linha(mao,ouro,[0,.22,0],[0,.29,0],.106)
     }else if(/martelo|machado|porrete|maça/i.test(arma.nome)){
       linha(mao,noite,[0,0,0],[0,1,0],.05);
       peca(mao,new T.BoxGeometry(.29,.32,.635),lamina,0,.97,0)
     }else if(/lança|arpão|tridente|naginata/i.test(arma.nome)){
       linha(mao,ouro,[0,-.54,0],[0,1.74,0],.038);
       linha(mao,lamina,[0,1.74,0],[0,2.19,0],.124,0)
     }else{
       linha(mao,ouro,[0,.212,0],[0,.257,0],.146);
       const fio=linha(mao,lamina,[0,.256,0],[0,/adaga/i.test(arma.nome)?.916:1.841,0],.088,.009);fio.scale.x=.36
     }
   }
   raiz.scale.setScalar(info.escala);raiz.updateMatrixWorld(true);
   function mover(t){
     duplos.forEach((b,i)=>b.rotation.x=cotovelos[i].rotation.x*.38);
     if(chama){chama.scale.y=1+.091*sin(t*9);chama.rotation.z=.07*sin(t*5)}
     if(id==='sereia')cauda.rotation.y=.14*sin(t*2.2)
   }
   function liberar(){
     mesh.skeleton.dispose();
     raiz.traverse(o=>{o.geometry?.dispose()});materiais.forEach(a=>a.dispose());mesh.material.dispose()
   }
   return {mare:true,escalaRacial:info.escala,raiz,bracos,pernas,tronco,cabeca,echarpe,olhos,mechas,joelhos,cotovelos,capas,asas,cauda,
     base:tronco.position.y,altura:m.altura,centro:m.altura*2.13,medidas:m,arma:arma?.nome,malha:mesh,
     mover,liberar,haki:ativo=>estado.armadura.value=+ativo}
 }
 const aco=cor('#6f91af'),azulMetal=cor('#2c405a');
 // Projeção em coordenadas de mundo. Uma passagem por piso, sem texturas externas.
 function superficie(o,tipo,relogio){
   const mat=o.material=o.material.clone();
   mat.customProgramCacheKey=()=>'mare-'+tipo;
   const agua=tipo==='mar',conves=tipo==='deck';
   mat.onBeforeCompile=shader=>{
     shader.vertexShader='varying vec3 tabua;\n'+shader.vertexShader.replace('#include <begin_vertex>',
       '#include <begin_vertex>\ntabua=(modelMatrix*vec4(position,1.)).xyz;');
     if(agua)shader.uniforms.ondaMare=relogio;
     const detalhe=agua?`
       vec2 mar=tabua.xz;
       float crista=sin(mar.y*7.8+1.7*ondaMare+sin(mar.x*.77+ondaMare)*1.17+sin(mar.x*.36+mar.y*.91));
       float espuma=sin(mar.x*1.62-mar.y*2.23-ondaMare*.9)*.37+.45*crista+.18*sin(mar.x*.82+mar.y*4.8+.38*ondaMare);
       diffuseColor.rgb=mix(vec3(.009,.233,.375),vec3(.021,.398,.51),smoothstep(-.36,-.24,espuma));
       diffuseColor.rgb+=vec3(.38,.59,.53)*smoothstep(.72,.84,espuma);
       diffuseColor.rgb*=mix(.44,1.,smoothstep(4.8,7.,max(abs(mar.y),abs(mar.x)*.57)));
     `:`
       vec2 pM=tabua.xz;
       float nM=floor(pM.y* ${conves?'2.173913':'2.'});
       float sM=fract(sin(nM*73.1)*726.65);
       vec2 fino=vec2(pM.x+5.*sM,pM.y*7.1+sM*13.);
       float ondaFibra=sin(fino.x*.91+fino.y)*.81+.39*sin(fino.x*3.51+fino.y*.6);
       float veios=sin(fino.y*8.+ondaFibra+1.7*sin(fino.x*.67+fino.y));
       float veioEscuro=smoothstep(.86,.99,veios)*(.68+.31*sin(1.49*fino.x+fino.y));
       float friso=abs(fract(pM.y*${conves?'2.173913':'2.'})-.5);
       diffuseColor.rgb*=.98+.097*sM-.143*veioEscuro+.045*ondaFibra;
       diffuseColor.rgb+=.053*smoothstep(.42,.48,friso);
       ${conves?`
         float raio=length(pM);
         float grau=atan(pM.y,pM.x+.0001);
         float risco=abs(raio-2.076);
         float rumo=pow(abs(cos(grau*4.)),8.);
         float estrela=(1.-smoothstep(.38+rumo*1.47,.42+rumo*1.47,raio));
         float rosa=max(estrela,1.-smoothstep(.018,.049,risco));
         rosa=max(rosa,(1.-smoothstep(.04,.08,abs(raio-1.944)))*step(.42,cos(grau*56.)));
         vec3 tintaRosa=mix(vec3(.048,.11,.164),vec3(.89,.524,.17),step(0.,sin(grau*8.)));
         diffuseColor.rgb=mix(diffuseColor.rgb,tintaRosa,.57*rosa);
         float beira=max(abs(pM.y)/4.9,abs(pM.x)/8.9);
         diffuseColor.rgb*=1.-.42*smoothstep(.72,1.,beira);
         diffuseColor.rgb*=mix(vec3(.64,.71,.88),vec3(1.),smoothstep(-1.38,-1.22,pM.y+pM.x*.26));
       `:`
         vec2 janela=abs(vec2(abs(pM.x-.22*pM.y)-3.52,pM.y+1.68));
         float luzVidro=(1.-smoothstep(.72,.82,janela.x))*(1.-smoothstep(1.4,1.6,janela.y));
         luzVidro*=smoothstep(.03,.086,janela.x)*smoothstep(.07,.14,janela.y);
         diffuseColor.rgb+=vec3(.30,.163,.047)*luzVidro;
         diffuseColor.rgb*=1.-.47*smoothstep(4.25,6.48,abs(pM.x));
       `}
     `;
     shader.fragmentShader='varying vec3 tabua; uniform float ondaMare;\n'+shader.fragmentShader
       .replace('#include <color_fragment>','#include <color_fragment>\n'+detalhe);
   };
   return o
 }
 // Um mesmo material e uma única geometria para as sombras fixas dos móveis.
 function contatos(cena,locais){
   const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,
     vertexShader:'varying vec2 uvM;void main(){uvM=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
     fragmentShader:'varying vec2 uvM;void main(){gl_FragColor=vec4(.046,.021,.035,.53*(1.-smoothstep(.38,1.,length(uvM))));}'});
   const manchas=new T.InstancedMesh(new T.PlaneGeometry(2,2),mat,locais.length),o=new T.Object3D();
   locais.forEach(([x,z,w,h],i)=>{
     o.position.set(x,.012,z);o.rotation.x=-PI/2;o.scale.set(w,h,1);o.updateMatrix();manchas.setMatrixAt(i,o.matrix)
   });
   cena.add(manchas)
 }

 return {criar,tinta,cenario,superficie,contatos};
})();
