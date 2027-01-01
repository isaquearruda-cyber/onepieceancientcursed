// Os modelos e o cenário compartilham as faixas de luz. A luz do ambiente,
// a névoa, os mapas de textura e as sombras continuam sob controle da cena.
window.Mare=(()=>{
 'use strict';
 const T=window.THREE;
 if(!T)return;
 const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),cor=c=>new T.Color(c);
 const {abs,min,max,sign,sin,cos,PI}=Math,lim=x=>max(0,min(1,x)),mix=(a,b,t)=>a+(b-a)*t;
 // Textura em coordenadas de repouso. O padrão acompanha a deformação
 // da pele e perde contraste quando é menor que um pixel na tela.
 const acabamentoGLSL=`
   float aleatorioM(vec2 p){
     vec3 a=fract(p.xyx*vec3(.1031,.1030,.0973));
     a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);
   }
   float graoM(vec2 p){
     vec2 i=floor(p),t=fract(p);t=t*t*(3.-2.*t);
     return mix(mix(aleatorioM(i),aleatorioM(i+vec2(1.,0.)),t.x),
       mix(aleatorioM(i+vec2(0.,1.)),aleatorioM(i+vec2(1.)),t.x),t.y);
   }
   float lacreM(float d,float largura,float aa){
     return 1.-smoothstep(largura,largura+aa,abs(d));
   }
 `;
 const pintados=new WeakSet();
 const mapas=new Map();
 function oclusao(id,n){
   if(!mapas.has(id)){
     const bytes=atob(window.OclusaoMare?.[id]||'');
     mapas.set(id,Uint8Array.from(bytes,c=>c.charCodeAt(0)))
   }
   const dados=mapas.get(id);
   return dados.length===n?dados:new Uint8Array(n)
 }
 function tinta(mat,ator=false,estado=null){
   if(!mat||pintados.has(mat)||mat.transparent||!(mat.isMeshStandardMaterial||mat.isMeshLambertMaterial||mat.isMeshPhongMaterial))return mat;
   pintados.add(mat);
   const anterior=mat.onBeforeCompile,chave=mat.customProgramCacheKey();
   const bicho=!!mat.userData.fauna;
   mat.customProgramCacheKey=()=>chave+'-mare-'+(estado?'rig':bicho?'fauna':ator?'ator':'local');
   mat.onBeforeCompile=function(shader,render){
     anterior.call(this,shader,render);
     if(estado){
       Object.assign(shader.uniforms,estado);
       shader.vertexShader='attribute vec3 expressao; varying float vao; attribute vec3 preensao; uniform float punhos; attribute vec4 acabamento; varying vec4 molde; uniform float fechar; varying float pulso;\n'+shader.vertexShader
         .replace('#include <begin_vertex>','#include <begin_vertex>\nmolde=acabamento;vao=expressao.z;transformed+=preensao*punhos;transformed.y -= expressao.x*fechar; pulso=expressao.y;');
       shader.fragmentShader='uniform float armadura; varying float vao; varying vec4 molde; varying float pulso;\n'+shader.fragmentShader
         .replace('#include <color_fragment>','#include <color_fragment>\ndiffuseColor.rgb=mix(diffuseColor.rgb,vec3(.013,.012,.039),pulso*armadura);');
     }
     if(bicho){
       shader.vertexShader='attribute vec2 cobertura; varying vec4 molde; varying float vao;\n'+shader.vertexShader
         .replace('#include <begin_vertex>','#include <begin_vertex>\nmolde=vec4(position,cobertura.y);vao=cobertura.x;');
       shader.fragmentShader='varying float vao; varying vec4 molde;\n'+shader.fragmentShader
     }
     if(ator)shader.fragmentShader=acabamentoGLSL+shader.fragmentShader;
     shader.fragmentShader=shader.fragmentShader.replace('#include <opaque_fragment>',`
       vec3 vistaMare=isOrthographic?vec3(0.,0.,1.):normalize(vViewPosition);
       float borda=abs(dot(normal,vistaMare));
       float relevo=dot(normal,normalize(vec3(-.53,.76,.52)));
       vec3 tom=mix(vec3(.56,.56,.78),vec3(.98,.97,.98),smoothstep(-.14,-.045,relevo));
       tom+=vec3(.145,.107,.06)*smoothstep(.51,.57,relevo);
       vec3 tintaMare=diffuseColor.rgb*tom;
       ${ator?`
       vec3 baseM=diffuseColor.rgb;
       vec3 fonteM=normalize(vec3(-.49,.64,.61));
       // O recorte e os metais acompanham o sol ao girar a câmera.
       vec3 contraluzM=vec3(.96,.854,.59);
       #if NUM_DIR_LIGHTS > 0
         vec3 eixoM=directionalLights[0].direction;
         fonteM=normalize(fonteM+.735*eixoM);
         contraluzM*=clamp(directionalLights[0].color*.376,vec3(.14),vec3(1.34));
       #endif
       float keyM=dot(normal,fonteM);
       float meiaM=smoothstep(-.3,.52,keyM);
       float sombraM=mix(smoothstep(-.185,.006,keyM),meiaM,.56);
       vec3 tintaS=vec3(.35,.365,.526);
       vec3 tintaL=vec3(1.055,.99,.96);
       float metalM=0.;
       float vernizM=.06;
       float aoM=0.;
       float sedaM=0.;
       float specM=clamp(dot(normal,normalize(vistaMare+fonteM)),0.,1.);
       vec3 brilhoM=vec3(0.);
       vec3 margemM=vec3(.146,.261,.414);
       ${estado||bicho?`
       aoM=clamp(vao,0.,1.);
       float zonaM=floor(molde.w+.5);
       vec3 pM=molde.xyz;
       vec3 pixelM=max(fwidth(pM),vec3(.000001));
       float detalheM=1.-smoothstep(.003,.016,max(pixelM.x,pixelM.y));
       `:''}
       ${estado?`
       if(zonaM==1.||zonaM==2.){
         tintaS=vec3(.52,.30,.326);tintaL=vec3(1.026,.944,.90);
         margemM=vec3(.32,.234,.188);
         sombraM=.78*smoothstep(-.49,.52,keyM)+.22*smoothstep(-.06,.073,keyM);
         vernizM=.022;
         brilhoM+=vec3(.048,.027,.014)*pow(specM,14.);
         if(zonaM==2.){
           vec2 q=vec2(abs(pM.x),pM.y);
           float frente=smoothstep(.01,.058,pM.z);
           float rubor=1.-smoothstep(.09,1.,length((q-vec2(.046,.048))*vec2(26.,46.)));
           float nariz=1.-smoothstep(.16,1.,length((q-vec2(.003,.041))*vec2(67.,112.)));
           float inferior=1.-smoothstep(.12,1.,length((q-vec2(0.,.009))*vec2(38.,193.)));
           baseM*=mix(vec3(1.),vec3(1.025,.718,.68),frente*(rubor*.78+nariz*.86+inferior*.8));
           float franja=smoothstep(.088,.153,q.y);
           float orbita=1.-smoothstep(.09,1.,length((q-vec2(.034,.082))*vec2(26.,52.)));
           aoM=aoM*.65+.175*franja+.13*orbita;
           baseM*=1.-.35*franja*frente;
           sombraM=mix(sombraM,smoothstep(-.68,.39,keyM),.61);
           float bajo=length((q-vec2(.009,.035))*vec2(100.,296.));
           baseM*=1.-.32*(1.-smoothstep(.01,.89,bajo));
           brilhoM+=vec3(.12,.082,.049)*frente*(1.-smoothstep(.17,1.,length((q-vec2(.001,.05))*vec2(239.,83.))));
         }
       }else if(zonaM==3.){
         // Reflexo alongado, com interrupções individuais em cada madeixa.
         float fio=pM.x*1.07-pM.y*.36+pM.z*.57+.017*sin(pM.y*21.+pM.x*16.);
         float faixa=graoM(vec2(fio*116.,pM.y*9.));
         float linha=graoM(vec2(fio*462.,pM.y*26.));
         float t=pM.y+.011*sin(36.*pM.x)-.027*cos(14.*pM.z);
         float brilho=lacreM(t-.164,.006,.033);
         float ponta=smoothstep(.011,.29,pM.y);
         baseM*=mix(.67,1.24,ponta)*(1.+(.32*(faixa-.5)+.19*(linha-.5))*detalheM);
         brilhoM+=vec3(.08,.099,.151)*brilho*(.19+faixa)*smoothstep(-.09,.77,keyM);
         brilhoM+=vec3(.05,.061,.087)*lacreM(t-.205,.001,.005)*faixa*detalheM;
         vernizM=.16;sedaM=.082;
       }else if(zonaM==4.){
         float x=pM.x,y=pM.y;
         float aa=clamp((pixelM.x+pixelM.y)*.49,.001,.026);
         float diagonal=abs(x)+.71*y;
         vec3 vivo=vec3(.984,.57,.148);
         float ouro=lacreM(diagonal-.395,.009,aa);
         float lapela=smoothstep(.38,.41,diagonal);
         float pesponto=lacreM(diagonal-.365,.0016,aa)*smoothstep(-.43,.27,sin(y*307.));
         if(pM.z<0.){
           vec2 d=pM.xy-vec2(0.,.015);
           float raio=length(d);
           vec2 e=abs(mat2(.924,-.383,.383,.924)*d);
           float estrela=1.-smoothstep(.144,.144+aa,max(e.x,e.y)+3.8*min(e.x,e.y));
           float marcas=lacreM(raio-.151,.008,aa)*step(.62,cos(atan(d.x,d.y+.0001)*24.));
           ouro=max(estrela,max(lacreM(raio-.122,.007,aa),marcas*detalheM));
           lapela=smoothstep(.17,.2,y);
         }else{
           float tira=abs(x-.72*y-.076);
           float couro=1.-smoothstep(.062,.062+aa,tira);
           baseM*=1.-.46*lacreM(tira-.067,.006,aa+.014);
           float veio=graoM(vec2(tira*196.,y*21.));
           baseM=mix(baseM,vec3(.155,.055,.024)*(.72+.73*veio),couro);
           ouro=ouro*(1.-couro)+.88*lacreM(tira-.052,.0035,aa);
           pesponto=pesponto*(1.-couro)+lacreM(tira-.037,.002,aa)*smoothstep(-.6,.12,sin(311.*y));
           float presilha=lacreM(.72*x+y-.272,.012,aa)*couro;
           ouro=max(ouro,presilha);
         }
         metalM=ouro;
         float tear=sin(463.*x+121.*y)*cos(417.*y-129.*x);
         baseM*=mix(.847,1.39,lapela)*(1.+.084*tear*detalheM);
         baseM=mix(baseM,vivo,max(ouro,.54*pesponto*detalheM));
         sedaM=.052;
       }else if(zonaM==5.){
         baseM*=.65+.51*smoothstep(.032,.59,pM.y);
         float vinco=abs(pM.x)-.275-.039*sin(9.*pM.y);
         baseM*=1.-.29*lacreM(vinco,.004,.014);
         baseM*=.91+.18*graoM(vec2(pM.x*81.,pM.y*22.));
         sedaM=.045;
       }else if(zonaM==6.){
         metalM=1.;vernizM=.23;
       }else if(zonaM==10.){
         baseM*=.79+.39*graoM(pM.xy*vec2(71.,92.));vernizM=.135;
       }else if(zonaM==11.)sedaM=.15;
       `:bicho?`
       vec2 uvM=vec2(pM.z+.66*pM.x,pM.y+.17*pM.x);
       float nivelM=1.-smoothstep(.008,.036,max(pixelM.z,pixelM.y));
       if(zonaM==1.||zonaM==2.){
          // A direção dos pelos segue o dorso e se inclina nas pernas.
          float lobo=1.-step(1.5,zonaM);
          float lombo=smoothstep(.34,.91,pM.y);
          float direcao=uvM.y+.217*uvM.x+.088*sin(uvM.x*4.4-pM.y);
          vec2 pelo=mix(uvM.yx,vec2(uvM.x,direcao),lombo);
          float p1=graoM(pelo*vec2(9.,44.));
          float p2=graoM(pelo*vec2(22.,161.));
          float p3=graoM(pelo*vec2(45.,246.));
          float fios=(p1-.5)*.32+(p2-.5)*.51* nivelM+(p3-.5)*.34*detalheM;
          baseM*=1.+fios;
          sedaM=.055+.063*lobo;vernizM=.018;
          tintaS=mix(vec3(.39,.265,.38),vec3(.37,.473,.668),lobo);
          brilhoM+=vec3(.04,.041,.055)*nivelM*smoothstep(.69,.96,p2)*sombraM;
       }else if(zonaM==3.||zonaM==5.){
          vec2 d=uvM*(zonaM==3.?vec2(14.,19.):vec2(37.,51.));
          d.x+=.5*mod(floor(d.y),2.);
          vec2 q=fract(d)-.5;
          float bordaEscama=length(q*vec2(1.4,.67))+q.y*.69;
          float escamas=lacreM(bordaEscama-.56,.024,.083)*nivelM;
          baseM*=1.-.29*escamas+.16*nivelM*q.y;
          vernizM=.23;
          brilhoM+=vec3(.044,.063,.047)*sombraM*escamas;
       }else if(zonaM==4.)sedaM=.092;
       else if(zonaM==6.){vernizM=.37;metalM=.27;}
       else if(zonaM==7.)vernizM=.104;
       else {vernizM=.39;aoM*=.28;}
       `:`
       // Ferragens e peças rígidas compartilham o mesmo programa.
       metalM=smoothstep(.23,.7,baseM.r)*smoothstep(.086,.24,baseM.g)*(1.-smoothstep(.27,.55,baseM.b));
       vernizM=.127;
       `}
       vec3 ambienteM=clamp(outgoingLight/max(diffuseColor.rgb,vec3(.017)),vec3(.175),vec3(1.43));
       vec3 volumeM=mix(tintaS,tintaL,sombraM)*(.86+.243*max(keyM,0.));
       float recorteM=pow(clamp(1.-borda,0.,1.),2.86)*smoothstep(-.27,.63,normal.y+.39*normal.x);
       float voltaM=pow(clamp(1.-borda,0.,1.),1.85);
       vec3 realceM=brilhoM+vernizM*(.37*pow(specM,14.)+.44*pow(specM,61.))*vec3(1.,.889,.756);
       realceM+=metalM*(.26*pow(specM,8.)+.88*pow(specM,53.)+.09*smoothstep(.68,.76,specM))*vec3(1.,.842,.55);
       realceM+=sedaM*voltaM*vec3(.714,.83,1.);
       outgoingLight=baseM*volumeM*mix(vec3(1.),ambienteM,.415)+realceM;
       outgoingLight+=margemM*recorteM;
       #if NUM_DIR_LIGHTS > 0
          float recorteSol=smoothstep(.37,.94,1.-borda)*smoothstep(.15,.84,dot(eixoM,normal));
          outgoingLight+=contraluzM*recorteSol*(.135+.17*metalM+.32*sedaM);
       #endif
       outgoingLight*=mix(vec3(1.),vec3(.259,.232,.287),smoothstep(.046,.971,aoM));
       outgoingLight*=.51+.49*smoothstep(.016,.196,borda);
       ${estado?`
       if(zonaM==7.)outgoingLight=diffuseColor.rgb;
       if(zonaM==8.){
         float y=clamp((pM.y-.064)*54.,0.,1.);
         outgoingLight=diffuseColor.rgb*mix(2.14,.31,y)+vec3(.016,.033,.041)*(1.-y);
       }
       if(zonaM==9.)outgoingLight=diffuseColor.rgb*mix(.96,.51,smoothstep(.069,.085,pM.y));
       `:''}`:`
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
   let offset=0,inicio=0;
   const sombra=oclusao(id,partes.reduce((n,p)=>n+p.n,0));
   const dados={id,ossos,partes:partes.map((p,i)=>{
     const entrada=window.MareDistancia?.[id]?.[i];
     let longe=null;
     if(entrada&&entrada[0]===p.n&&entrada[1]===p.q)
       longe=new Uint16Array(Uint8Array.from(atob(entrada[2]),s=>s.charCodeAt(0)).buffer);
     const bloco={...p,longe,oclusao:sombra.subarray(inicio,inicio+=p.n),bytes:new Uint8Array(bytes.buffer,offset,p.n*18),sinal:new Int8Array(bytes.buffer,offset,p.n*18),
       pos:new Int16Array(bytes.buffer,offset,p.n*9),indices:new Uint16Array(bytes.buffer,offset+p.n*18,p.q)};
     offset+=p.n*18+p.q*2;
     return bloco;
   })};
   fontes.set(id,dados);return dados
 }
 // O mesmo morador conserva seu figurino na rua, em casa ou como aliado.
 function figurino(oficio,i=0,ilha=''){
   const base={barba:0,acessorio:0};
   if(oficio==='guia')return {...base,roupa:'#9f2338',faixa:'#50bfc1',cabelo:'#743327',pele:'#cb8254',
     olhos:'#6e4228',porte:4,penteado:3,chapeu:1,traje:2,rosto:1,olhar:1,cintura:1};
   if(oficio==='correio')return {...base,roupa:'#0a6365',faixa:'#ffad2f',cabelo:'#fcb94a',pele:'#945132',
     olhos:'#252037',porte:0,penteado:1,chapeu:3,traje:1,olhar:2,acessorio:4,nariz:1,altura:1};
   if(oficio==='medica')return {...base,roupa:'#faf8ea',faixa:'#d7363e',cabelo:'#32253a',pele:'#cb8254',
     olhos:'#2867a2',porte:4,penteado:2,chapeu:3,traje:3,olhar:1,acessorio:2,rosto:1};
   let s=i+31;
   for(const letra of ilha+oficio)s=(s*31+letra.charCodeAt(0))%65521;
   const cor=paleta=>paleta[s%paleta.length];
   const oficina=/ferre|fundidor|calafate|soldad|maquinist|carpint|pedreir|oficina|aprendiz|moleir/i.test(oficio);
   const oficial=/sentinela|guarda|oficial|vigia|instrutor|recruta/i.test(oficio);
   const saude=/socorrista|parteira|enferm|cirurg|médic/i.test(oficio);
   const mar=/pesc|marisq|mensageir|mergulh|arpoeir|veleir/i.test(oficio);
   const pesquisa=/arqu|cronista|botânic|cientista|pesquis|cartógraf/i.test(oficio);
   const longa=/eira$|ora$|óloga$|ã$|triz$|ária$|grafa$|arqueira|botânica|perita/i.test(oficio);
   return {roupa:saude?'#faf8ea':oficial?'#203c6a':oficina?'#282833':cor(['#9f2338','#392758','#203c6a','#0a6365','#dcbd85']),
       cabelo:cor(['#32253a','#743327','#fcb94a','#5d66b3','#c83e33','#f4e9d0']),
       faixa:saude?'#d7363e':oficina?'#ffad2f':cor(['#d7363e','#50bfc1','#ffad2f','#462050','#e9edf7','#56803f']),
       pele:cor(['#cb8254','#945132','#ffdbbc','#f8c093','#673526']),olhos:cor(['#129d98','#6e4228','#2867a2','#252037']),
       porte:longa?4:oficina?2:[0,1,2,3,5][(s>>3)%5],altura:[0,0,1,2][(s>>1)%4],rosto:longa?1:s%3,
       penteado:longa?2+s%2:(s>>5)%5,chapeu:oficial?2:saude?3:mar?1:oficina?1:pesquisa?0:s%4,
       traje:oficial?3:oficina?0:mar||longa?2:s%4,barba:longa||saude?0:oficina?3:(s>>4)%5,
       acessorio:pesquisa||saude?2:oficina?3:mar?0:[0,4,4,3][(s>>7)%4],
       boca:oficial?2:s%2,olhar:longa?1:(s>>2)%3,nariz:(s>>6)%3}
 }
 // Unir roupas e adornos em repouso, antes de anexar o equipamento.
 // As peças continuam presas aos próprios ossos. Tecidos animados
 // separadamente, como as pontas da faixa, conservam os seus pivôs.
 function vestir(raiz,corpo,livres,materiais){
   const esqueleto=corpo.skeleton,ossos=esqueleto.bones;
   const partes=[];
   let total=0;
   raiz.updateMatrixWorld(true);
   function listar(o,junta){
     if(o===corpo||livres.has(o))return;
     if(o.isBone)junta=ossos.indexOf(o);
     if(o.isMesh&&junta>=0){
        partes.push([o,junta]);total+=o.geometry.attributes.position.count
     }
     for(const filho of o.children)listar(filho,junta)
   }
   listar(raiz,-1);
   if(!total)return;
   const xyz=new Float32Array(total*3),rgb=new Float32Array(total*3),normal=new Float32Array(total*3);
   const pesos=new Float32Array(total*4),indices=new Uint8Array(total*4),faces=[];
   const ponto=v(),matriz=new T.Matrix3(),costuras=[];
   let base=0;
   for(const [parte,j] of partes){
     const {geometry:g,matrixWorld:mat}=parte;
     const {position,normal:n,color}=g.attributes;
     const pigmento=parte.material.color;
     matriz.getNormalMatrix(mat);
     const manga=parte.userData.manga;
     if(manga||parte.name==='Lenço de viagem'||parte.name==='Faixa da cintura')
       costuras.push({base,n:position.count,manga:!!manga,passos:manga?32:parte.name==='Lenço de viagem'?56:48});
     const clavicula=manga?ossos.indexOf(ossos[j].parent):j;
     for(let i=0;i<position.count;i++){
       const k=(base+i)*3,h=(base+i)*4;
       ponto.fromBufferAttribute(position,i).applyMatrix4(mat).toArray(xyz,k);
       ponto.fromBufferAttribute(n,i).applyNormalMatrix(matriz).toArray(normal,k);
       if(color)ponto.fromBufferAttribute(color,i).toArray(rgb,k);
       else pigmento.toArray(rgb,k);
       // A bainha acompanha o braço. No alto a manga cede gradualmente
       // à clavícula para cobrir a articulação durante os golpes.
       const altura=lim((position.getY(i)+.12)/.34);
       const mistura=manga ? .825*altura*altura*(3-2*altura):0;
       indices[h]=j;indices[h+1]=clavicula;
       pesos[h]=1-mistura;pesos[h+1]=mistura
     }
     for(let i=0;i<(g.index?.count??position.count);i++)faces.push(base+(g.index?g.index.getX(i):i));
     base+=position.count;
     parte.removeFromParent();g.dispose()
   }
   const geo=new T.BufferGeometry();
   for(const [nome,dados,n] of [['position',xyz,3],['normal',normal,3],['color',rgb,3],['skinIndex',indices,4],['skinWeight',pesos,4]])
      geo.setAttribute(nome,new T.BufferAttribute(dados,n));
   geo.userData.costuras=costuras;
   geo.setIndex(faces);
   const material=tinta(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),true);
   materiais.set('adornos',material);
   const roupa=new T.SkinnedMesh(geo,material);
   roupa.name='Maré · figurino';
   roupa.bind(esqueleto,corpo.bindMatrix);
   roupa.boundingSphere=corpo.boundingSphere.clone();
   roupa.castShadow=roupa.receiveShadow=true;
   raiz.add(roupa);return roupa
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
   itens=Equipagem.normalizar(itens);
   const roupa=itens.find(i=>i.equipado==='roupa'),arma=itens.find(i=>i.equipado==='arma');
   const pano=cor(roupa?Equipagem.tecido(roupa)[0]:c.roupa),tintaCabelo=cor(c.cabelo);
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
   const expr=new Float32Array(total*3),acabamento=new Float32Array(total*4),preensao=new Float32Array(total*3),indices=[],distantes=[];
   let base=0;
   for(const p of partes){
     const {bytes,sinal,mat,parte}=p,face=parte>=3&&parte<=5;
     const tinta=paleta[mat]||cor(p.cor),offset=parte===5?craneo-corte.ossos[13][3]:0;
     const ocultos=new Uint8Array(p.n);
     const superficie=parte===5?3:parte===4?mat==='Íris'?8:mat==='Esclera'?9:7:mat==='Pele'?parte===3?2:1:
       (mat==='Tecido'||parte===2&&mat==='Calça')&&!roupa?4:mat==='Calça'&&parte===1?5:
       ['Aço','Ouro'].includes(mat)?6:mat==='Couro'||mat==='Forro'?10:mat==='Cetim'?11:0;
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
           if(parte===4&&mat==='Boca'){x*=1.24;z+=.001}
           if(parte===4&&h>.056&&h<.091&&u>.012){
             const centro=modelo.id==='rio'?.071:modelo.id==='atlas'?.0775:.073;
             const fator=c.olhar===1?1.236:1.096;
             y+=(h-centro)*(fator-1);
             expr[i*3]=(h-centro)*S*fator
           }
           if(modelo.id==='rio'&&parte===4&&mat==='Cabelo')y-=.005;
           if(c.rosto===1&&parte===3){
             x*=1-.084*lim((.071-h)*19);
             y-=.004*lim((.061-h)*16);
           }
         }
       }
       if(parte===5){
         // Assentar os fios sob a copa sem encolher a franja junto aos olhos.
         const h=y-craneo;
         if(c.penteado===3){
           const atras=lim((-z-.017)*13);
           x*=1-.105*atras;
           y-=.137*atras*lim((.247-h)*5);
           z+=.042*atras*lim((h-.027)*9)
         }
         if(c.chapeu){
           const t=lim((h-.066)/.044);
           const r=Math.hypot(x/.109,(z+.033)/.119);
           const dentro=mix(1,1/max(1,r),t);
           x*=dentro;z=(z+.033)*dentro-.033;
           y=craneo+min(y-craneo,.154)+max(0,y-craneo-.154)*.184
         }
       }
       const [X,A,Z]=forma(x,y,z,lim(a),face);
       pos[r]=X;pos[r+1]=A;pos[r+2]=Z;
       // As malhas do Blender não têm ossos de dedos. Curvar as falanges
       // em torno das juntas da palma antes da transformação do punho.
       if(parte===7){
         const sinal=sign(X),junta=pontos[sinal>0?7:11];
         const distancia=(junta.y-A)/braco;
         const f=lim((distancia-.14)/.218);
         const juntaX=(X-junta.x)*sinal;
         const dobra=PI*f*.946;
         const u=lim((distancia-.062)/.113);
         const fechado=mix(juntaX,(juntaX+.036)*.67-.015-.126*sin(dobra*.756),u);
         preensao[r]=sinal*(fechado-juntaX);
         preensao[r+1]=braco*max(0,distancia-.14-.079*sin(dobra));
         preensao[r+2]=u*(.058-(Z-junta.z))*.096;
       }
       acabamento[4*i]=face?x:x*2.1;
       acabamento[4*i+1]=face?y-craneo:superficie===4?(y-ombro)*2.1+.19:y/hip;
       acabamento[4*i+2]=z;acabamento[4*i+3]=superficie;
       for(let n=0;n<3;n++)norm[r+n]=sinal[k+6+n]/127;
       const metal=id==='metal'&&x<0&&a>.45;
       const pigmento=metal?(mat==='Pele'?aco:mat==='Couro'?azulMetal:tinta):tinta;
       pigmento.toArray(cores,r);expr[i*3+1]=lim(a)*lim((ombro-y)*6);
       expr[i*3+2]=p.oclusao[j]/255;
     }
     for(let j=0;j<p.q;j+=3){
       const a=p.indices[j],b=p.indices[j+1],d=p.indices[j+2];
       if(!ocultos[a]&&!ocultos[b]&&!ocultos[d])indices.push(base+a,base+b,base+d)
     }
     if(window.MareDistancia){
       const lista=p.longe||p.indices;
       for(let j=0;j<lista.length;j+=3){
         const a=lista[j],b=lista[j+1],d=lista[j+2];
         if(!ocultos[a]&&!ocultos[b]&&!ocultos[d])distantes.push(base+a,base+b,base+d)
       }
     }
     base+=p.n
   }
   const geo=new T.BufferGeometry();
   for(const [nome,arr,n] of [['position',pos,3],['normal',norm,3],['color',cores,3],['skinIndex',idx,4],['skinWeight',pesos,4],['expressao',expr,3],['acabamento',acabamento,4],['preensao',preensao,3]])
     geo.setAttribute(nome,new T.BufferAttribute(arr,n));
   const perto=indices.length,longe=distantes.length;
   if(longe)for(const j of distantes)indices.push(j);
   geo.setIndex(indices);geo.normalizeNormals();
   geo.setDrawRange(0,perto);
   function distanciaCamera(d){
     if(!longe)return;
     // Histerese mantém a silhueta estável na fronteira.
     if(!geo.drawRange.start&&d>14.5*m.altura)geo.setDrawRange(perto,longe);
     else if(geo.drawRange.start&&d<12*m.altura)geo.setDrawRange(0,perto)
   }
   const estado={fechar:{value:0},armadura:{value:0},punhos:{value:arma?1:0}};
   const mesh=new T.SkinnedMesh(geo,tinta(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),true,estado));
   mesh.name='Maré · malha';raiz.add(mesh);raiz.updateMatrixWorld(true);
   mesh.bind(new T.Skeleton(bones));mesh.normalizeSkinWeights();mesh.castShadow=mesh.receiveShadow=true;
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
   // Perfis modelados diretamente nos pivôs. As peças acompanham a
   // largura dos ossos, inclusive em portes e linhagens diferentes.
   let panoColorido;
   function molde(p,nome,linhas,modelar,passos=32){
     const pontos=[],cores=[],faces=[];
     for(let i=0;i<linhas.length;i++){
       const [y,w,d,tecido,luz=1]=linhas[i],pigmento=cor(tecido).multiplyScalar(luz);
       for(let j=0;j<passos;j++){
         const a=2*PI*j/passos,u=sin(a),v=cos(a);
         const [x,h,z,s=1]=modelar(w*u,y,d*v,a,i);
         pontos.push(x,h,z);
         cores.push(pigmento.r*s,pigmento.g*s,pigmento.b*s);
         if(!i)continue;
         const k=i*passos+j,r=i*passos+(j+1)%passos;
         faces.push(k-passos,r-passos,k,k,r-passos,r)
       }
     }
     const g=new T.BufferGeometry();
     g.setAttribute('position',new T.Float32BufferAttribute(pontos,3));
     g.setAttribute('color',new T.Float32BufferAttribute(cores,3));g.setIndex(faces);g.computeVertexNormals();
     if(!panoColorido){
        panoColorido=tinta(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),true);
        materiais.set('vestuario',panoColorido)
     }
     const o=new T.Mesh(g,panoColorido);o.name=nome;o.castShadow=o.receiveShadow=true;p.add(o);return o
   }
   function lenco(viagem){
     const vermelho=c.faixa;
     const o=molde(peito,'Lenço de viagem',[
       [-.119,.288,.332,vermelho,.39],[-.124,.344,.394,vermelho,.58],
       [-.111,.349,.402,ouro],[-.102,.352,.403,ouro],[-.098,.355,.405,vermelho,.75],
       [-.067,.358,.414,vermelho,1.2],[-.032,.34,.402,vermelho,.76],
       [-.022,.334,.387,vermelho,.46],[-.013,.339,.396,vermelho,.79],
       [.029,.332,.394,vermelho,1.19],[.062,.294,.359,vermelho,.86],
       [.071,.279,.338,vermelho,.49],[.096,.273,.334,vermelho,1.03],
       [.113,.245,.298,vermelho,1.1],[.094,.204,.258,vermelho,.67],
       [.061,.144,.213,vermelho,.37],[-.109,.149,.217,vermelho,.4]
     ],(x,y,z,a,i)=>{
       const frente=max(0,cos(a)),queda=frente**3*(.098+.018*sin(a*3+.28*i));
       const dobra=.021*sin(a*3+.208*i)+.011*sin(7*a-.132*i);
       return [x*(.47+.53*ax), y-queda+dobra+.096*x, z*az+.012*sin(a*5-.31*i),
          .954+.066*sin(6*a-.71*i)]
     },56);
     o.position.set(0,pontos[12].y-pontos[3].y+.009,-.033);
     if(viagem)o.scale.set(1.038,.89,1.056)
   }
   function manga(i,k){
     const formal=c.traje===3,corsario=c.traje===1,guia=c.traje===2;
     const tom=formal?marfim:c.roupa,escuro=formal?'#644332':noite;
     const borda=guia?c.faixa:ouro;
     const manga=molde(bracos[i],formal?'Dragona de gala':'Manga com debrum',[
       [-.226,.135,.143,escuro,.34],[-.228,.188,.209,escuro,.69],
       [-.216,.199,.225,borda,.86],[-.197,.202,.231,borda,1.07],
       [-.188,.206,.234,escuro],[-.167,.209,.232,escuro],
       [-.158,.21,.233,borda],[-.15,.213,.235,borda],
       [-.139,.215,.24,tom,.65],[-.089,.224,.244,tom,.94],
       [.016,.221,.231,tom],[.073,.206,.209,tom,1.04],
       [.114,.159,.16,tom,1.03],[.148,.096,.105,tom],[.164,.003,.003,tom,.69]
     ],(x,y,z,a)=>{
       const r=(.49+.51*largura)*(modelo.id==='rio'?.91:.975);
       const topo=lim((y+.12)/.284);
       const subida=topo*(.094+.022*lim(largura-1));
       const dobra=1+.028*cos(9*a+y*8);
       const externa=max(0,k*sin(a));
       const dobraLateral=1-.107*externa*(1-topo);
       return [x*r*dobra*dobraLateral-k*y*.24-k*.014*topo,y*r-.144*x*k+subida,z*r*dobra+.025+.049*cos(y*7),.901+.115*sin(a*7+y*9)]
     });
     manga.userData.manga=true;
     if(formal||corsario){
       const dragona=molde(bracos[i],'Ombreira de oficial',[
         [.016,.161,.197,escuro],[.008,.249,.248,escuro,.56],[.031,.26,.264,ouro,.82],
         [.053,.257,.267,ouro,1.2],[.057,.253,.259,tom],[.133,.212,.224,tom],
         [.159,.148,.171,tom,1.21],[.168,.099,.114,ouro],[.174,.077,.083,escuro],[.183,.005,.005,ouro]
       ],(x,y,z,a)=>[x-k*.021,y-.186*k*x,z+.051]);
       dragona.position.y=.122;
       dragona.scale.copy(manga.scale).multiplyScalar(.58+.42*largura)
     }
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
     const g=grupo(face,j*.032,.134,-.124+.0054*j*j);
     const realce=cor(fio).multiplyScalar(1.5).addScalar(.016);
     molde(g,'Mecha longa',[
       [-.436+.012*abs(j),.0006,.0005,fio,.46],[-.374+.011*abs(j),.021,.034,fio,.61],
       [-.271,.029,.048,fio,.84],[-.159,.031,.047,realce],[-.063,.037,.052,fio,.92],
       [.036,.026,.046,fio],[.068,.002,.003,realce]
     ],(x,y,z,a)=>[x-j*.043*y+.021*sin(j*1.81+9*y),y,z+.61*y-.044,
        .85+.126*cos(4*a+.66*y)+.12*sin(a*8)],14);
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
     if(chap===1){
       // Tecido amarrado na nuca com dobras e bainha de cor contrastante.
       molde(face,'Bandana',[
         [.117,.104,.104,tecido,.43],[.123,.132,.154,tecido,.8],[.129,.133,.155,ouro],
         [.132,.134,.155,ouro],[.136,.134,.156,tecido],[.151,.135,.156,tecido,1.31],
         [.161,.132,.152,tecido,.69],[.17,.134,.15,tecido],[.194,.121,.138,tecido,1.05],
         [.224,.094,.101,tecido],[.239,.05,.062,tecido,.92],[.242,.001,.001,tecido,.85]
       ],(x,y,z,a,i)=>[x,y+.052*x+.004*sin(4*a+i*.44),z-.05,.94+.076*cos(6*a+i*.12)],42);
       const broche=grupo(face,.058,.162,.086);
       broche.rotation.y=.46;
       oval(broche,noite,0,0,0,.026,.026,.009);
       arco(broche,ouro,0,0,.009,.023,.003);
       for(const k of parLados)linha(broche,k<0?ouro:marfim,[0,0,.012],[k*.007,k*.019,.011],.006,.0006);
       for(const k of parLados){
         const l=grupo(face,.107,.168,-.138);
         molde(l,'Laço',[[0,.029,.025,tecido],[-.062,.035,.016,tecido,1.24],[-.122,.031,.008,tecido,.82],[-.18,.003,.003,ouro]],
           (x,y,z)=>[x-y*(.32+k*.247),y,z+y*.57],10)
       }
     }else if(chap===2){
       molde(face,'Tricórnio',[
          [.154,.103,.118,noite],[.158,.157,.17,noite],
          [.167,.232,.208,noite],[.183,.248,.223,ouro],[.196,.246,.222,ouro],
          [.2,.232,.208,noite],[.183,.158,.163,noite],[.196,.154,.158,c.faixa],
          [.238,.142,.153,c.faixa],[.241,.142,.15,ouro],[.246,.141,.15,ouro],
          [.253,.137,.144,noite],[.286,.105,.111,noite],[.301,.001,.001,noite]
       ],(x,y,z,a,i)=>{
          const aba=lim((i-1)*.67)*lim((6-i)*.58),d=cos(3*a);
          return [x*(1-.16*d*aba),y+aba*(.052+.027*d),z*(1-.18*d*aba)-.05]
       },54);
       oval(face,ouro,0,.24,.147,.023,.023,.008);
       oval(face,c.faixa,0,.24,.153,.013,.014,.006)
     }else{
       molde(face,'Boina',[[.129,.111,.14,noite],[.135,.139,.152,noite],[.155,.141,.154,noite],
         [.16,.142,.154,ouro],[.167,.159,.173,tecido],[.193,.179,.171,tecido],
         [.231,.148,.14,tecido,1.18],[.256,.089,.086,tecido],[.264,.002,.002,tecido]],
         (x,y,z,a,i)=>[x+.041*lim((i-3)*.28),y-.046*x,z-.043,.951+.06*sin(8*a)]);
       oval(face,ouro,.059,.188,.114,.017,.018,.006)
     }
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
     if(!roupa)manga(i,k);
     const aba=grupo(peito,k*m.cintura*.76,alturaCinto-pontos[3].y,-m.dorso*.42);capas.push(aba);
     if(!roupa&&(c.traje===1||c.traje===3)){
       const longa=c.traje===3;
       const tecido=longa?'#fff2d8':c.roupa;
       const casaca=oval(aba,tecido,0,-.29,-m.dorso*.77,m.quadril*.94,longa?.86:.51,.084);
       casaca.rotation.x=.23;
       linha(aba,ouro,[k*m.quadril*.65,.024,-m.dorso],[k*m.quadril*.65,longa?-.88:-.578,-m.dorso-.19],.014);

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
     if(!roupa)lenco(true);
     for(const k of parLados)linha(echarpe,c.faixa,[0,.12,.01],[.39*k,-.46,-.36],.103,.01)
   }
   // Lenço do capitão. As duas pontas acompanham a velocidade com atraso
   // crescente da fivela até a barra, sem deformar o torso.
   const fitas=[];
   if(c.traje===0&&!roupa){
     const faixa=grupo(juntas.Spine,0,alturaCinto-juntas.Spine.position.y-pontos[1].y,0);
     const w=.406*cintura,d=.337*az;
     molde(faixa,'Faixa da cintura',[
       [-.072,.84,.83,noite],[-.064,1.06,1.117,c.faixa,.53],
       [-.053,1.067,1.125,ouro],[-.041,1.07,1.127,ouro],[-.029,1.074,1.12,c.faixa],
       [.004,1.086,1.135,c.faixa,1.23],[.032,1.043,1.117,c.faixa,.56],
       [.05,1.084,1.153,c.faixa,1.02],[.099,1.057,1.127,c.faixa,.72],
       [.115,1.017,1.085,c.faixa,1.1],[.102,.8,.81,noite]
     ],(x,y,z,a,i)=>[w*x,y+.029*sin(a*2+.44*i)+.01*sin(a*5),d*z-.029],48);
     const fivela=grupo(faixa,.097,.02,d+.039);
     oval(fivela,noite,0,0,0,.087,.076,.024);
     arco(fivela,ouro,0,0,.012,.079,.012);
     const joia=oval(fivela,'#42c8c2',0,0,.03,.034,.05,.014);joia.rotation.z=-.43;
     lenco(false);
     for(let j=0;j<2;j++){
       const tira=new T.PlaneGeometry(1,1,3,12);
       const mat=tinta(new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}),true);
       const cores=[],base=cor(c.faixa).multiplyScalar(j?.62:.95);
       for(let h=0;h<=12;h++)for(let l=0;l<=3;l++)(l===0||l===3||h===10?cor(ouro):base).toArray(cores,cores.length);
       tira.setAttribute('color',new T.Float32BufferAttribute(cores,3));
       tira.boundingSphere=new T.Sphere(v(0,-.38,-.48),1.4);
       const fita=new T.Mesh(tira,mat);faixa.add(fita);materiais.set(fita,mat);
       fita.userData.fita=true;
       fita.position.set(-.68*w,.019,-.83*d);
       fitas.push(fita)
     }
   }
   const vestes=vestir(raiz,mesh,new Set([cauda,echarpe,chama,...fitas,...asas,...capas,...mechas.map(([o])=>o)]),materiais);
   const kit=Equipagem.equipar(itens,{juntas,m,braco,Y,pontos,id});
   raiz.scale.setScalar(info.escala);raiz.updateMatrixWorld(true);
   function mover(t,giro=0){
     for(let j=0;j<fitas.length;j++){
       const g=fitas[j].geometry,pts=g.attributes.position;
       const vento=lim((echarpe.rotation.x*-.95-.24)*1.19);
       for(let h=0;h<=12;h++){
         const f=h/12,onda=sin(t*5.5-f*5+j)*.095*f+giro*f*f*.331;
         for(let l=0;l<=3;l++){
           const a=(l/3-.5)*(.146-.054*f),s=f*(j?.65:.94)+(h===12?.42*a:0);
           pts.setXYZ(h*4+l,a+s*(j?.156:-.234)+onda,-s*(.92-.46*vento)+.032*sin(s*9),
             -s*(.38+vento*.66)-.107*sin(f*PI)-.64*a+.47*onda)
         }
       }
       pts.needsUpdate=true;g.computeVertexNormals()
     }
     duplos.forEach((b,i)=>b.rotation.x=cotovelos[i].rotation.x*.38);
     if(chama){chama.scale.y=1+.091*sin(t*9);chama.rotation.z=.07*sin(t*5)}
     if(id==='sereia')cauda.rotation.y=.14*sin(t*2.2)
   }
   mover(0);
   function liberar(){
     mesh.skeleton.dispose();kit.visuais.forEach(o=>o.material.dispose());
     raiz.traverse(o=>{o.geometry?.dispose()});materiais.forEach(a=>a.dispose());mesh.material.dispose()
   }
   return {mare:true,kit,juntas,escalaRacial:info.escala,raiz,bracos,pernas,tronco,cabeca,echarpe,olhos,mechas,joelhos,cotovelos,capas,asas,cauda,
     base:tronco.position.y,altura:m.altura,centro:m.altura*2.13,medidas:m,arma:arma?.nome,malha:mesh,vestes,
     mover,liberar,distanciaCamera,fecharMaos:peso=>estado.punhos.value=arma?1:lim(peso),haki:ativo=>estado.armadura.value=+ativo}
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

 return {criar,tinta,cenario,superficie,contatos,oclusao,figurino};
})();
