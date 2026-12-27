// Ilha jogável. A posição é local a cada porto e cada capitão.
(()=>{
 const $=q=>document.querySelector(q), T=window.THREE, B=Bordo, ref=Rumos.atual(), local=Portos[ref], E=Era.escapar;
 if(!Era.nome){location.replace('index.html');return}
 if(B.ler())return;
 const canvas=$('#jogo'),livro=$('#livro'),mundo=$('#paisagem'),menu=$('#livro section');
 let qualidade=Number(localStorage.onda_grafico||(localStorage.onda_leve==='1'?'0':matchMedia('(pointer:coarse)').matches?'1':'2'));
 if(!Number.isInteger(qualidade)||qualidade<0||qualidade>3)qualidade=1;
 let render;
 try{render=new T.WebGLRenderer({canvas,antialias:qualidade>=3,powerPreference:'high-performance',alpha:false})}
 catch{ $('#falha').hidden=false;return }
 const gl=render.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
 const software=debug&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
 if(software)qualidade=0;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>{if(gl.isContextLost())$('#falha').hidden=false},2400)});
 canvas.addEventListener('webglcontextrestored',()=>{$('#falha').hidden=true;primeiro=true;tamanho()});
 const cena=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.055,470);
 const {sin,cos,hypot,min,max,atan2,PI}=Math,limite=(v,a,b)=>max(a,min(v,b));
 const vec=(...a)=>new T.Vector3(...a);
 const distancia=(p,q)=>hypot(p.x-q.x,p.z-q.z);
 const caminho=new URLSearchParams(location.search);
 function tamanho(){
   camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.82?62:54;camera.updateProjectionMatrix();
   render.setPixelRatio(min(software?.59:2,[.85,1,1.32,1.7][qualidade]||1,devicePixelRatio,Math.sqrt(2200000/(innerWidth*innerHeight))));
   render.setSize(innerWidth,innerHeight,false)
 }
 addEventListener('resize',tamanho);tamanho();
 const ilha=CostaArte.criar(cena,camera,render,ref,qualidade);
 const pos=(x,z)=>vec(x,ilha.altura(x,z),z);
 const estado=B.estado(),viagem=caminho.has('chegada'),volta=estado.costa?.ref===ref&&estado.costa;
 if(viagem)history.replaceState(null,'',location.pathname);
 const partida=viagem?pos(43,22):volta?pos(volta.x,volta.z):pos(.32,26.3);
 const criados=[],marcas=[],monstros=[],destinos=[],saques=[],efeitos=[],teclas=new Set(),pilotos=new Map();
 let eixo=viagem?PI/2:volta?.eixo??.085,elevacao=.205,zoom=1,energia=100,tempo=0,ultimo=0,acumulado=0;
 let foco=null,perto=null,travado=null,corrida=false,primeiro=true;
 const direcao={x:0,y:0},arraste={id:-1},dano=$('#dano'),tela=$('#placas');
 const icones={
   tarefas:'M4 3h14v16H4z M7 3v16 M10 8h5 M10 12h4 M18 6h2v16H6v-3',
   bolsa:'M5 9Q5 5 9 5h6q4 0 4 4v11H5Z M9 5V3h6v2 M5 12h14 M10 11v3h4v-3 M2 13v5h3 M22 13v5h-3',
   pessoas:'M15 21v-3a6 6 0 0 0-12 0v3 M13 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0 M16 4a4 4 0 0 1 0 7 M17 13q5 1 5 8',
   opcoes:'M3 5h18 M3 12h18 M3 19h18',
   golpe:'M6 15L17 3l4-1-1 5L9 18 M3 13l8 8 M7 17l-4 4 M2 20l2 2',
   esquivar:'M2 6h8 M1 11h6 M3 16h4 M10 20l5-9-7 2 4-9 9-2-5 7 6-1Z',
   poder:'M12 1Q13 7 6 10q-8 8 6 13Q25 20 19 7l-2 5Q17 6 12 1Z M12 22q-6-2 0-9 6 8 0 9',
   salto:'M12 21V3 M4 11l8-8 8 8 M4 17l8-8 8 8',
   aparar:'M12 2l9 3q0 13-9 17Q3 18 3 5Z M12 6v12 M7 10h10'
 };
 const icon=k=>'<svg class="simbolo" aria-hidden="true" viewBox="0 0 24 24"><path d="'+icones[k]+'"/></svg>';
 for(const el of document.querySelectorAll('[data-menu]'))el.innerHTML=icon(el.dataset.menu);
 const movimentos={golpe:['Atacar','J'],poder:['Poder','L'],esquivar:['Esquivar','K'],aparar:['Aparar','Q'],salto:['Pular','␣']};
 $('#acoes').innerHTML=Object.entries(movimentos).map(([k,[t,a]])=>`<button title="${t}" aria-label="${t}" data-a="${k}">${icon(k)}<kbd>${a}</kbd></button>`).join('');
 $('#ilha').textContent=local.nome;$('#chegando small').textContent=local.mar;$('#chegando h1').textContent=local.nome;
 $('#dados strong').textContent=Era.nome;
 const dizer=(v,ms=3000)=>{const el=$('#mensagem');el.textContent=v;clearTimeout(dizer.t);dizer.t=setTimeout(()=>el.textContent='',ms)};
 function barras(){
    const {hp,max:total}=emDuelo()?{hp:duelo.hp[meuLado()],max:160}:B.vital();$('#dados span').textContent=hp+' / '+total;
    $('#dados i').style.width=(hp*100/total)+'%';$('#dados i').style.background=hp<total*.25?'#ff745e':'';
    $('.folego i').style.width=energia+'%'
 }
 function som(){
    const el=$('#musica-fundo');el.volume=limite(Number(localStorage.onePieceRpgVolumeMusica??37)/100,0,1);
    if(el.paused&&el.volume>0&&localStorage.costaSom!=='0')el.play().catch(()=>{})
 }
 addEventListener('pointerdown',som,{once:true});addEventListener('keydown',som,{once:true});
 function limpar(){teclas.clear();direcao.x=direcao.y=0;arraste.id=-1;$('#controle i').style.transform='';corrida=false}
 function abrir(tag,titulo,conteudo){
    limpar();$('#livro small').textContent=tag;menu.innerHTML='<h2>'+E(titulo)+'</h2>'+conteudo;
    if(!livro.open)livro.showModal();livro.scrollTop=0
 }
 const fechar=()=>livro.close();
 $('#fechar').onclick=fechar;livro.addEventListener('close',()=>{barras();atualizarMissao()});
 const acao=(k,t,cl='')=>`<button class="${cl}" data-op="${E(k)}">${E(t)}</button>`;
 const link=(url,t,cl='')=>`<a class="${cl}" href="${E(url)}">${E(t)}</a>`;
 const sombraGeo=new T.CircleGeometry(1,20),sombraMat=new T.MeshBasicMaterial({color:0x271638,transparent:true,opacity:.27,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3});
 function sombra(r){
    const m=new T.Mesh(sombraGeo,sombraMat);m.rotation.x=-PI/2;m.scale.set(r,r*.71,1);cena.add(m);return m
 }
 function placa(p,nome,h,classe=''){
    const el=document.createElement('span');el.textContent=nome;el.className=classe;tela.append(el);
    const o={p,nome,h,el,classe};marcas.push(o);return o
 }
 function modelo(p,conf,perfil,nome,principal=false){
   const equipamento=principal?Era.inventario():[];
   const b=CostaArte.estilizar(Estaleiro.criar(Estaleiro.limpar(conf),equipamento,perfil),!principal,qualidade);
   const o=b.raiz;o.scale.multiplyScalar(.474);o.position.copy(p);cena.add(o);
   const ator={o,b,p:o.position,h:b.altura*1.98,tam:b.altura,sombra:sombra(.54*b.altura),vel:vec(),fase:0,y:0,vy:0,atacou:-4,guarda:-3,esquiva:-2,tomou:-5,pausa:0};
   if(nome)ator.placa=placa(ator.p,nome,ator.h+.33,'aliado');
   criados.push(ator);return ator
 }
 const eu=modelo(partida,Estaleiro.aparencia(),Linhagens.atual(),'',true),p=eu.p;
 eu.o.rotation.y=PI+eixo;
 const cameraAlvo=vec(),camPos=vec();
 let ombro=0,anguloLuta=0;
 function atualizarCamera(dt){
    const altura=limite(eu.h,.94,3.6),r=zoom*(camera.aspect<.8?4.45:3.62)*altura;
    const perto=travado&&distancia(travado.p,p)<9;
    ombro+=((perto?1:0)-ombro)*min(1,dt*6);
    // Abrir o ângulo quando o rival fica encoberto pelas costas do capitão.
    const alinhado=perto?limite((4.6-distancia(p,travado.p))*.47,0,1):0;
    anguloLuta+=(alinhado-anguloLuta)*min(1,dt*4);
    const yaw=eixo+.79*anguloLuta;
    const y=p.y+altura*(.679+.09*ombro);
    const lado=ombro*altura*min(.38,camera.aspect*.43);
    cameraAlvo.set(p.x+lado*cos(yaw),y,p.z-lado*sin(yaw));
    // Limitar a distância até a primeira parede para não atravessar uma casa.
    let distCam=r;
    const dx=sin(yaw)*cos(elevacao),dz=cos(yaw)*cos(elevacao);
    for(const a of ilha.obst){
      if(!a.w||distancia(a,p)>r+9)continue;
      for(let f=.8;f<distCam;f+=.28){
         if(Math.abs(p.x+dx*f-a.x)<a.w+.34&&Math.abs(p.z+dz*f-a.z)<a.d+.34){distCam=max(.78,f-.33);break}
      }
    }
    camPos.set(p.x+dx*distCam,y+sin(elevacao)*distCam,p.z+dz*distCam);
    for(let j=1;j<=8;j++){
       const f=j/8,solo=ilha.altura(p.x+dx*distCam*f,p.z+dz*distCam*f);
       camPos.y=max(camPos.y,y+(solo+.33-y)/f)
    }
    camPos.y+=ombro*altura*.62;
    if(livre(camPos.x+lado*cos(yaw),camPos.z-lado*sin(yaw),.12)){
       camPos.x+=lado*cos(yaw);camPos.z-=lado*sin(yaw)
    }
    camera.position.copy(camPos);camera.lookAt(cameraAlvo);camera.updateMatrixWorld()
 }
 const livre=(x,z,r)=>{
    if(x< -108||x>69||z< -75||z>69||ilha.altura(x,z)<.19)return false;
    for(const a of ilha.obst){
       if(a.morto)continue;
       if(a.w?Math.abs(x-a.x)<a.w+r&&Math.abs(z-a.z)<a.d+r:(a.x-x)**2+(a.z-z)**2<(a.r+r)**2)return false
    }
    return true
 };
 function andar(o,x,z){
    const r=limite(o.tam*.27,.188,.51),q=o.p;
    if(livre(q.x+x,q.z,r))q.x+=x;
    if(livre(q.x,q.z+z,r))q.z+=z
 }
 const virar=(a,b,k)=>a+atan2(sin(b-a),cos(b-a))*min(k,1);
 function animar(a,dt,t){
    const {b,o,p:q}=a;
    const v=min(1,a.vel.length()*.23),ritmo=sin(a.fase),ataque=sin(PI*limite((t-a.atacou)/.445,0,1)),def=a.guarda>t?1:0;
    const rolar=limite((t-a.esquiva)/.42,0,1),dobra=sin(rolar*PI);
    const saltando=min(1,a.y*2),respira=Era.mov?sin(t*2.8)*.017:0;
    a.fase+=dt*a.vel.length()*2.24/max(.72,b.altura);
    o.rotation.x=dobra*.73+v*.085;
    b.tronco.position.y=b.base+respira-v*.065*Math.abs(ritmo)-dobra*.19;
    b.tronco.rotation.y=-ritmo*.159*v-ataque*.88;
    b.tronco.rotation.z=sin(limite(t-a.tomou,0,.33)*9.52)*.23-ataque*.19;
    b.cabeca.rotation.y=ritmo*.12*v+ataque*.57;
    b.cabeca.rotation.x=-v*.1+.038*cos(t*1.87);
    b.echarpe.rotation.x=-(.22+v*.75);b.echarpe.rotation.y=sin(t*7)*(.08+v*.35);
    for(const [i,k] of [[0,-1],[1,1]]){
       const paso=ritmo*k*v;
       b.pernas[i].rotation.x=paso*.72-.17*v+saltando*(i?-.7:.25);
       b.joelhos[i].rotation.x=max(0,-cos(a.fase)*k)*1.22*v+.083+saltando*.63;
       b.bracos[i].rotation.x=-paso*.67-.12-(i?.53:1.84)*ataque-def*1.01+saltando*.146;
       b.bracos[i].rotation.z=k*(.18+saltando*.64+ataque*.29);
       b.cotovelos[i].rotation.x=-(v*.64+.13+def*.53);
       if(b.asas[i])b.asas[i].rotation.y=k*(.33+.23*sin(t*3)+v*.31);
    }
    if(Era.mov){
      for(const o of b.olhos)o.scale.y=.095+.905*min(1,Math.abs(t%4-2.2)*14);
      for(const [m,ang] of b.mechas)m.rotation.z=ang+sin(t*6)*(.04+v*.07)
    }
    const chao=ilha.altura(q.x,q.z);
    q.y=chao+a.y;a.sombra.position.set(q.x,chao+.055,q.z);
    a.sombra.rotation.x=-PI/2+atan2(ilha.altura(q.x,q.z-.28)-ilha.altura(q.x,q.z+.28),.56);
    a.sombra.rotation.y=atan2(ilha.altura(q.x-.28,q.z)-ilha.altura(q.x+.28,q.z),.56)
 }
 function reg(k,nome,x,z,tipo='local',h=1.25){
   const q=pos(x,z),v={chave:k,p:q,nome,tipo,placa:placa(q,nome,h)};
   destinos.push(v);return v
 }
 const lugares=ilha.selva?[['taverna','Acampamento',-5,7],['loja','Explorador',5,7],['torre','Cratera',-16,-24]]:[['taverna','Taverna da Enseada',-8.54,9.45],['loja','Mercado',9,7.39],['torre','Moinho',-15.9,-18]];
 lugares.push(['porto','Embarcar',37,22],['ruina','Arco das ruínas',0,-38],['forja','Oficina',8.8,-7.52],['lar','Alojamento',-9,-5.72],['pesca','Pesqueiro',48,22]);
 for(const [k,n,x,z] of lugares)reg(k,n,x,z);
 const aldeoes=[['Nara','guia',-1.4,20,'#9f2338','#743327'],['Ivo','correio',3.6,4.5,'#0a6365','#fcb94a'],['Mina','medica',-5,-4,'#faf8ea','#32253a']];
 for(const [i,[nome,k,x,z,roupa,cabelo]] of aldeoes.entries()){
    const a=modelo(pos(x,z),{roupa,cabelo,penteado:i===0?3:i,chapeu:i===0?1:0,traje:2,pele:'#cb8254'},Linhagens.ler('Humano'));
    const v=reg(k,nome,x,z,'pessoa',2.17);v.ator=a;v.p=v.placa.p=a.p;a.o.rotation.y=i===0?.29:-.16
 }
 const ouro=0xf7bc42,caixa=0x844536,ferro=0x272639;
 function objeto(pai,tipo,c,...val){return ilha.solto(pai,tipo,c,...val)}
 function adicionarTesouro(i,x,z){
    const chave='achado'+i;
    const grupo=new T.Group();grupo.position.copy(pos(x,z));cena.add(grupo);
    const bau=i<3;
    if(bau){
       objeto(grupo,'bloco',caixa,0,.4,0,1.14,.75,.78);
       for(const k of [-1,1])objeto(grupo,'bloco',ouro,k*.37,.4,0,.117,.776,.83);
       objeto(grupo,'bloco',ferro,0,.41,.403,1.14,.093,.04);objeto(grupo,'bloco',ouro,0,.448,.44,.192,.21,.045)
    }else if(i%2){
       for(let j=0;j<6;j++)objeto(grupo,'pico',j%2?0x57b547:0x91d848,sin(j)*.14,.28,cos(j)*.14,.122,.65,.13).rotation.z=sin(j)*.48;
       objeto(grupo,'bola',0xff5b49,0,.56,0,.14,.09,.14)
    }else{
       for(let j=0;j<4;j++)objeto(grupo,'tronco',j%2?0x379bb7:0x80d6dd,sin(j)*.2,.22,cos(j)*.12,.161,.46+j*.13,.152).rotation.z=cos(j)*.491
    }
    const v=reg(chave,bau?'Abrir baú':i%2?'Colher ervas':'Extrair minério',x,z,'recurso',1.32);
    v.objeto=grupo;v.indice=i;saques.push(v)
 }
 ilha.tesouros.forEach(([x,z],i)=>adicionarTesouro(i,x,z));
 function recursos(){
   const obtidos=B.estado().coleta3d||{};
   for(const a of saques){a.oculto=obtidos[ref+'-'+a.indice]>Date.now();a.objeto.visible=!a.oculto}
 }
 recursos();
 const estilhaços=[];
 for(const [x,z] of [[-4,1],[7,13],[-4,-15],[3,-26],[5,-32],[-4,-43],[5.6,-48],[29,19]]){
   const g=new T.Group();cena.add(g);g.position.copy(pos(x,z));
   objeto(g,'bloco',caixa,0,.53,0,1.06,1.1,1.03);
   for(const k of [-1,1])objeto(g,'bloco',0xe59b58,0,.53,.534,1.32,.128,.075).rotation.z=k*.755;
   const v={x,z,r:.57,objeto:g};ilha.obst.push(v);estilhaços.push(v)
 }
 // Feras do campo. O aviso no solo antecipa o alcance do ataque.
 function fera(nome,x,z,tam,chefe=false){
   const o=new T.Group(),patas=[],pele=chefe?0x594362:ilha.neve?0x97afc3:0xac5435;
   o.position.copy(pos(x,z));o.scale.setScalar(tam);cena.add(o);
   const b=(c,x,y,z,w,h,d)=>objeto(o,'bola',c,x,y,z,w,h,d);
   b(pele,0,.72,0,.48,.49,.96);b(0xffcf8b,0,.51,0,.35,.25,.84);
   b(pele,0,.98,.68,.49,.43,.54);b(0xffdeac,0,.85,1.06,.35,.22,.33);b(ferro,0,.89,1.31,.19,.118,.112);
   for(const k of [-1,1]){
     objeto(o,'pico',pele,k*.29,1.37,.61,.17,.5,.14).rotation.z=-k*.32;
     b(0x342445,k*.236,1.092,1.086,.105,.094,.044);b(0xffc32c,k*.231,1.09,1.115,.061,.07,.042);
     objeto(o,'pico',0xffebc4,k*.28,.852,1.21,.079,.365,.084).rotation.z=-k*.48;
     for(const l of [-1,1]){
        const patita=new T.Group();patita.position.set(k*.281,.65,l*.57);o.add(patita);
        objeto(patita,'poste',pele,0,-.267,0,.138,.58,.158);objeto(patita,'bola',ferro,0,-.53,.06,.164,.123,.232);patas.push(patita)
     }
     if(chefe)for(let i=0;i<4;i++){
        const ch= objeto(o,'pico',i%2?0xff9242:0xffde90,k*.271,1.36-i*.071,.418-i*.31,.127,.72,.18);
        ch.rotation.x=-.63;ch.rotation.z=-k*.35
     }
   }
   const saude=chefe?480:105,aviso=new T.Mesh(new T.RingGeometry(.92,1,48),new T.MeshBasicMaterial({color:0xff412e,transparent:true,opacity:.87,side:T.DoubleSide}));
   aviso.rotation.x=-PI/2;cena.add(aviso);aviso.visible=false;
   const m={nome,origem:o.position.clone(),o,p:o.position,patas,tam,chefe,saude,hp:saude,aviso,placa:placa(o.position,nome,1.84*tam,'hostil'),fase:0,impacto:-1,preparo:0,espera:0,sombra:sombra(tam*.77)};
   monstros.push(m);return m
 }
 const chefe=fera(ilha.vulcao?'Soberano da Cratera':ilha.neve?'Fera da Geada':'Guardião das Cinzas',0,-47,2.4,true);
 for(const [x,z] of ilha.feras)fera(ilha.neve?'Lobo da neve':'Javali das colinas',x,z,1.02);
 const telaP=vec();
 function proj(q,h){
    telaP.copy(q);telaP.y+=h;telaP.project(camera);
    return {x:innerWidth*(1+telaP.x)/2,y:innerHeight*(1-telaP.y)/2,ok:telaP.z<1&&telaP.z>-1}
 }
 // Um único lote de partículas para golpes, passos, aterrissagens e coletas.
 const capacidade=qualidade?156:56,particulas=[];
 const brilho=new T.MeshBasicMaterial({vertexColors:false,depthWrite:false,transparent:true,opacity:.9});
 const faiscas=new T.InstancedMesh(new T.OctahedronGeometry(1),brilho,capacidade),pingo=new T.Object3D();
 faiscas.frustumCulled=false;faiscas.count=0;cena.add(faiscas);
 function emitir(q,cor,altura,quantidade,forca,corte=false){
   if(!Era.mov)return;
   for(let j=0;j<quantidade&&particulas.length<capacidade;j++){
      const a=Math.random()*PI*2,r=forca*(Math.random()*.68+.32),vy=(Math.random()+.31)*forca;
      particulas.push({q:q.clone().add(vec(0,altura,0)),v:vec(cos(a)*r,vy,sin(a)*r),
         c:new T.Color(cor),fim:tempo+.21+Math.random()*.32,r:.032+.042*Math.random(),corte})
   }
 }
 function dispersar(dt){
    if(!particulas.length&&!faiscas.count)return;
    faiscas.count=0;
    for(let j=particulas.length-1;j>=0;j--){
       const f=particulas[j],resta=f.fim-tempo;
       if(resta<=0){particulas.splice(j,1);continue}
       f.q.addScaledVector(f.v,dt);f.v.y-=dt*10;
       pingo.position.copy(f.q);
       const r=f.r*min(1,resta*5);
       pingo.scale.set(r,r,r*(f.corte?4.9:1.38));
       pingo.lookAt(f.q.x+f.v.x,f.q.y+f.v.y,f.q.z+f.v.z);
       pingo.updateMatrix();faiscas.setMatrixAt(faiscas.count,pingo.matrix);
       faiscas.setColorAt(faiscas.count++,f.c)
    }
    faiscas.instanceMatrix.needsUpdate=true;
    if(faiscas.instanceColor)faiscas.instanceColor.needsUpdate=true
 }
 function numero(q,texto,cor){
    emitir(q,cor,1,13,3.74,true);
    if(!Era.mov)return;
    const v=proj(q,1.6),el=document.createElement('b');el.style.cssText='left:'+v.x+'px;top:'+v.y+'px;color:'+cor;
    el.textContent=texto;dano.append(el);el.animate([{transform:'translate(-50%,0) scale(.68)'},{transform:'translate(-50%,-23px) scale(1.18)',offset:.25},{transform:'translate(-50%,-65px)',opacity:0}],715).onfinish=()=>el.remove()
 }
 function aro(q,cor,r=2.3,corte=false,giro=eu.o.rotation.y){
    if(!Era.mov)return;
    const anel=new T.Mesh(new T.RingGeometry(corte?.862:.965,1,48,1,corte?3.1:0,corte?3.42:2*PI),new T.MeshBasicMaterial({color:cor,transparent:true,side:T.DoubleSide,depthWrite:false}));
    anel.position.copy(q);anel.position.y+=corte?1.06:.29;
    if(corte){
       anel.material.blending=T.AdditiveBlending;
       anel.rotation.z=sin(tempo * 2)*.18;
    }else if(r>3)emitir(q,cor,.4,27,5,true);
    anel.rotation.order='YXZ';anel.rotation.y=giro;anel.rotation.x=PI/2+(corte?.248:0);
    cena.add(anel);efeitos.push({anel,r,t:tempo})
 }
 let combo=0,carga=0,invulneravel=0,furia=0,transformado=null;
 function transformar(nome){
    if(transformado)eu.b.tronco.remove(transformado);
    transformado=new T.Group();eu.b.tronco.add(transformado);furia=tempo+13;
    for(const k of [-1,1]){
       if(nome==='Lince'){
          objeto(transformado,'pico',0xd97632,k*.351,2.14,0,.175,.669,.18).rotation.z=-k*.36;
          for(let j=0;j<3;j++)objeto(transformado,'pico',0xfef3bd,k*(.52+.075*j),-.33,.25,.039,.638,.055).rotation.x=2.91
       }else for(let i=0;i<8;i++)objeto(transformado,'pico',i%2?0x3682d8:0x71cced,k*(.68+.115*i),.64+i*.112,-.41,.194,2.13,.092).rotation.z=-k*.97
    }
 }
 function eliminar(m){
   m.o.visible=m.sombra.visible=m.aviso.visible=false;m.preparo=0;m.volta=tempo+(m.chefe?125:48);m.placa.el.hidden=true;
   const s=B.estado(),r=s.recursos||{},rank=m.chefe?'B':'E';
   B.mudar({vitorias:s.vitorias+1,materia:s.materia+(m.chefe?3:1),recursos:{...r,Carne:(r.Carne||0)+1},maestria:s.fruta?(s.maestria||0)+1:0,feras3d:(s.feras3d||0)+1});
   Contratos.registrar('luta',rank);
   const ficha=Era.ler('ultimoPersonagem',{}),pr=RpgSistemas.recompensasAtividade('batalha',rank,'diarias');
   RpgSistemas.concluirAtividade(ficha,{tipo:'batalha',titulo:m.nome,rank,periodo:'diarias',recompensas:pr}).catch(()=>dizer('Confira o registro no diário.'));
   if(m.chefe){Contratos.registrar(ref==="paraiso-little-garden"?"tirano":"guardiao");Era.noticia('Derrotou '+m.nome+' em '+local.nome,25000);B.ganhar({tipo:'tesouros',nome:'Presa do guardião',raridade:'Épico'})}
   Era.som('premio');dizer('Vitória · +'+pr.exp+' EXP · +'+pr.berris+' B · Carne +1');atualizarMissao()
 }
 function ferir(m,n){
    if(!m.o.visible)return;
    m.hp=max(0,m.hp-n);m.impacto=tempo;numero(m.p,'−'+n,'#fff2a9');m.irritado=true;
    if(!m.hp)eliminar(m)
 }
 function lutar(k){
   if(livro.open||B.ler())return;
   if(emDuelo()&&k!=='salto')return lutarOnline(k);
   if(B.vital().hp<=0)return recuperar();
   if(tempo-eu.esquiva<.38||tempo-eu.atacou<.31||tempo<eu.guarda)return;
   gesto=k;
   if(k==='salto'){if(eu.y===0&&energia>8){eu.vy=6.64;energia-=8;Era.som('passo')}return}
   if(k==='esquivar'||k==='aparar'){
      if(energia<15)return dizer('Recupere o fôlego.');
      energia-=15;
      if(k==='esquivar'){
        eu.esquiva=tempo;const d=movimento();eu.dx=d.x||d.z?d.x:sin(eu.o.rotation.y);eu.dz=d.x||d.z?d.z:cos(eu.o.rotation.y);
      }else eu.guarda=tempo+.62;
      Era.som('defesa');aro(p,0x7ad5ff,1.2);return
   }
   const especial=k==='poder',s=B.estado(),fruta=Poderes.ler(s.fruta);
   if(especial&&carga<3)return dizer('Acerte três golpes para liberar o poder.');
   const raio=especial?6.2:2.73+.32*eu.tam;
   if(travado&&distancia(p,travado.p)<raio+1.3)eu.o.rotation.y=atan2(travado.p.x-p.x,travado.p.z-p.z);
   combo=tempo-eu.atacou<1.32?combo%3+1:1;eu.atacou=tempo;
   if(especial){
      carga=0;dizer(fruta?.golpe||'Haki · Ruptura do céu',1350);
      if(fruta?.tipo==='Zoan')transformar(fruta.nome);
      if(fruta?.nome==='Maré')B.vida(B.vital().hp+40);
      if(fruta?.nome==='Cristal')invulneravel=tempo+3;
      if(fruta?.nome==='Condor')energia=100;
      if(fruta?.tipo==='Logia')invulneravel=tempo+2.4;
      if(fruta?.nome==='Raízes')for(const m of monstros)if(distancia(m.p,p)<raio)m.preso=tempo+4;
   }
   aro(p,especial?fruta?.cor||0x94ffff:0xffe59b,raio,!especial);Era.som(especial?'especial':'corte');
   let tocou=false;
   for(const m of monstros){
      if(!m.o.visible||distancia(p,m.p)>raio+m.tam*.46)continue;
      const poder=16+Era.bonus('arma')+s.haki[0]*2+combo*2+(furia>tempo?12:0);
      ferir(m,Math.round(poder*(especial?3.1+s.haki[2]*.19+(s.desperta?1:0):1)));
      tocou=true;
   }
   if(tocou&&!especial)carga=min(3,carga+1);
   for(const c of estilhaços)if(!c.morto&&distancia(c,p)<raio){c.objeto.visible=false;c.morto=true;aro(c.objeto.position,0xffaa43,1.5)}
   $('[data-a=poder]').classList.toggle('pronto',carga===3);
   barras()
 }
 function recuperar(){
   if(livro.open)return;
   abrir('Derrota','À deriva','<p>O resgate leva você de volta ao acampamento. Recupere um pouco de vida ou volte à enfermaria.</p>'+acao('voltar','Aceitar resgate','destaque')+link('navio.html','Enfermaria'))
 }
 function encontro(dt){
    let proximo=18;travado=null;
    if(emDuelo()){
       const i=meuLado();
       travado=adversario();
       $('#alvo').hidden=false;
       $('#alvo strong').textContent=duelo.nome;
       $('#alvo small').textContent='Duelo · '+duelo.combo[i]+'/3 · '+(travado?Math.round(distancia(p,travado.dest))+' m':'Ausente');
       $('#alvo meter').value=duelo.hp[1-i]*100/160;
       return
    }
    for(const m of monstros){
       if(!m.o.visible){
          if(tempo<m.volta||distancia(p,m.origem)<5)continue;
          m.o.visible=m.sombra.visible=true;m.hp=m.saude;m.p.copy(m.origem);m.irritado=false;
       }
       const d=distancia(p,m.p),base=distancia(m.p,m.origem),alcance=m.chefe?4.39:2.28;
       if(d<proximo){travado=m;proximo=d}
       if(d>48)continue;
       const enfurecido=m.chefe&&m.hp<m.saude*.5;
       const caçar=(d<(m.chefe?14:7)||m.irritado)&&base<24&&B.vital().hp>0;
       if(d>24||base>24)m.irritado=false;
       let alvo=caçar?p:m.origem,vel=caçar?(enfurecido?4.36:3.1):1.98;
       if(caçar)m.o.rotation.y=virar(m.o.rotation.y,atan2(p.x-m.p.x,p.z-m.p.z),dt*9);
       if(caçar&&!m.preparo&&!(m.preso>tempo)&&d<alcance*.72){
          andar(m,-sin(m.o.rotation.y)*dt*2,-cos(m.o.rotation.y)*dt*2)
       }
       if(m.preso>tempo){vel=0;m.preparo=0;m.aviso.visible=false}
       if(m.preparo){
          m.aviso.visible=true;m.aviso.material.opacity=.44+sin(tempo*15)*.36;
          if(tempo>=m.preparo){
             m.aviso.visible=false;m.espera=tempo+(enfurecido?.63:1.36);m.preparo=0;
             aro(m.p,0xff6e26,alcance);
             if(d<alcance&&invulneravel<=tempo&&tempo-eu.esquiva>.44){
                if(eu.guarda>tempo){ferir(m,34);carga=min(3,carga+1);$('[data-a=poder]').classList.toggle('pronto',carga===3);dizer('Aparou! +1 carga',810);Era.som('defesa')}
                else{
                   const perda=max(5,(m.chefe?enfurecido?74:49:19)-Era.bonus('roupa')-B.estado().haki[1]*2);
                   eu.tomou=tempo;B.vida(B.vital().hp-perda);numero(p,'−'+perda,'#ffae94');Era.som('impacto');
                   if(Era.mov)mundo.animate([{boxShadow:'inset 0 0 78px #cd2e21'},{boxShadow:'none'}],240);
                   if(!B.vital().hp)recuperar();
                }
                barras()
             }
          }
       }else if(caçar&&d<alcance*.84&&tempo>=m.espera&&vel){
           m.preparo=tempo+(enfurecido?.66:1.04);m.aviso.position.copy(m.p);m.aviso.position.y+=.21;
           m.aviso.scale.setScalar(alcance)
       }else if(distancia(alvo,m.p)>(caçar?alcance*.68:.3)&&vel){
           const ang=atan2(alvo.x-m.p.x,alvo.z-m.p.z);
           m.o.rotation.y=virar(m.o.rotation.y,ang,dt*8);
           andar(m,sin(ang)*dt*vel,cos(ang)*dt*vel);m.fase+=dt*11;
       }
       m.o.rotation.z=sin(limite(tempo-m.impacto,0,.26)*12.09)*.31;
       m.p.y=ilha.altura(m.p.x,m.p.z)+.044*sin(m.fase*2);
       m.sombra.position.set(m.p.x,m.p.y+.065,m.p.z);
       for(let i=0;i<4;i++)m.patas[i].rotation.x=(i===0||i===3?1:-1)*.5*sin(m.fase)
    }
    const el=$('#alvo');el.hidden=!travado||proximo>12;
    if(!el.hidden){
       $('#alvo small').textContent=travado.preparo?'⚠ Apare ou esquive':(travado.chefe?'Chefe':'Fera')+' · '+carga+'/3';
       $('#alvo strong').textContent=travado.nome;$('#alvo meter').value=travado.hp*100/travado.saude
    }
 }
 const hud=$('#destino'),usar=$('#usar');
 function marcar(id){
    foco=destinos.find(a=>a.chave===id)||null;
    if(id==='chefe')foco=chefe;
    B.mudar({guiaIlha:{ref,id}});atualizarMissao();if(foco)mirar(foco.p)
 }
 function mirar(q){eixo=atan2(p.x-q.x,p.z-q.z)}
 function atualizarMissao(){
    const s=B.estado(),c=Contratos.ativos(Contratos.estado())[0],passo=c?.passos[c.etapa];
    const manual=s.guiaIlha?.ref===ref&&s.guiaIlha.id;
    const t=Contratos.tarefas[passo];
    const localMissao=t?.[1].split('?ilha=')[1];
    const rota=localMissao&&localMissao!==ref;
    const alvo=manual||(rota?'porto':({taverna:'taverna',mercado:'loja',comprar:'loja',pescar:'pesca',grelhar:'porto',treino:'porto',oficio:'porto',cauda:'ruina',baleia:'ruina',forja:'forja',guardiao:'chefe',tirano:ref==='paraiso-little-garden'?'chefe':null})[passo])||(!s.conheceuNara?'guia':s.entrega3d?.ref===ref?'porto':!c?'correio':null);
    foco=alvo==='chefe'?chefe:destinos.find(a=>a.chave===alvo);
    $('#destino small').textContent=manual?'Destino marcado':c?c.titulo:'Exploração livre';
    $('#destino b').textContent=manual?foco?.nome||local.nome:rota?'Viajar para '+Portos[localMissao]?.nome:c?t?.[0]||'Receber recompensa':alvo==='guia'?'Encontre Nara':s.entrega3d?.ref===ref?'Entregue a carta no cais':'Fale com Ivo';

 }
 function indicadores(){
    perto=null;let alcance=3.04;
    for(const a of destinos){
       if(a.oculto)continue;const v=distancia(a.p,p);
       if(v<alcance){perto=a;alcance=v}
    }
    usar.hidden=emDuelo()||!perto;
    if(perto&&usar.textContent!==perto.nome)usar.textContent=perto.nome;
    for(const m of marcas){
       const d=distancia(m.p,p),destaque=m===foco?.placa;
       const maxD=m.classe==='hostil'?20:m.nome.match(/minério|ervas|baú/i)?4.5:15;
       if(d>(destaque?100:maxD)||m.off||saques.some(a=>a.placa===m&&a.oculto)||monstros.some(a=>a.placa===m&&!a.o.visible)){m.el.hidden=true;continue}
       const v=proj(m.p,m.h);
       m.el.hidden=!v.ok||v.y<70||v.y>innerHeight*.84||v.x<48||v.x>innerWidth-48||d<1.19&&m.classe!=='hostil';
       if(!m.el.hidden){
          m.el.style.transform='translate('+Math.round(v.x)+'px,'+Math.round(v.y)+'px)';
          m.el.classList.toggle('marcado',destaque)
       }
    }
    const texto=foco?Math.round(distancia(foco.p,p))+' m · '+(distancia(foco.p,p)<3&&foco.tipo?'Interagir':'Orientar câmera'):'Abrir diário ›';
    if($('#destino span').textContent!==texto)$('#destino span').textContent=texto
 }
 const mapaBase=document.createElement('canvas');mapaBase.width=mapaBase.height=480;
 const ctx=mapaBase.getContext('2d');
 for(let j=0;j<240;j++)for(let i=0;i<240;i++){
   const x=i-143,z=j-132,h=ilha.altura(x,z);
   ctx.fillStyle=h<.05?h< -2?'#176989':'#399ba6':h<1.47?'#f0d099':min(Math.abs(x-2.4*sin(z*.106)),Math.abs(z-4*sin(x*.11)))<1.59?'#ffe29c':h>8?'#66766b':h>4?'#4b8a58':'#8aad60';
   ctx.fillRect(i*2,j*2,2,2)
 }
 ctx.fillStyle='#8c613c';
 for(const a of ilha.obst)if(a.w)ctx.fillRect((143+a.x-a.w)*2,(132+a.z-a.d)*2,a.w*4,a.d*4);
 function pintar(mapa,grande=false){
   const c=mapa.getContext('2d'),w=mapa.width/2,amp=w/(grande?106:34),cx=grande?-22:p.x,cz=grande?-11:p.z;
   c.setTransform(1,0,0,1,0,0);c.fillStyle='#176989';c.fillRect(0,0,w*2,w*2);
   c.drawImage(mapaBase,w-(cx+143)*amp,w-(cz+132)*amp,amp*240,amp*240);
   function ponto(v,r,cor,nome){
      let x=(v.x-cx)*amp,y=(v.z-cz)*amp;
      if(!grande&&hypot(x,y)>w-12){
         if(v!==foco?.p)return;
         const f=(w-12)/hypot(x,y);x*=f;y*=f
      }
      c.beginPath();c.arc(x+w,y+w,r,0,PI*2);c.fillStyle=cor;c.fill();c.lineWidth=2;c.strokeStyle='#13283b';c.stroke();
      if(nome&&grande){c.font='bold 20px Barlow';c.textAlign='center';c.lineWidth=4;c.strokeText(nome,x+w,y+w-14);c.fillStyle='white';c.fillText(nome,x+w,y+w-14)}
   }
   for(const a of destinos)if(a.tipo!=='recurso'&&!a.oculto)ponto(a.p,grande?6:5,'#f7ffed',grande&&['porto','ruina','torre','taverna'].includes(a.chave)?a.nome:null);
   for(const m of monstros)if(m.o.visible)ponto(m.p,m.chefe?9:5,'#ff5637',m.chefe?m.nome:null);
   for(const a of pilotos.values())ponto(a.p,6,'#76edff');
   if(foco)ponto(foco.p,9,'#ffce39');
   c.translate(w+(p.x-cx)*amp,w+(p.z-cz)*amp);c.rotate(-eixo);
   c.beginPath();c.moveTo(0,-17);c.lineTo(11,11);c.lineTo(0,6);c.lineTo(-11,11);c.closePath();c.fillStyle='white';c.strokeStyle='#11223f';c.lineWidth=3;c.stroke();c.fill()
 }
 function mapa(){
   abrir(local.mar,local.nome,'<canvas id="mapaG" width="650" height="650"></canvas><small>Marcar destino</small><br>'+destinos.filter(v=>v.tipo!=='recurso').map(v=>acao('marcar/'+v.chave,v.nome)).join('')+acao('marcar/chefe','Chefe')+acao('marcar/','Limpar')+link('aventura.html','Atlas dos mares','destaque'));
   pintar($('#mapaG'),true)
 }
 $('#mapa').onclick=mapa;
 hud.onclick=()=>{if(foco&&distancia(foco.p,p)<3&&foco.tipo)return interagir(foco);if(foco){mirar(foco.p);dizer('Siga o losango dourado até '+foco.nome+'.',2000)}else painel('tarefas')};
 usar.onclick=()=>interagir(perto);
 const mapeamento={j:'golpe',k:'esquivar',q:'aparar',l:'poder',' ':'salto'};
 const setas={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};
 addEventListener('keydown',e=>{
   if(livro.open||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea'))return;
   let k=e.key.toLowerCase();k=setas[k]||k;
   if([' ','w','a','s','d','e','q'].includes(k))e.preventDefault();
   if(e.repeat)return;
   if(k==='escape')return painel('opcoes');
   if(k==='e')return interagir(perto);
   if(k==='m')return mapa();
   if(k==='i')return painel('bolsa');
   if(k==='f'&&(travado||foco))return mirar((travado||foco).p);
   if(mapeamento[k])return lutar(mapeamento[k]);teclas.add(k)
 });
 addEventListener('keyup',e=>{const k=e.key.toLowerCase();teclas.delete(setas[k]||k)});
 addEventListener('blur',limpar);
 for(const btn of document.querySelectorAll('[data-a]'))btn.onclick=()=>lutar(btn.dataset.a);
 for(const btn of document.querySelectorAll('[data-menu]'))btn.onclick=()=>painel(btn.dataset.menu);
 const controle=$('#controle');
 function tocar(e){
    const r=controle.getBoundingClientRect(),x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;
    const f=max(r.width*.356,hypot(x,y));direcao.x=x/f;direcao.y=y/f;
    corrida=hypot(x,y)>r.width*.395;
    $('#controle i').style.transform='translate('+direcao.x*36+'px,'+direcao.y*36+'px)'
 }
 controle.onpointerdown=e=>{controle.setPointerCapture(e.pointerId);tocar(e)};
 controle.onpointermove=e=>{if(controle.hasPointerCapture(e.pointerId))tocar(e)};
 controle.onlostpointercapture=()=>{direcao.x=direcao.y=0;corrida=false;$('#controle i').style.transform=''};
 canvas.onpointerdown=e=>{
    if(arraste.id>=0)return;
    canvas.setPointerCapture(e.pointerId);Object.assign(arraste,{id:e.pointerId,x:e.clientX,y:e.clientY})
 };
 canvas.onpointermove=e=>{
    if(arraste.id!==e.pointerId)return;
    eixo-=(e.clientX-arraste.x)*.0062;elevacao=limite(elevacao+(e.clientY-arraste.y)*.005,-.07,1.02);
    arraste.x=e.clientX;arraste.y=e.clientY
 };
 canvas.onlostpointercapture=()=>arraste.id=-1;
 canvas.onwheel=e=>{zoom=limite(zoom+e.deltaY*.001,.57,1.72)};
 function movimento(){
    const x=direcao.x+Number(teclas.has('d'))-Number(teclas.has('a')),z=direcao.y+Number(teclas.has('s'))-Number(teclas.has('w')),f=max(1,hypot(x,z));
    return {x:(cos(eixo)*x+sin(eixo)*z)/f,z:(cos(eixo)*z-sin(eixo)*x)/f}
 }
 function mover(dt){
    const d=movimento(),correndo=(corrida||teclas.has('shift'))&&energia>1&&tempo>eu.pausa,rapidez=correndo?8.7:4.36;
    const rolando=tempo-eu.esquiva<.34;
    const velocidade=rolando?13:eu.guarda>tempo?1:rapidez;
    eu.vel.set(rolando?eu.dx:d.x,0,rolando?eu.dz:d.z).multiplyScalar(velocidade);
    if(eu.vel.lengthSq()>.01&&tempo-eu.atacou>.25)eu.o.rotation.y=virar(eu.o.rotation.y,atan2(eu.vel.x,eu.vel.z),dt*14);
    andar(eu,eu.vel.x*dt,eu.vel.z*dt);
    const noAr=eu.y>0;
    eu.vy-=16*dt;eu.y=max(0,eu.y+eu.vy*dt);
    if(!eu.y){if(noAr)emitir(p,0xffe6be,.08,13,1.43);eu.vy=0}
    energia=limite(energia+((correndo&&eu.vel.length()>4)?-17:14)*dt,0,100);
    if(energia<=1)eu.pausa=tempo+1.75;
    if(furia<tempo&&transformado){eu.b.tronco.remove(transformado);transformado=null}
    if(eu.vel.length()>2&&!eu.y&&tempo>(mover.passo||0)){mover.passo=tempo+(correndo?.29:.443);if(correndo)emitir(p,0xffe6be,.08,4,1.55);Era.som('passo')}
 }
 function salvar(){
    if(Era.ler('ultimoPersonagem',{}).nome!==Era.nome)return;
    B.mudar({costa:{ref,x:p.x,z:p.z,eixo}})
 }
 addEventListener('pagehide',salvar);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){salvar();limpar()}});
 let salvoEm=0;
 function quadro(ms){
    const dt=min(.25,(ms-ultimo)/1000);
    if(ms-ultimo<[50,33,22,16][qualidade]||document.hidden||gl.isContextLost())return requestAnimationFrame(quadro);
    ultimo=ms;
    if(livro.open&&!primeiro){requestAnimationFrame(quadro);return}
    tempo+=dt;acumulado+=dt;
    const passos=max(1,Math.ceil(dt/.042));
    for(let j=0;j<passos;j++)mover(dt/passos);
    const [hora,clima]=ilha.animar(tempo,p);
    vida(dt,hora);
    for(const a of criados)if(a.o.visible)animar(a,dt,tempo);
    encontro(dt);atualizarCamera(dt);
    for(let i=efeitos.length-1;i>=0;i--){
       const {anel,t,r}=efeitos[i],fracao=(tempo-t)/.423;
       if(fracao>1){cena.remove(anel);anel.geometry.dispose();anel.material.dispose();efeitos.splice(i,1)}
       else{anel.scale.setScalar(r*(.17+fracao*.83));anel.material.opacity=1-fracao}
    }
    indicadores();
    if(acumulado>.128||primeiro){
       $('.folego i').style.width=energia+'%';pintar($('#mapa canvas'));
       $('#hora').textContent=[Math.floor(hora),Math.floor(hora*60)%60].map(n=>String(n).padStart(2,'0')).join(':')+' · '+clima;
       acumulado=0;
    }
    if(tempo-salvoEm>5){salvar();salvoEm=tempo;recursos()}
    dispersar(dt);render.render(cena,camera);
    if(primeiro){
       primeiro=false;
       setTimeout(()=>$('#chegando').style.opacity=0,1980);
       mundo.dataset.pronto='sim';
       if(!B.vital().hp&&!emDuelo())recuperar();
    }
    requestAnimationFrame(quadro)
 }
 // A cartógrafa permanece na chegada. Os outros moradores passeiam pela praça.
 const passeios=[
    [sitio('correio').ator,[3.6,4.5],[1,9.4],[3.2,12.9],[1,3.6]],
    [sitio('medica').ator,[-5,-4],[-3,.9],[-2.8,7],[-2,-1.4]]
 ];
 function vida(dt,hora){
    const etapa=hora<6||hora>19?2:hora<12?0:hora<16?1:3;
    for(const [a,...locais] of passeios){
       const [x,z]=locais[etapa],d=distancia(a.p,p);
       a.vel.set(0,0,0);
       if(d<4)a.o.rotation.y=virar(a.o.rotation.y,atan2(p.x-a.p.x,p.z-a.p.z),5*dt);
       else if(hypot(x-a.p.x,z-a.p.z)>.18){
          a.vel.set(x-a.p.x,0,z-a.p.z).normalize().multiplyScalar(1.37);
          a.o.rotation.y=virar(a.o.rotation.y,atan2(a.vel.x,a.vel.z),4*dt);
          andar(a,a.vel.x*dt,a.vel.z*dt)
       }
    }
    for(const a of pilotos.values()){
       const v=a.dest,dx=v.x-a.p.x,dz=v.z-a.p.z;
       a.vel.set(dx,0,dz).multiplyScalar(3.5).clampLength(0,10);
       a.p.addScaledVector(a.vel,dt);
       if(hypot(dx,dz)>13)a.p.copy(v);
       a.y=max(0,sin(PI*limite((tempo-a.salto)/.8,0,1))*1.2);
       a.o.rotation.y=virar(a.o.rotation.y,a.giro,dt*9);
       a.o.visible=a.sombra.visible=distancia(a.p,p)<45
    }
 }
 // A ilha online é opcional e usa a mesma conta da frota e a mesma arena.
 const lembrar='costa_rede_'+Era.nome,botaoRede=$('[data-menu=pessoas]');
 let online=false,duelo=null,idLocal=0,gesto='',pedidos=0,requisicao=Promise.resolve(),falhas=0;
 const emDuelo=()=>duelo?.etapa==='lutando';
 const meuLado=()=>Number(duelo.a!==idLocal);
 const adversario=()=>pilotos.get(meuLado()?duelo.a:duelo.b);
 const tecnicas={golpe:'Ataque',poder:'Supremo',aparar:'Contra-ataque',esquivar:'Esquiva'};
 function removerPiloto(a){
    cena.remove(a.o,a.sombra);a.placa.el.remove();
    a.o.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
    criados.splice(criados.indexOf(a),1);marcas.splice(marcas.indexOf(a.placa),1);pilotos.delete(a.id)
 }
 function pessoas(lista){
    for(const a of pilotos.values())if(!lista.some(v=>v.id===a.id))removerPiloto(a);
    for(const v of lista){
       let a=pilotos.get(v.id);
       const visual=JSON.stringify([v.modelo,v.raca]);
       if(a&&a.visual!==visual){removerPiloto(a);a=null}
       if(!a){
          a=modelo(pos(v.x,v.z),v.modelo||{},Linhagens.ler(v.raca),v.nome);
          a.id=v.id;a.nome=v.nome;a.visual=visual;a.salto=-2;
          pilotos.set(a.id,a)
       }
       a.dest=pos(v.x,v.z);a.giro=v.giro;
       if(a.em!==v.em&&v.gesto){
          if(v.gesto==='salto')a.salto=tempo;
          else if(v.gesto==='esquivar')a.esquiva=tempo;
          else if(v.gesto==='aparar')a.guarda=tempo+.7;
          else{a.atacou=tempo;aro(a.p,v.gesto==='poder'?0x75dfff:0xffdb6b,v.gesto==='poder'?5:2.5,v.gesto!=='poder',v.giro)}
       }
       a.em=v.em;
       if(v.fala&&a.falado!==v.falado)dizer(v.nome+' · '+v.fala,4900);
       a.fala=v.fala;a.falado=v.falado
    }
 }
 function sincronizar(d){
    const antes=duelo;
    online=true;falhas=0;idLocal=d.id;pessoas(d.pessoas);duelo=d.duelo;
    const convite=duelo?.etapa==='aguarda'&&duelo.b===idLocal;
    botaoRede.classList.toggle('convite',convite);
    botaoRede.classList.add('online');
    if(convite&&antes?.id!==duelo.id)dizer(duelo.nome+' desafia você! Abra Multiplayer.',5500);
    if(emDuelo()){
       const i=meuLado(),r=adversario();
       if(antes?.etapa!=='lutando'){
          for(const m of monstros){m.preparo=0;m.aviso.visible=false;m.irritado=false}
          fechar();if(r)mirar(r.p);dizer('Duelo contra '+duelo.nome+' · 1 ação por segundo')
       }else if(antes.turnos!==duelo.turnos){
          if(antes.hp[i]>duelo.hp[i]){eu.tomou=tempo;numero(p,'−'+(antes.hp[i]-duelo.hp[i]),'#ff8477')}
          if(r&&antes.hp[1-i]>duelo.hp[1-i]){r.tomou=tempo;numero(r.p,'−'+(antes.hp[1-i]-duelo.hp[1-i]),'#ffdd93')}
          dizer(duelo.aviso,1300)
       }
       barras()
    }else if(antes?.etapa==='lutando'){
       const fim=duelo?.id===antes.id&&duelo.etapa==='fim';
       dizer(fim?(duelo.vencedor===idLocal?'Vitória no duelo!':'Derrota no duelo.'):'Duelo encerrado.',4300);
       invulneravel=tempo+3;barras()
    }
    $('[data-a=poder]').classList.toggle('pronto',(emDuelo()?duelo.combo[meuLado()]:carga)===3);
    listar()
 }
 function desligar(){
    online=false;duelo=null;pessoas([]);botaoRede.classList.remove('convite','online');barras()
 }
 function enviar(acao,args={}){
    pedidos++;
    const proximo=requisicao.then(async()=>{
       if(acao!=='entrar'&&!online)return;
       const dados={ilha:ref,x:+p.x.toFixed(2),z:+p.z.toFixed(2),giro:eu.o.rotation.y%(2*PI),gesto,...args};
       gesto='';
       const d=await Onda.pedir(acao,dados,undefined,false,'litoral');
       if(acao==='sair')desligar();else sincronizar(d)
    }).finally(()=>pedidos--);
    requisicao=proximo.catch(()=>{});return proximo
 }
 async function conectar(){
    if(!Frota.inscrito())await Frota.entrar();
    await enviar('entrar',{raca:Linhagens.atual().nome,modelo:Estaleiro.aparencia()});
    localStorage.setItem(lembrar,'1')
 }
 setInterval(()=>{
    if(!online||pedidos||document.hidden||B.ler())return;
    enviar('ver').catch(()=>{
       if(++falhas>=3){localStorage.removeItem(lembrar);desligar();dizer('Conexão interrompida. Volte a entrar pelo Multiplayer.');if(livro.open&&$('#presentes'))comunidade()}
    })
 },1000);
 function listar(){
    const lista=$('#presentes');if(!livro.open||!lista)return;
    const bloco=$('#desafio');
    const html=emDuelo()?'<p>Duelo com '+E(duelo.nome)+' · 1 ação por segundo. Defenda no momento do golpe.</p>'+acao('render/'+duelo.id,'Render-se'):
       duelo?.etapa==='aguarda'?'<p>'+E(duelo.nome)+(duelo.b===idLocal?' quer duelar.':' recebeu o seu desafio.')+'</p>'+(duelo.b===idLocal?acao('aceitar/'+duelo.id,'Aceitar duelo','destaque'):'')+acao('recusar/'+duelo.id,duelo.b===idLocal?'Recusar':'Cancelar desafio'):'';
    if(bloco.innerHTML!==html)bloco.innerHTML=html;
    const rows=Array.from(pilotos.values(),a=>{
       const d=distancia(a.dest,p);
       return '<div><span>'+E(a.nome)+' · '+Math.round(d)+' m'+(a.fala?'<br>'+E(a.fala):'')+'</span>'+acao('olhar/'+a.id,'Localizar')+(d<=18&&!html?acao('desafiar/'+a.id,'Desafiar'):'')+'</div>'
    }).join('')||'<p>Você é o primeiro por aqui. Convide alguém para entrar em '+E(local.nome)+'.</p>';
    if(lista.innerHTML!==rows)lista.innerHTML=rows;
    $('#desligar').hidden=emDuelo()
 }
 function comunidade(){
    if(!online)return abrir('Multiplayer · '+local.nome,'Encontrar jogadores','<p>Ao entrar na frota, você compartilha nome do capitão, visual e posição com outros jogadores desta ilha. Converse, marque um encontro e desafie quem estiver perto.</p>'+acao('conectar','Entrar na ilha online','destaque')+acao('sair','Continuar solo'));
    abrir('Multiplayer · '+local.nome,'Capitães na ilha','<article id="desafio"></article><article id="presentes"></article><p>Conversa em até 26 m. A última mensagem aparece por 20 segundos.</p><div><input id="frase" placeholder="Diga algo à tripulação…" aria-label="Mensagem aos jogadores próximos" maxlength="140">'+acao('falar','Enviar','destaque')+'</div><aside id="desligar">'+acao('desconectar','Jogar solo')+link('amigos.html','Amigos')+'</aside>');
    listar();$('#frase').onkeydown=e=>{if(e.key==='Enter')$('[data-op=falar]').click()}
 }
 async function social(k,valor){
    if(k==='conectar'){await conectar();return comunidade()}
    if(k==='desconectar'){
       localStorage.removeItem(lembrar);
       try{await enviar('sair')}finally{desligar();fechar()}
       return
    }
    if(k==='olhar'){const a=pilotos.get(+valor);if(a)mirar(a.dest);return fechar()}
    if(k==='falar'){
       const campo=$('#frase'),texto=campo.value.trim();if(!texto)return;
       await enviar(k,{texto});campo.value='';return
    }
    if(['aceitar','recusar','desafiar','render'].includes(k))await enviar(k,{id:Number(valor)})
 }
 async function lutarOnline(k){
    if(lutarOnline.ocupado)return;
    lutarOnline.ocupado=true;
    try{
       const rival=adversario();
       if(!rival)return dizer('Aguardando o adversário. Você pode se render em Multiplayer.');
       const ataque=k==='golpe'||k==='poder';
       if(ataque)eu.o.rotation.y=atan2(rival.dest.x-p.x,rival.dest.z-p.z);
       await enviar('golpe',{id:duelo.id,op:tecnicas[k],gesto:k});
       if(ataque){eu.atacou=tempo;aro(p,k==='golpe'?0xffd365:0x72ffff,k==='golpe'?3:6,k==='golpe')}
       else if(k==='aparar')eu.guarda=tempo+.62;
       else{eu.esquiva=tempo;const d=movimento();eu.dx=d.x;eu.dz=d.z}
       Era.som(ataque?'corte':'defesa')
    }catch(e){dizer(e.message,1600)}finally{lutarOnline.ocupado=false}
 }
 if(Frota.inscrito()&&localStorage.getItem(lembrar)==='1')conectar().catch(()=>dizer('Modo solo · entre novamente pelo Multiplayer.'));


 // Atividades de campo, tarefas de campanha e diálogos.
 const dia=()=>Math.floor(Date.now()/86400000);
 function sitio(k){return destinos.find(v=>v.chave===k)}
 const opcoes=()=>acao('sair','Retomar')+link('cidade.html','Cidade clássica')+link('mundo.html','Navegar no mar')+link('aventura.html','Atlas')+link('navio.html','Meu navio')+link('inventario.html','Equipamentos')+link('aventuras.html','Poderes e profissão')+link('batalha.html','Batalha por turnos')+link('porto-livre.html','Porto Livre')+link('governo.html','Grand Line')+link('governo.html#nuvem','Backup')+link('lobby.html','Voltar ao lobby');
 function orientacao(){
    const s=B.estado();
    if(s.destinoFinal&&Object.hasOwn(Portos,s.destinoFinal)&&s.destinoFinal!==ref)return link('navio.html?para='+s.destinoFinal,'Continuar até '+Portos[s.destinoFinal].nome,'destaque');
    return ''
 }
 function painel(k){
    if(emDuelo())return comunidade();
    const s=B.estado(),pr=RpgSistemas.obterProgresso(Era.ler('ultimoPersonagem',{}));
    if(k==='opcoes')return abrir(local.mar,local.nome,'<p>'+E(Era.nome)+' · Nível '+pr.nivel+' · '+pr.berris.toLocaleString('pt-BR')+' B</p>'+orientacao()+opcoes()+'<hr>'+acao('ajuda','Controles')+acao('som',localStorage.costaSom==='0'?'Ativar música':'Silenciar música')+acao('zoom','Alternar câmera')+acao('resgate','Voltar à trilha'));
    if(k==='tarefas'){
       const lista=Contratos.ativos(Contratos.estado());
       const tarefas=lista.map(c=>{
         const t=Contratos.tarefas[c.passos[c.etapa]];
         return `<div><span>${E(c.titulo)} · ${c.etapa}/${c.passos.length}<br>${t?E(t[0]):'Recompensa disponível'}</span>${link(Contratos.link(c),t?'Ir à etapa':'Resgatar')}</div>`
       }).join('');
       return abrir('Diário · '+local.nome,'Missões',tarefas+(!lista.length?'<p>Converse com Nara no caminho da vila ou aceite um contrato no quadro.</p>':'')+link('missoes.html','Quadro de missões','destaque')+
        '<p>'+(s.entrega3d?.ref===ref?'Entregue a carta de Ivo no cais.':'Ivo oferece entregas na praça.')+'</p>'+acao('marcar/'+(s.entrega3d?.ref===ref?'porto':'correio'),'Marcar no mapa')+acao('marcar/','Seguir campanha'))
    }
    if(k==='bolsa'){
       const inv=Era.inventario(),vida=B.vital();
       return abrir(inv.length+' / 120 espaços','Mochila · '+vida.hp+' HP',inv.filter(i=>B.cura(i)>0||i.equipado).map(i=>'<div><span>'+E(i.nome)+' ×'+Number(i.quantidade||1)+'</span>'+(B.cura(i)?acao('usar/'+i.id,'+'+B.cura(i)+' HP'):'Equipado')+'</div>').join('')+'<p>'+E(Object.entries(s.recursos||{}).filter(([,n])=>n>0).map(([t,n])=>t+' ×'+n).join(' · ')||'Colete recursos na ilha.')+'</p>'+link('inventario.html','Abrir inventário','destaque'))
    }
    if(k==='pessoas')return comunidade()
 }
 function semFoco(){B.mudar({guiaIlha:null});atualizarMissao()}
 function interagir(a){
    if(emDuelo()||!a||a.oculto||livro.open||distancia(a.p,p)>3.2)return;
    const s=B.estado(),tag=local.nome,k=a.chave;
    if(foco===a)semFoco();
    Era.som('voz');
    if(a.tipo==='recurso'){
       const mapa=s.coleta3d||{},id=ref+'-'+a.indice;
       if(mapa[id]>Date.now())return recursos();
       const bau=a.indice<3;
       if(bau&&!B.ganhar({nome:'Baú da enseada',tipo:'tesouros',raridade:'Raro',origem:local.nome}))return dizer('Mochila cheia.');
       const recurso=a.indice%2?'Ervas':'Minério',r=s.recursos||{};
       if(!bau)r[recurso]=(r[recurso]||0)+1;
       mapa[id]=Date.now()+(bau?3600000:90000);
       B.mudar({coleta3d:mapa,recursos:r,materia:s.materia+(bau?1:0)});
       if(!bau)Contratos.registrar(a.indice%2?'ervas':'mina');
       emitir(a.p,bau?0xffd239:0x78fbdb,.57,19,2.25,true);
       dizer(bau?'Baú da enseada · +1 lingote':recurso+' +1');Era.som('premio');recursos();atualizarMissao();return
    }
    if(k==='guia'){
       B.mudar({conheceuNara:true});const c=Contratos.estado();
       const inicio=c.capitulo===0&&!c.ativos.some(v=>v.periodo==='saga');
       return abrir('Cartógrafa · '+tag,'Nara',`<p>${inicio?'O farol se apagou. Uma embarcação sem bandeira levou os mantimentos de Foosha. A taberneira viu tudo. Quer investigar?':'O losango dourado aponta seu destino. Toque no objetivo para virar a câmera. No mapa, marque o cais, a oficina ou as ruínas.'}</p>`+
        (inicio?acao('começar','Investigar o farol','destaque'):acao('diario','Conferir diário','destaque'))+acao('ajuda','Como jogar')+acao('sair','Explorar por conta própria'))
    }
    if(k==='correio'){
       const aceito=s.entrega3d;
       return abrir('Mensageiro · '+tag,'Ivo',s.entregaDia===dia()?'<p>O navio recebeu a carta. Amanhã teremos mais entregas.</p>':aceito?'<p>Leve a carta ao cais de '+E(Portos[aceito.ref]?.nome||'origem')+'.</p>'+(aceito.ref!==ref?link('navio.html?para='+E(aceito.ref),'Planejar retorno'):acao('marcar/porto','Marcar o cais')):'<p>Preciso que esta carta chegue às docas antes de a tripulação partir. Pago 320 Berris na entrega. Quer levar?</p>'+acao('carta','Aceitar entrega','destaque')+acao('sair','Depois'))
    }
    if(k==='medica')return abrir('Curandeira · '+tag,'Mina','<p>Com uma erva da trilha faço uma compressa. Ela restaura 120 HP. Traga duas para fabricar um tônico de viagem.</p>'+acao('curar','Tratar ferimentos','destaque')+acao('tonico','Fabricar tônico')+acao('marcar/torre','Onde procurar'))
    if(k==='porto')return abrir(tag,'Docas',(s.entrega3d?.ref===ref?acao('entregar','Entregar carta · 320 B','destaque'):'')+orientacao()+'<p>Você pode circular livremente nesta ilha. Ao zarpar, todos os passageiros ficam a bordo até a chegada.</p>'+link('navio.html','Explorar o navio','destaque')+link('aventura.html','Traçar rota')+link('mundo.html','Mar aberto')+acao('marcar/pesca','Pescar no píer'))
    if(k==='pesca')return abrir('Pesqueiro','O reflexo das escamas','<p>Os peixes-lanterna seguem a sombra das velas. Guarde a pesca para preparar atum na cozinha do navio.</p>'+acao('pescar','Lançar a linha','destaque')+link('navio.html#tripulacao','Cozinha'))
    if(k==='loja'){
       if(ref==='east-shells')Contratos.registrar('mercado');
       const valor=preco();
       return abrir('Mercadora · '+tag,a.nome,'<p>Compro o minério da ilha por '+valor+' Berris a unidade. O preço muda a cada dia conforme o porto.</p>'+link('loja.html','Armazém','destaque')+acao('vender','Vender 1 minério')+link('porto-livre.html','Lojas dos jogadores'))
    }
    if(k==='taverna'){
       if(ref==='east-foosha')Contratos.registrar('taverna');
       return abrir('Taberneira · '+tag,'Dora','<p>'+(ref==='east-foosha'?'Vi a vela negra além dos recifes. Os marinheiros estão famintos. Pesque no cais e grelhe o peixe na cozinha do navio.':'As patrulhas estão atrás de contrabandistas. No cais você encontra o jornal da frota.')+'</p>'+acao('marcar/pesca','Ir ao pesqueiro','destaque')+link('gazeta.html','Ler o jornal')+acao('diario','Missões'))
    }
    if(k==='forja')return abrir(tag,'Oficina','<p>Transforme dois minérios em um lingote. Use lingotes no navio para melhorar seu casco.</p>'+acao('fundir','Fundir lingote','destaque')+link('aventuras.html#oficio','Todas as receitas'))
    if(k==='lar')return abrir(tag,'Alojamento','<p>Use a rede para recuperar o descanso e 50 HP. O registro de casas e bases fica no Porto Livre.</p>'+acao('dormir','Descansar','destaque')+link('porto-livre.html','Propriedades'))
    if(k==='ruina'){
       if(ilha.zou)Contratos.registrar('baleia');if(ref==='paraiso-little-garden')Contratos.registrar('cauda');
       return abrir('Pedras antigas',a.nome,'<p>As inscrições avisam sobre uma fera que protege a passagem. Espere o círculo vermelho e apare o ataque antes do impacto.</p>'+acao('marcar/chefe','Procurar o guardião','destaque')+link('aventuras.html','Investigar pistas'))
    }
    abrir(tag,a.nome,'<p>'+E(local.locais.join(' · '))+'</p>'+link('aventuras.html','Investigar')+acao('mapa','Mapa da ilha'))
 }
 const preco=()=>80+(dia()+local.ordem*19)%46;
 function creditar(n){
    const ficha=Era.ler('ultimoPersonagem',{});if(ficha.nome!==Era.nome)throw Error('Reabra a ficha do capitão.');
    const pr=RpgSistemas.obterProgresso(ficha);pr.berris+=n;RpgSistemas.salvarProgresso(ficha,pr)
 }
 let pendente=false;
 menu.onclick=async e=>{
   const b=e.target.closest('[data-op]');if(!b||pendente)return;
   const [k,valor]=b.dataset.op.split('/'),s=B.estado(),r=s.recursos||{},v=B.vital(),agora=Date.now();
   const ok=t=>{fechar();dizer(t);Era.som('premio')},erro=t=>{fechar();dizer(t)};
   pendente=true;
   try{
     if(k==='sair')return fechar();
     if(k==='mapa')return mapa();
     if(k==='diario')return painel('tarefas');
     if(k==='marcar'){marcar(valor);return fechar()}
     if(k==='som'){localStorage.costaSom=localStorage.costaSom==='0'?'1':'0';if(localStorage.costaSom==='0')$('#musica-fundo').pause();else som();return painel('opcoes')}
     if(k==='zoom'){zoom=zoom===1?.74:zoom<1?1.33:1;return fechar()}
     if(k==='ajuda')return abrir('Aventura em terceira pessoa','Como jogar','<p>Ande com WASD, setas ou controle virtual. Arraste a tela para girar. Corra com Shift ou leve o controle até a borda. Pule com Espaço e interaja com E.</p><p>J ataca, Q apara, K esquiva, L libera o poder e F olha para o inimigo. Use os botões circulares no celular. O mapa abre com M e a mochila com I.</p>'+acao('sair','Entendi','destaque'))
     if(k==='começar'){
        const c=Contratos.estado();c.ativos=Contratos.ativos(c);
        if(c.ativos.length>=3)return erro('Conclua uma das três missões.');
        if(c.capitulo===0&&!c.ativos.some(o=>o.periodo==='saga')){c.ativos.unshift(Contratos.criar('saga','E',0));Contratos.salvar(c)}
        semFoco();if(foco)mirar(foco.p);return ok('Missão aceita · Um sinal no cais')
     }
     if(k==='voltar'||k==='resgate'){
        if(emDuelo())return erro('Termine o duelo primeiro.');
        if(k==='resgate'&&travado&&distancia(p,travado.p)<10)return erro('Afaste-se da luta antes de pedir resgate.');
        p.copy(pos(0,28));eixo=0;eu.y=eu.vy=0;
        if(k==='voltar'&&!v.hp)B.vida(Math.ceil(v.max*.32));
        invulneravel=tempo+4;salvar();return fechar()
     }
     if(k==='usar'){const msg=B.consumir(valor);barras();return ok(msg)}
     if(k==='carta'&&!s.entrega3d&&s.entregaDia!==dia()){
        B.mudar({entrega3d:{ref}});marcar('porto');return ok('Carta recebida. Leve-a ao cais.')
     }
     if(k==='entregar'&&s.entrega3d?.ref===ref&&distancia(p,sitio('porto').p)<3.3){
        B.mudar({entrega3d:null,entregaDia:dia(),guiaIlha:null});creditar(320);return ok('Entrega concluída · +320 B')
     }
     if(k==='dormir'){
        if(s.repousar>agora)return erro('Espere um minuto entre descansos.');
        B.vida(v.hp+50);B.mudar({descanso:100,repousar:agora+60000});return ok('Descanso restaurado.')
     }
     if(k==='pescar'){
        if(s.proximaPesca>agora)return erro('Aguarde '+Math.ceil((s.proximaPesca-agora)/1000)+' segundos.');
        r['Peixe-lanterna']=(r['Peixe-lanterna']||0)+1;B.mudar({recursos:r,proximaPesca:agora+12000});Contratos.registrar('pescar');return ok('Peixe-lanterna +1')
     }
     if(k==='vender'||k==='fundir'){
        const n=k==='vender'?1:2;if(!(r['Minério']>=n))return erro('Minério insuficiente.');
        r['Minério']-=n;B.mudar({recursos:r,materia:s.materia+Number(n===2)});
        if(n===1)creditar(preco());else Contratos.registrar('forja');
        return ok(n===1?'+'+preco()+' Berris':'Lingote +1')
     }
     if(k==='curar'||k==='tonico'){
        const n=k==='curar'?1:2;if(!(r.Ervas>=n))return erro('Ervas insuficientes.');
        if(n===1&&v.hp>=v.max)return erro('Sua vida já está cheia.');
        if(n===2&&!B.ganhar({nome:'Tônico da trilha',tipo:'medicinais',cura:180}))return erro('Mochila cheia.');
        if(n===1)B.vida(v.hp+120);r.Ervas-=n;B.mudar({recursos:r});return ok(n===1?'Compressa aplicada.':'Tônico guardado.')
     }
     await social(k,valor)
   }catch(err){erro(err.message)}finally{pendente=false}
 };

 atualizarMissao();barras();requestAnimationFrame(quadro);
})();
