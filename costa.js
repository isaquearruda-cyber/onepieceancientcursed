// Ilha jogável. A posição é local a cada porto e cada capitão.
(async()=>{
 const $=q=>document.querySelector(q), T=window.THREE, B=Bordo, ref=Rumos.atual(), local=Portos[ref], E=Era.escapar;
 if(!Era.nome){location.replace('index.html');return}
 if(B.ler())return;
 const canvas=$('#jogo'),livro=$('#livro'),mundo=$('#paisagem'),menu=$('#livro section');
 let qualidade=Number(localStorage.onda_grafico||(localStorage.onda_leve==='1'?'0':matchMedia('(pointer:coarse)').matches?'1':'2'));
 if(!Number.isInteger(qualidade)||qualidade<0||qualidade>3)qualidade=1;
 let render,oficial,horaAtual=15;
 const entrada=$('#chegando');
 function falhou(){
    $('#falha').hidden=false;
    if(oficial||!window.CampanhaUnity?.classico){
       $('#falha h2').textContent='Não foi possível abrir o Unity';
       $('#falha p').textContent='Confira a conexão e a aceleração gráfica do navegador.';
       const opcao=new URL(location.href);opcao.searchParams.set('classico','1');
       $('#falha a').href=opcao.href;$('#falha a').textContent='Usar modo de compatibilidade';
    }
 }
 if(CampanhaUnity.classico){
   try{render=new T.WebGLRenderer({canvas,antialias:qualidade>0,powerPreference:qualidade>=2?'high-performance':'default',alpha:false})}
   catch{falhou();return}
 }else{
   entrada.querySelector('h1').textContent=local.nome;
   mundo.classList.add('abrindo-unity');
   const texto=entrada.querySelector('small');
   try{
      oficial=await CampanhaUnity.abrir(canvas,ref,msg=>texto.textContent=msg,()=>{
         mundo.classList.remove('abrindo-unity');mundo.dataset.pronto='sim'
      },falhou);
   }catch{falhou();return}
   if(B.ler()){location.replace('navio.html');return}
   render={shadowMap:{},render:(s,c)=>oficial.desenhar(s,c,{p,tempo,interior:true,qualidade})};
 }
 const gl=oficial?canvas.getContext('webgl2'):render.getContext(),debug=gl.getExtension('WEBGL_debug_renderer_info');
 const software=debug&&/swiftshader|llvmpipe|software/i.test(gl.getParameter(debug.UNMASKED_RENDERER_WEBGL));
 if(software&&localStorage.onda_grafico==null)qualidade=0;
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();setTimeout(()=>{if(gl.isContextLost())$('#falha').hidden=false},2400)});
 canvas.addEventListener('webglcontextrestored',()=>{$('#falha').hidden=true;primeiro=true;tamanho()});
 const cena=new T.Scene(),camera=new T.PerspectiveCamera(53,1,.055,470);
 const {sin,cos,hypot,min,max,atan2,PI}=Math,limite=(v,a,b)=>max(a,min(v,b));
 const vec=(...a)=>new T.Vector3(...a);
 const distancia=(p,q)=>hypot(p.x-q.x,p.z-q.z);
 const caminho=new URLSearchParams(location.search);
 let escalaRender=1,quadros=0,intervalo=0;
 function adaptar(ms){
    if(ms>420||ms<=0)return;
    intervalo+=ms;quadros++;
    if(intervalo<2500)return;
    const media=intervalo/quadros;intervalo=quadros=0;
    const nova=limite(escalaRender+(media>26?-.065:media<19?.035:0),software?.76:.78,1);
    if(Math.abs(nova-escalaRender)>.005){escalaRender=nova;tamanho()}
 }
 function tamanho(){
   camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<.82?62:54;camera.updateProjectionMatrix();
   if(oficial)return;
   render.setPixelRatio(escalaRender*min(software?(qualidade?.96:.77):2,[.85,1.14,1.42,1.8][qualidade],max(qualidade>=2?1.14:1,devicePixelRatio),Math.sqrt((qualidade===3?3900000:2450000)/(innerWidth*innerHeight))));
   render.setSize(innerWidth,innerHeight,false)
 }
 addEventListener('resize',tamanho);tamanho();
 const ilha=CostaArte.criar(cena,camera,render,ref,qualidade);
 const base=oficial&&new Set(cena.children);
 const desenhar=oficial?()=>oficial.desenhar(cena,camera,{base,p,tempo,hora:horaAtual,qualidade,
    risco:monstros.find(m=>m.aviso.visible)?.aviso}):LenteCosta(render,cena,camera,qualidade);
 const pos=(x,z)=>vec(x,ilha.altura(x,z),z);
 const estado=B.estado(),viagem=caminho.has('chegada'),volta=estado.costa?.ref===ref&&estado.costa;
 if(viagem)history.replaceState(null,'',location.pathname);
 const partida=viagem?pos(43,22):volta?pos(volta.x,volta.z):pos(.32,26.3);
 const setor=limite(Number.parseInt(caminho.get('setor'),10)||0,0,3);
 const segredo=[...(estado.ilhas||[]),...(estado.atol?[{id:0,nome:'Atol de Vidro'}]:[])].find(v=>String(v.id)===caminho.get('extra'));
 const travessia=segredo&&{nome:segredo.nome+' · '+['Cova de cristal','Palmeiral','Farol','Recife'][setor],gruta:true,extra:segredo.id,setor};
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
 function limpar(){eu.fila=null;carregou=-1;teclas.clear();direcao.x=direcao.y=0;arraste.id=-1;$('#controle i').style.transform='';corrida=false}
 function abrir(tag,titulo,conteudo){
    limpar();$('#livro small').textContent=tag;menu.innerHTML='<h2>'+E(titulo)+'</h2>'+conteudo;
    if(!livro.open)livro.showModal();livro.scrollTop=0
 }
 const fechar=()=>livro.close();
 $('#fechar').onclick=fechar;livro.addEventListener('close',()=>{barras();atualizarTrilha();atualizarMissao()});
 const acao=(k,t,cl='')=>`<button class="${cl}" data-op="${E(k)}">${E(t)}</button>`;
 const link=(url,t,cl='')=>`<a class="${cl}" href="${E(url)}">${E(t)}</a>`;
 const sombraGeo=new T.PlaneGeometry(2.62,2.62);
 const sombraMat=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3,
   vertexShader:'varying vec2 xy; void main(){xy=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'varying vec2 xy; void main(){float r=dot(xy,xy);gl_FragColor=vec4(.039,.021,.086,.46*exp(-3.9*r)*(1.-smoothstep(.52,1.,r)));}'});

 function sombra(r){
    const m=new T.Mesh(sombraGeo,sombraMat);m.rotation.x=-PI/2;m.scale.set(r,r*.71,1);cena.add(m);return m
 }
 function placa(p,nome,h,classe=''){
    const el=document.createElement('span');el.textContent=nome;el.className=classe;tela.append(el);
    const o={p,nome,h,el,classe};marcas.push(o);return o
 }
 function modelo(p,conf,perfil,nome,principal=false){
   const equipamento=principal?Era.inventario():Equipagem.observar(conf);
   const b=CostaArte.estilizar(Estaleiro.criar(Estaleiro.limpar(conf),equipamento,perfil),!principal,qualidade);
   const vinculo=oficial&&CampanhaUnity.registrar(b,conf,perfil);
   const o=b.raiz;o.scale.multiplyScalar(.474);o.position.copy(p);cena.add(o);
   const ator={o,b,local:!principal&&!nome,p:o.position,h:b.altura*1.98,tam:b.altura,sombra:sombra(.54*b.altura),vel:vec(),fase:0,y:0,vy:0,atacou:-4,guarda:-3,esquiva:-2,tomou:-5,pausa:0};
   if(vinculo)vinculo.ator=ator;
   if(nome)ator.placa=placa(ator.p,nome,ator.h+.33,'aliado');
   criados.push(ator);return ator
 }
 const eu=modelo(partida,Estaleiro.aparencia(),Linhagens.atual(),'',true),p=eu.p;
 eu.o.rotation.y=PI+eixo;
 const cameraAlvo=vec(),camPos=vec(),traco=Movimento.efeitos(cena);
 let enquadrar=0,ombro=0,anguloLuta=0,afastamento=1,piso=null,distanciaLivre=null;
 const inercia=new T.Vector2();
 let azimute=null,inclinacao=null;
 function atualizarCamera(dt){
    const suave=1-Math.exp(-11*dt);
    afastamento+=(zoom*(1+max(0,eu.vel.length()-4.36)*.012)-afastamento)*suave;
    const altura=limite(eu.h,.94,3.6);
    const perto=travado&&distancia(travado.p,p)<9;
    enquadrar+=(Number(!!(perto&&travado.chefe))-enquadrar)*suave;
    const r=afastamento*((camera.aspect<.8?(oficial?2.65:4.35):3.05)*altura+1.12*enquadrar);
    const fov=(camera.aspect<.82?62:51)+10*enquadrar;
    if(Math.abs(camera.fov-fov)>.08){camera.fov=fov;camera.updateProjectionMatrix()}
    ombro+=((perto?1:0)-ombro)*min(1,dt*6);
    // Abrir o ângulo quando o rival fica encoberto pelas costas do capitão.
    const alinhado=perto?limite((4.6-distancia(p,travado.p))*.47,0,1):0;
    anguloLuta+=(alinhado-anguloLuta)*min(1,dt*4);
    // O controle já orienta o movimento neste quadro. A câmera absorve ruído
    // do ponteiro e acompanha o corpo com uma pequena folga ao frear.
    const resposta=Era.mov?1-Math.exp(-43*dt):1;
    azimute=azimute===null||!Era.mov?eixo:virar(azimute,eixo,resposta);
    inclinacao=inclinacao===null?elevacao:inclinacao+(elevacao-inclinacao)*resposta;
    const yaw=azimute+min(.82,camera.aspect*.83)*anguloLuta;
    const chao=p.y-eu.y;
    piso=piso===null||Math.abs(chao-piso)>1.7?chao:piso+(chao-piso)*suave;
    const y=piso+eu.y*.69+altura*(.668+.09*ombro);
    const lado=ombro*altura*min(.57,camera.aspect*.49);
    const arrasto=Era.mov&&!perto ? .034 : 0;
    const k=1-Math.exp(-8.5*dt);
    inercia.x+=(-eu.vel.x*arrasto-inercia.x)*k;
    inercia.y+=(-eu.vel.z*arrasto-inercia.y)*k;
    const offsetX=lado*cos(yaw)+inercia.x,offsetZ=-lado*sin(yaw)+inercia.y;
    cameraAlvo.set(p.x+offsetX,y,p.z+offsetZ);
    const dx=sin(yaw)*cos(inclinacao),dz=cos(yaw)*cos(inclinacao);
    let distCam=r;
    const invX=1/(dx||1e-9),invZ=1/(dz||1e-9),dir2=dx*dx+dz*dz;
    // Entrada e saída exatas do raio da câmera nas caixas e troncos.
    // O ponto de contato não salta de um passo de amostragem para o outro.
    for(const a of ilha.obst){
      if(a.morto||Math.abs(p.x-a.x)>r+max(9,a.w||a.r)||Math.abs(p.z-a.z)>r+max(9,a.d||a.r))continue;
      const x=a.x-cameraAlvo.x,z=a.z-cameraAlvo.z;
      let inicio,fim;
      if(a.w){
         const w=a.w+.35,h=a.d+.35;
         const tx=(x-w)*invX,tx2=(x+w)*invX,tz=(z-h)*invZ,tz2=(z+h)*invZ;
         inicio=max(min(tx,tx2),min(tz,tz2));
         fim=min(max(tx,tx2),max(tz,tz2));
      }else{
         const proj=x*dx+z*dz,cruz=x*dz-z*dx;
         // A copa e as bifurcações se estendem além da colisão do tronco.
         const raio=oficial&&a.copa&&proj>1.6?max(a.r+.27,min(2.65,.35*a.copa,proj*.55)):a.r+.27;
         const delta=dir2*raio**2-cruz*cruz;
         if(delta<0)continue;
         const raiz=Math.sqrt(delta);
         inicio=(proj-raiz)/dir2;fim=(proj+raiz)/dir2
      }
      if(inicio<=fim&&fim>=.54)distCam=min(distCam,max(.64,inicio-.226))
    }
    // Recuo suave ao sair de trás de uma árvore ou da soleira de uma casa.
    distanciaLivre=distanciaLivre===null?distCam:min(distCam,distanciaLivre+(distCam-distanciaLivre)*suave);
    distCam=distanciaLivre;
    camPos.set(cameraAlvo.x+dx*distCam,y+sin(inclinacao)*distCam,cameraAlvo.z+dz*distCam);
    for(let j=1;j<=8;j++){
       const f=j/8,solo=ilha.altura(cameraAlvo.x+dx*distCam*f,cameraAlvo.z+dz*distCam*f);
       camPos.y=max(camPos.y,y+(solo+.33-y)/f)
    }
    camPos.y+=ombro*altura*.43;
    cameraAlvo.y+=enquadrar*.76;
    if(Era.mov&&tremor>0){
      const pulso=tremor*tremor;
      camPos.x+=.039*pulso*sin(tempo*119);camPos.y+=.027*pulso*cos(tempo*93);
      camPos.addScaledVector(cameraAlvo.clone().sub(camPos),.017*pulso);
      tremor=max(0,tremor-dt*7.8)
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
 function animar(a,dt,t,solo){
    const {b,o,p:q}=a,m=b.medidas,vel=a.vel.length(),suave=1-Math.exp(-13*dt);
    a.ritmo??=0;a.ritmo+=(min(1,vel/2.55)-a.ritmo)*suave;
    const naSela=a===eu&&montado;
    const chao=solo??ilha.altura(q.x,q.z);
    const v=naSela?0:a.ritmo,passada=sin(a.fase),correndo=limite((vel-4)/4,0,1);
    const curva=b.mare?0:sin(PI*limite((t-a.atacou)/(a.pesado?.59:.415),0,1));
    a.defesaVisual=(a.defesaVisual||0)+(Number(a.guarda>t)-(a.defesaVisual||0))*(1-Math.exp(-dt*22));
    const ataque=curva*curva,def=b.mare?0:a.defesaVisual;
    const rolar=limite((t-a.esquiva)/.44,0,1),dobra=sin(rolar*PI);
    const saltando=sin(min(1,a.y*1.41)*PI*.5)**2,respira=Era.mov?sin(t*2.8)*.017:0;
    const pouso=Movimento.aterrissar(t-(a.pouso??-1));
    const inicio=a.fase;
    a.fase+=dt*Movimento.ritmo(b,vel)*(1-.75*saltando)*(1-.78*dobra);
    if(a===eu&&!naSela&&!a.y&&vel>2&&dobra<.1&&Math.floor(a.fase/PI)>Math.floor(inicio/PI)){
      if(vel>6)emitir(p,0xffe6be,.08,4,1.55);
      Era.som('passo')
    }
    const sinal=a.inverter?-1:1;
    o.rotation.x=dobra*.381+v*.022+correndo*.057+pouso*.084;
    b.tronco.position.y=b.base+respira+v*(.034-.071*Math.abs(passada))-dobra*.197-pouso*.118;
    b.tronco.rotation.y=-passada*.167*v-ataque*.94*sinal;
    b.tronco.rotation.z=sin(limite(t-a.tomou,0,.33)*9.52)*.23-ataque*.172*sinal+v*.03*passada;
    b.cabeca.rotation.y=passada*.12*v+ataque*.51*sinal;
    b.cabeca.rotation.x=-v*.12-correndo*.081+(Era.mov?.029*cos(t*1.87):0);
    b.echarpe.rotation.x=-(.32+v*.69);b.echarpe.rotation.y=Era.mov?sin(t*6)*(.09+v*.35):0;
    b.cauda.rotation.x=.045+v*.478+saltando*.23;
    for(const [i,k] of [[0,-1],[1,1]]){
       const passo=passada*k*v,fase=cos(a.fase)*k;
       b.capas[i].rotation.x=(.18*max(0,passo)+.068*max(0,-passo))+(Era.mov?.028*sin(t*4+i):0);
       b.capas[i].rotation.y=k*(.046+.17*v+.09*passo);
       if(b.asas[i])b.asas[i].rotation.y=k*(.33+.23*sin(t*3)+v*.31);
       if(b.mare)continue;
       const joelho=max(0,-fase)*(.87+correndo*.41)*v+.077+pouso*.52+saltando*.72;
       b.pernas[i].rotation.x=passo*(.61+.19*correndo)-joelho*.49+saltando*(i?-.46:.21)-dobra*.46;
       b.joelhos[i].rotation.x=joelho+dobra*.86;
       b.bracos[i].rotation.x=-passo*(.69+correndo*.23)+v*.27-.12-(i?.53:1.84)*ataque-def*1.01+saltando*.146;
       b.bracos[i].rotation.z=k*(m.abertura+saltando*.64+ataque*.29);
       b.cotovelos[i].rotation.x=-(v*(.67+.4*correndo)+.13+def*.53);
    }
    if(Era.mov){
      const relogio=t+(a.fuso??=a===eu?0:Math.abs(q.x*2.49+q.z*3.15)%4.2);
      for(const o of b.olhos)o.scale.y=.095+.905*min(1,Math.abs(relogio%4.2-2.2)*14);
      for(const [m,ang] of b.mechas)m.rotation.z=ang+sin(t*6)*(.04+v*.07)
    }
    if(b.mare){
       const perto=a===eu&&!sala.ativo&&travado?.o?.visible&&distancia(q,travado.p)<6;
       const alerta=!!(perto||t-a.atacou<1.32||a.guarda>t||a===eu&&carregou>=0);
       a.pronto=(a.pronto||0)+(Number(alerta)-(a.pronto||0))*suave;
       const delta=o.rotation.y-(a.giro??o.rotation.y);a.giro=o.rotation.y;
       const giro=limite(atan2(sin(delta),cos(delta))/max(.002,dt*9),-1,1);
       a.inclinar=(a.inclinar||0)+(giro*v-(a.inclinar||0))*suave;
       o.rotation.x=.16*dobra;
       b.tronco.position.y=b.base+respira;
       Movimento.passos(b,a.fase,v,vel,a.vel.x,a.vel.z,o.rotation.y,{
         terreno:solo==null&&!naSela&&(a===eu||distancia(p,q)<10)?ilha.altura:null,chao,
         dt,salto:saltando,pouso,esquiva:dobra,curvaGiro:a.inclinar,inclinacao:b.tronco.rotation.z,pronto:a.pronto,tempo:Era.mov?t:0
       });
       const cargaVisual=a===eu&&carregou>=0?limite((tempo-carregou)*6.7,0,1):0;
       Movimento.pose(b,t,a.defesaVisual,cargaVisual);
       if(a!==eu&&solo==null&&a.local&&Era.mov){
         const angulo=atan2(p.x-q.x,p.z-q.z)-o.rotation.y;
         const distanciaAlvo=distancia(q,p);
         const interesse=limite((5.3-distanciaAlvo)*.417,0,1)*limite((cos(angulo)+.52)*1.94,0,1);
         const alvo=atan2(sin(angulo),cos(angulo));
         a.olhar=(a.olhar||0)+(limite(alvo,-.68,.68)*interesse-(a.olhar||0))*(-Math.expm1(-dt*7));
         b.cabeca.rotation.y+=a.olhar+.075*sin(t*1.24+a.fuso)*(1-interesse);
         b.cabeca.rotation.x+=limite((a.h-eu.h)*.41,-.24,.24)*interesse+.023*sin(t*2.23+a.fuso)
       }
    }
    b.mover?.(Era.mov?t:0,Era.mov?a.inclinar:0);
    q.y=chao+a.y;a.sombra.position.set(q.x,chao+.055,q.z);
    if(solo!=null)return;
    a.sombra.rotation.x=-PI/2+atan2(ilha.altura(q.x,q.z-.28)-ilha.altura(q.x,q.z+.28),.56);
    a.sombra.rotation.y=atan2(ilha.altura(q.x-.28,q.z)-ilha.altura(q.x+.28,q.z),.56)
 }
 function reg(k,nome,x,z,tipo='local',h=1.25){
   const q=pos(x,z),v={chave:k,p:q,nome,tipo,placa:placa(q,nome,h)};
   destinos.push(v);return v
 }
 const bairro=Regioes.cotidiano(local.id);
 const lugares=ilha.selva?[['taverna','Acampamento',-5,7],['loja','Explorador',5,7],['torre','Cratera',-16,-24]]:[['taverna','Taverna da Enseada',-8.54,9.45],['loja','Mercado',9,7.39],['torre','Moinho',-15.9,-18]];
 lugares.push(['porto','Embarcar',37,22],['ruina','Arco das ruínas',0,-38],['forja','Oficina',8.8,-7.52],['lar','Alojamento',-9,-5.72],['pesca','Pesqueiro',48,22]);
 for(const [k,n,x,z] of lugares)reg(k,k==='torre'?bairro.portas[4]:n,x,z);
 const roteiro=Regioes.ler(local.id);
 const enderecos=['taverna','loja','lar','forja'];
 const residencias=['Biblioteca','Enfermaria','Casa do navegador','Guilda de artesãos','Cozinha','Bazar','Oficina de Cartas'];
 for(const [i,porta] of ilha.portas.entries()){
   const a=i<4?sitio(enderecos[i]):reg('casa'+i,residencias[i-4],porta.x,porta.z);
   a.p.copy(pos(porta.x,porta.z));a.predio=i;
   a.servico=['Falar com a taberneira','Negociar','Descansar','Forjar equipamento'][i]||'Examinar o balcão';
   a.nome=a.placa.el.textContent=a.placa.nome=bairro.portas[i]||a.nome
 }
 const exploracao=ilha.marcos.map(({x,z,nome},i)=>{
   const a=reg('rota'+i,nome,x,z,'rota',2.7);
   a.gruta=i===2;a.numero=i;
   a.luz=new T.Mesh(new T.OctahedronGeometry(.35),new T.MeshBasicMaterial({color:0xffd971}));
   a.luz.position.copy(a.p);a.luz.scale.y=1.64;cena.add(a.luz);return a
 });
 const sala=Interiores({T,render,animar,usar:$('#usar'),dizer,dominio:()=>local.ordem,
    ator:()=>{const a=modelo(vec(),Estaleiro.aparencia(),Linhagens.atual(),'',true);criados.pop();return a},
    atendente:i=>{
      const oficio=['Cozinheira','Feirante','Oficial','Ferreiro','Arquivista','Socorrista'][i]||'Atendente';
      const a=modelo(vec(),Mare.figurino(oficio,i,local.id),Linhagens.ler(bairro.raca(i)));
      criados.pop();return a
    },
    servico:a=>{
      if(a.extra!=null)return dizer(Expedicao.esconderijo(a));
      if(a.gruta)return dizer(Expedicao.tesouro(ref));
      if(a.predio>=4)return balcao(a);
      interagir(a,true)
    },
    voltar:()=>{limpar();eixo=orientacaoAntes;perto=null;atualizarMissao();salvar()}
 });
 let orientacaoAntes=0;
 const proxima=()=>exploracao.find(a=>!Expedicao.registro(ref).visitados.includes(a.numero))||exploracao[2];
 function dentro(a){
   if(invasao()||emDuelo())return dizer('Conclua a luta em grupo primeiro.');
   if(eu.y||monstros.some(m=>m.o.visible&&m.irritado&&distancia(p,m.p)<6))return dizer('Pouse e saia de combate antes de entrar.');
   limpar();salvar();orientacaoAntes=eixo;eixo=0;carregou=-1;alvoFixo=null;
   sala.entrar(a)
 }
 function balcao(a){
    const s=B.estado(),r=Expedicao.registro(ref);
    if(a.predio===4)return abrir('Memórias do porto',a.nome,'<p>'+E(local.tipo)+' · '+E(roteiro.locais.join(' → '))+'</p><p>Descobertas '+r.visitados.length+'/3. Os cofres da 5ª, 15ª, 30ª e 52ª regiões distintas guardam armas lendárias.</p>'+acao('rumo','Marcar próximo local'));
    if(a.predio===5)return abrir('Enfermaria',a.nome,'<p>Use uma erva para aliviar o ferimento e recuperar 120 HP.</p>'+acao('curar','Aplicar compressa')+acao('tonico','Preparar tônico · 2 ervas'));
    if(a.predio===6)return abrir('Navegação',a.nome,'<p>'+E(local.mar)+' · '+E(local.tipo)+'</p>'+acao('rumo','Guiar expedição')+link('aventura.html','Atlas'));
    if(a.predio===9)return abrir('Comércio',a.nome,link('loja.html','Mercado')+link('porto-livre.html','Lojas da frota'));
    return bancada()
 }
 function bancada(){
   const s=B.estado(),r=s.recursos||{};
   abrir('Trabalho de precisão · '+(s.oficio||0)+' XP','Oficina', '<p>'+s.materia+' lingotes · '+E(Object.entries(r).filter(e=>e[1]>0).map(([k,n])=>n+' '+k).join(' · '))+'</p>'+
     acao('fundir','Fundir lingote · 2 minérios')+Object.entries(Expedicao.receitas).map(([id,[nome,ing,desc]])=>'<p>'+E(desc)+'</p>'+acao('criar/'+id,nome+' · '+Object.entries(ing).map(([k,n])=>n+' '+k).join(' + '))).join(''))
 }
 function percorrer(){
   for(const a of exploracao){
     a.luz.position.y=a.p.y+1.54+(Era.mov?.15*sin(tempo*2+a.numero):0);a.luz.rotation.y=tempo;
     const d=distancia(a.p,p);
     if(d>4)a.presente=false;
     if(d<2.18&&!a.presente){
        a.presente=true;
        const nova=Expedicao.descobrir(ref,a.numero);
        a.visto=true;
        if(nova){
           emitir(a.p,0xffda73,1,24,3);Era.som('premio');
           dizer(a.nome+' · '+Expedicao.registro(ref).visitados.length+'/3 descobertas · E para investigar')
        }
        if(foco===a)marcar(proxima().chave,false);else atualizarMissao()
     }
     a.luz.material.color.set(a.visto?0x4deed1:0xffcc56)
   }
 }
 for(const a of exploracao)a.visto=Expedicao.registro(ref).visitados.includes(a.numero);
 function decisao(){
   const r=Expedicao.registro(ref);
   if(r.destino)return dizer('A vila lembra de sua escolha · '+r.destino);
   abrir('Crise no porto','O último carregamento','<p>O remédio da enfermaria e o pagamento dos saqueadores estão no mesmo barco. O que fazer? A decisão fica registrada nesta ilha.</p>'+
     acao('vila/abrigo','Devolver os remédios · cura gratuita na vila')+acao('vila/pacto','Negociar com os saqueadores · minério mais valioso')+acao('vila/saque','Tomar a carga · 3 lingotes e caçadores mais fortes')+acao('vila/abandono','Abandonar o porto · patrulhas hostis'))
 }

 const aldeoes=[['Nara','guia',-1.4,20],['Ivo','correio',3.6,4.5],['Mina','medica',-5,-4]];
 for(const [i,[nome,k,x,z]] of aldeoes.entries()){
    const a=modelo(pos(x,z),Mare.figurino(k),Linhagens.ler('Humano'));
    const v=reg(k,nome,x,z,'pessoa',2.17);v.ator=a;v.p=v.placa.p=a.p;a.o.rotation.y=i===0?.29:-.16
 }
 const ouro=0xf7bc42,caixa=0x844536;
 function objeto(pai,tipo,c,...val){return ilha.solto(pai,tipo,c,...val)}
 function adicionarTesouro(i,x,z){
    const chave='achado'+i;
    const grupo=new T.Group();grupo.position.copy(pos(x,z));cena.add(grupo);
    const bau=i<3;
    grupo.add(Paisagem.achado(bau?'bau':i%2?'erva':'minerio'));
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
 // O círculo acompanha o relevo. O segundo contorno alcança a borda no
 // mesmo quadro em que se testa o ataque, mesmo num declive.
 function areaDeRisco(){
   const g=new T.RingGeometry(.001,1,64,10);
   const mat=new T.ShaderMaterial({
      uniforms:{tinta:{value:new T.Color()},progresso:{value:0}},
      transparent:true,side:T.DoubleSide,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,
      vertexShader:'varying vec2 p;void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:`varying vec2 p;uniform vec3 tinta;uniform float progresso;
        void main(){
          float r=length(p);
          float aviso=smoothstep(.944,.972,r);
          float frente=1.-smoothstep(.007,.024,abs(r-progresso));
          float tick=smoothstep(.86,.92,r)*smoothstep(.963,.997,cos(32.*atan(p.y,p.x)));
          vec3 c=mix(tinta,vec3(1.,.9,.55),.22*progresso+.44*frente);
          float cheio=1.-smoothstep(progresso-.04,progresso,r);
          gl_FragColor=vec4(c,.068+max(max(aviso*.84,tick*.75),.117*cheio+.64*frente));
          #include <colorspace_fragment>
        }`
   });
   const area=new T.Mesh(g,mat);area.visible=false;area.rotation.x=-PI/2;area.frustumCulled=false;
   cena.add(area);return area
 }
 function prepararArea(m){
   const a=m.aviso,v=a.geometry.attributes.position;
   a.position.y=ilha.altura(a.position.x,a.position.z);
   a.scale.set(m.raio,m.raio,1);
   for(let i=0;i<v.count;i++){
     const x=a.position.x+v.getX(i)*m.raio,z=a.position.z-v.getY(i)*m.raio;
     v.setZ(i,ilha.altura(x,z)-a.position.y+.096)
   }
   v.needsUpdate=true;a.material.uniforms.tinta.value.setHex(m.corGolpe);
   a.material.uniforms.progresso.value=0;
   m.inicioAviso=tempo;a.visible=true
 }
 // Feras do campo. O aviso no solo antecipa o alcance do ataque.
 function fera(nome,x,z,tam,chefe=false,mansa=false){
   const o=new T.Group();
   o.position.copy(pos(x,z));o.scale.setScalar(tam);cena.add(o);
   const regional=!mansa&&(chefe||fauna)&&Guardioes.criar(T,o,chefe?roteiro.estilo:fauna[0],local.id,objeto);
   const corpo=regional||Fauna.criar(mansa?'montaria':ilha.neve?'lobo':'javali',o);
   if(oficial&&corpo.mesh?.skeleton)CampanhaUnity.registrar(corpo);
   if(mansa)return {o,corpo};
   const ciclo=({ave:['rasgo','queda','onda'],escorpiao:['queda','rasgo','rasgo','onda'],
      serpente:['onda','queda','rasgo'],saurio:['rasgo','onda','rasgo','queda'],
      colosso:['onda','rasgo','queda','queda']})[corpo?.familia]||['rasgo','queda','onda'];
   const saude=chefe?480+local.ordem*38:96+local.ordem*4,aviso=areaDeRisco();
   const m={nome,corpo,ciclo,postura:100,padrao:0,repeticoes:0,origem:o.position.clone(),o,p:o.position,tam,chefe,saude,hp:saude,aviso,placa:placa(o.position,nome,1.84*tam,'hostil'),fase:0,impacto:-1,preparo:0,espera:0,sombra:sombra(tam*.77)};
   monstros.push(m);return m
 }
 const fauna=({
   baratie:['farol','Ave saqueadora'], 'little-garden':['ossos','Sáurio jovem'],
   'fishman-island':['coral','Serpente dos recifes'],sabaody:['mangue','Serpente do mangue'],
   alabasta:['deserto','Escorpião das dunas'], 'whisky-peak':['cacto','Escorpião das pedras'],
   egghead:['forte','Autômato de patrulha'],'punk-hazard':['fabrica','Escorpião de laboratório'],
   'angel-island':['nuvem','Ave das nuvens'],weatheria:['balao','Ave do vento'],torino:['farol','Ave do vale'],
   'ninho-reis':['canal','Serpente marinha'],'amazon-lily':['coral','Serpente da mata']
 })[local.id];
 const chefe=fera(roteiro.chefe,0,-47,2.4,true);
 for(const [x,z] of ilha.feras)fera(fauna?.[1]||(ilha.neve?'Lobo da neve':'Javali das colinas'),x,z,fauna?.82:1.02);
 const trilhas=Trilhas.iniciar({abrir,acao,fechar,link,dizer,marcar,sitio,ref,local,efeito:()=>emitir(p,0xffe38e,1,24,3,true),perto:k=>distancia(p,sitio(k).p)<3.2});
 const artefatos=[];
 for(const [i,x,z] of [[3,-5,31],[4,2.41,-12.5]]){
    const g=new T.Group();g.position.copy(pos(x,z));cena.add(g);
    const a=reg(i===3?'cofre':'fruto',i===3?'Escavar tesouro':'Fruta misteriosa',x,z,'descoberta',2.4);
    a.objeto=g;a.indice=i;artefatos.push(a);
    if(i===3){
       for(const k of [-1,1])objeto(g,'bloco',0xffb03b,0,.13,0,.96,.11,.15).rotation.y=k*.8
    }else{
       objeto(g,'poste',0x6d6c7a,0,.49,0,.39,.96,.37);
       for(let j=0;j<8;j++)objeto(g,'bola',j%2?0xbba3fd:0x9853bd,.157*sin(j*.786),1.26,.157*cos(j*.786),.179,.291,.169);
       objeto(g,'poste',0x7c412e,.037,1.599,0,.046,.251,.037).rotation.z=-.54;
       objeto(g,'bola',0x7fd245,.14,1.67,0,.152,.072,.054)
    }
 }
 let aliado=null,qualAliado=null,montaria=null,montado=false,ultimaCura=0,aventura=trilhas.estado();
 function atualizarTrilha(){
    aventura=trilhas.estado();
    for(const a of artefatos){
       const i=a.indice;
       a.oculto=i===4?!!(aventura.fruta||B.estado().fruta):i===3?aventura.tesouro||aventura.pistas.length<3:false;
       a.objeto.visible=!a.oculto;a.placa.off=a.oculto
    }
    if(qualAliado!==aventura.aliado){
      if(aliado){
         if(aliado.b)removerPiloto(aliado);
         else{aliado.ave?.liberar();cena.remove(aliado.o)}
         aliado=null
      }
      qualAliado=aventura.aliado;
      if(qualAliado===0){
         const o=new T.Group();cena.add(o);
         aliado={o,p:o.position,ave:Fauna.criar('gaivota',o)};o.position.copy(p);
         if(oficial)CampanhaUnity.registrar(aliado.ave)
      }else if(qualAliado){
         const [nome,k]=aldeoes[qualAliado-1];
         aliado=modelo(p.clone().add(vec(1,0,0)),Mare.figurino(k),Linhagens.ler('Humano'),nome+' · aliado')
      }
    }
 }
 function acompanhar(dt){
    montado=!!aventura.montado&&!emDuelo()&&!emSala()&&tempo-eu.atacou>.71&&tempo-eu.esquiva>.6;
    if(montado&&!montaria)montaria=fera('Javali manso',0,0,1.08*limite(eu.tam,.83,1.52),false,true);
    if(montaria){
       const a=montaria;a.o.visible=montado;
       if(montado){
          a.o.position.copy(p);a.o.rotation.y=eu.o.rotation.y;
          a.corpo.animar(tempo,0,0,false,eu.vel.length()/a.o.scale.x,dt);
          const b=eu.b;
          const assento=1.415+a.corpo.desnivel();
          p.y+=assento*a.o.scale.y-(b.juntas?.Pelvis.position.y??b.medidas.base)*eu.o.scale.y+.063;
          b.tronco.rotation.x=.083+.138*eu.ritmo;
          b.tronco.rotation.z+=.037*eu.ritmo*sin(eu.fase);
          b.cabeca.rotation.x=-.069;
          eu.b.pernas.forEach((perna,i)=>{
            perna.rotation.set(-1.069,0,(i?1:-1)*.54);
            eu.b.joelhos[i].rotation.x=1.17;
            if(b.mare)b.juntas[i?'FootL':'FootR'].rotation.set(-.11,0,0);
            b.bracos[i].rotation.set(-.33,0,(i?1:-1)*.274);
            b.cotovelos[i].rotation.set(-.85+.05*sin(tempo*5.2),0,(i?1:-1)*-.32)
          })
       }
    }
    if(!aliado)return;
    const q=aliado.p,angulo=eu.o.rotation.y;
    const x=p.x-1.57*sin(angulo)+cos(angulo),z=p.z-1.57*cos(angulo)-sin(angulo);
    if(aliado.ave){
       q.lerp(vec(x,p.y+2.3+.152*sin(tempo*2),z),1-Math.exp(-6*dt));aliado.o.rotation.y=angulo;
       aliado.ave.animar(Era.mov?tempo:0);return
    }
    if(distancia(p,q)>12)q.copy(p);
    aliado.vel.set(x-q.x,0,z-q.z).multiplyScalar(4).clampLength(0,10);
    if(aliado.vel.length()>.26)aliado.o.rotation.y=virar(aliado.o.rotation.y,atan2(x-q.x,z-q.z),dt*9);
    andar(aliado,aliado.vel.x*dt,aliado.vel.z*dt);
    if(qualAliado===3&&!travado&&!emDuelo()&&tempo-ultimaCura>12&&B.vital().hp>0){
       ultimaCura=tempo;B.vida(B.vital().hp+12);barras()
    }
 }
 atualizarTrilha();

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
    oficial?.emitir(q,altura);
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
       anel.rotation.z=(q===p&&eu.b.acao?eu.b.acao.seq%2?1:-1:1)*(eu.pesado?.684:.266);
    }else if(r>3)emitir(q,cor,.4,27,5,true);
    anel.rotation.order='YXZ';anel.rotation.y=giro;anel.rotation.x=PI/2+(corte?.248:0);
    cena.add(anel);efeitos.push({anel,r,t:tempo})
 }
 let tremor=0,pausaImpacto=0;
 let estiloAtual=Expedicao.especialidade(eu.b.arma||'')[0],contraAte=0,comboValido=false;
 const cargaUI=$('#carga');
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
 function rastro(a,b){
   if(!Era.mov)return;
   const g=new T.BufferGeometry().setFromPoints([vec(a.x,a.y+1,a.z),vec(b.x,b.y+1,b.z)]);
   const linha=new T.Line(g,new T.LineBasicMaterial({color:0xffcc58}));cena.add(linha);
   setTimeout(()=>{cena.remove(linha);linha.material.dispose();g.dispose()},144)
 }
 function eliminar(m){
   if(m.chefe&&Era.mov){tempoLento=tempo+.42;emitir(m.p,0xf7cf68,2,52,8,true)}m.o.visible=m.sombra.visible=m.aviso.visible=false;m.preparo=0;m.volta=tempo+(m.chefe?125:48);m.placa.el.hidden=true;
   const s=B.estado(),r=s.recursos||{},rank=m.chefe?'B':'E';
   B.mudar({vitorias:s.vitorias+1,materia:s.materia+(m.chefe?3:1),recursos:{...r,Carne:(r.Carne||0)+1},maestria:s.fruta?(s.maestria||0)+1:0,feras3d:(s.feras3d||0)+1});
   trilhas.avancar(m.chefe?'chefe':'fera');
   if(foco===m)semFoco();
   Contratos.registrar('luta',rank);
   const ficha=Era.ler('ultimoPersonagem',{}),pr=RpgSistemas.recompensasAtividade('batalha',rank,'diarias');
   RpgSistemas.concluirAtividade(ficha,{tipo:'batalha',titulo:m.nome,rank,periodo:'diarias',recompensas:pr}).catch(()=>dizer('Confira o registro no diário.'));
   if(m.chefe){
     if(ref==='paraiso-thriller-bark-grand')Contratos.registrar('fantasma');
     const historico=B.estado().cacadas||{};
     B.mudar({cacadas:{...historico,[ref]:(historico[ref]||0)+1}});
     if(Era.mov){aro(m.p,0xffdf77,6);tempoLento=tempo+.55}
     Contratos.registrar(ref==="paraiso-little-garden"?"tirano":"guardiao");Era.noticia('Derrotou '+m.nome+' em '+local.nome,25000);B.ganhar({tipo:'tesouros',nome:'Presa do guardião',raridade:'Épico'})}
   Era.som('premio');dizer('Vitória · +'+pr.exp+' EXP · +'+pr.berris+' B · Carne +1');atualizarMissao()
 }
 function ferir(m,n){
    if(!m.o.visible)return;
    m.hp=max(0,m.hp-n);m.impacto=tempo;numero(m.p,'−'+n,'#fff2a9');m.irritado=true;
    if(!m.hp)eliminar(m)
 }
 function lutar(k){
   if(livro.open||B.ler()||foto||Expedicao.prova)return;
   if(sala.ativo){if(k==='salto')sala.pular();return}
   if(emSala()&&!['salto','esquivar'].includes(k))return lutarJuntos(k);
   if(emDuelo()&&k!=='salto')return lutarOnline(k);
   if(B.vital().hp<=0)return recuperar();
   const defender=k==='aparar'||k==='esquivar';
   const fim=eu.livreEm??-1;
   const restante=Math.max(.33-tempo+eu.esquiva,(defender&&!eu.contato?min(fim,eu.atacou+.19):fim)-tempo,eu.guarda-tempo);
   if(restante>0){
     if(restante<.215&&(defender||!eu.fila?.defender&&['golpe','forte','poder'].includes(k)))eu.fila={k,defender,ate:tempo+.284};
     return
   }
   eu.fila=null;
   if(k==='salto'){if(eu.y===0&&energia>8){gesto=k;eu.vy=6.64;energia-=8;Era.som('passo')}return}
   if(k==='esquivar'||k==='aparar'){
      if(energia<15)return dizer('Recupere o fôlego.');
      energia-=15;gesto=k;eu.b.acao=null;eu.avanco=null;eu.livreEm=tempo;
      if(k==='esquivar'){
        eu.esquiva=tempo;const d=movimento();eu.dx=d.x||d.z?d.x:sin(eu.o.rotation.y);eu.dz=d.x||d.z?d.z:cos(eu.o.rotation.y);
      }else eu.guarda=tempo+.62;
      Era.som('defesa');aro(p,0x7ad5ff,1.2);return
   }
   const pesado=k==='forte',aereo=eu.y>.16;
   const carregado=pesado&&carregou>=0?limite((tempo-carregou-.45)/.67,0,1):0;
   if(pesado&&energia<24)return dizer('Recupere o fôlego.');
   const especial=k==='poder',s=B.estado(),fruta=Poderes.ler(s.fruta);
   if(especial&&carga<3)return dizer('Acerte três golpes para liberar o poder.');
   gesto=k;
   const arma=Era.inventario().find(a=>a.equipado==='arma'),nome=arma?.nome||'';
   const {longo,haste,pesado:pesada}=Equipagem.perfil(arma);
   const raio=especial?6.2+s.haki[2]*.18+(aventura.controle||0):longo?16:haste?4.6:aereo?3.74:2.73+.32*eu.tam;
   if(pesado)energia-=24;
   eu.pesado=pesado;
   if(alvoFixo)travado=alvoFixo;
   eu.mira=travado&&travado.o.visible&&distancia(p,travado.p)<raio+1.3?travado:null;
   const estilo=Expedicao.especialidade(nome),resposta=tempo<contraAte;
   combo=comboValido&&estiloAtual===estilo[0]&&tempo-eu.atacou<1.22?combo%estilo[1]+1:1;
   estiloAtual=estilo[0];eu.atacou=tempo;eu.inverter=combo%2===0;comboValido=false;
   const tipo=especial?'poder':aereo?'salto':pesado?'pesado':'leve';
   const animacao=Movimento.iniciar(eu.b,tempo,tipo);
   if(animacao&&carregou>=0){
     // Parte da preparação já foi exibida enquanto o jogador segurava o botão.
     const preparo=min(tempo-carregou,pesado?.142:.062);
     animacao.inicio-=preparo;animacao.contato-=preparo
   }
   eu.livreEm=tempo+(especial?.53:pesado?.509:pesada?.335:.268);
   if(animacao&&!longo&&!aereo&&!especial&&eu.mira&&!montado){
     const falta=distancia(p,eu.mira.p)-.78*eu.mira.tam-(haste?1.37:.73)*eu.tam;
     eu.avanco={inicio:tempo,fim:animacao.contato,total:limite(falta,0,pesado?.82:.57),feito:0}
   }
   eu.contato={em:animacao?.contato??tempo,executar:()=>{
   if(pesado||aereo)emitir(p,0xfeb344,.57,19,3.52,true);
   if(especial){
      carga=0;if(aventura.cura)B.vida(B.vital().hp+aventura.cura*15);dizer(fruta?.golpe||'Haki · Ruptura do céu',1350);
      if(fruta?.tipo==='Zoan')transformar(fruta.nome);
      if(fruta?.nome==='Maré')B.vida(B.vital().hp+40);
      if(fruta?.nome==='Cristal')invulneravel=tempo+3;
      if(fruta?.nome==='Condor')energia=100;
      if(fruta?.tipo==='Logia')invulneravel=tempo+2.4;
      if(fruta?.nome==='Raízes')for(const m of monstros)if(distancia(m.p,p)<raio)m.preso=tempo+4;
   }
   if(especial)aro(p,fruta?.cor||0x94ffff,raio);
   Era.som(especial?'especial':'corte');
   let tocou=false,multiplicador=1;
   const alvos=longo?[...monstros].sort((a,b)=>distancia(p,a.p)-distancia(p,b.p)):monstros;
   for(const m of alvos){
      if(!m.o.visible||distancia(p,m.p)>raio+m.tam*.46)continue;
      const dx=m.p.x-p.x,dz=m.p.z-p.z,ang=(dx*sin(eu.o.rotation.y)+dz*cos(eu.o.rotation.y))/max(.02,hypot(dx,dz));
      if(!especial&&!aereo&&ang<(longo?.915:haste?.65:pesado?-.21:.14))continue;
      if(ilha.obst.some(a=>a.w&&[.25,.5,.75].some(f=>Math.abs(p.x+dx*f-a.x)<a.w&&Math.abs(p.z+dz*f-a.z)<a.d)))continue;
      if(longo){
         const o=eu.b.kit?.maos[eu.b.acao?.lado||0];
         const k=eu.b.kit?.perfil.tipo;
         const ponta=o?o.localToWorld(vec(0,k==='arco'?.03:.157,({pistola:.47,rifle:1.06,besta:.805,arco:.81,canhao:.68,estilingue:.01})[k]??.44)):null;
         rastro(ponta?vec(ponta.x,ponta.y-1,ponta.z):p,m.p)
      }
      if(!tocou){
        multiplicador=Expedicao.golpe(estilo,combo);
        if(Era.mov){
          const fim=pesado||especial||combo===estilo[1];
          traco.acertar(tempo,p,m.p,m.tam,fim);
          tremor=fim?1:.47;
          pausaImpacto=fim?.058:.026;
        }
        Era.som('impacto')
      }
      m.repeticoes=tipo===m.ultimoTipo&&tempo-m.impacto<2.2?m.repeticoes+1:0;
      m.ultimoTipo=tipo;
      const adaptou=m.repeticoes>=3&&!especial&&!resposta&&!(m.preso>tempo);
      const quebra=pesado?(pesada?74:57)+carregado*47:especial?110:resposta?64:combo===estilo[1]?32:12;
      const bloqueio=m.chefe&&m.preparo;
      m.postura=max(0,m.postura-quebra*(adaptou?.48:1));
      if(!m.postura||bloqueio&&(especial||pesado&&carregado>.4)){
        m.preparo=0;m.aviso.visible=false;m.preso=tempo+1.52;m.postura=100;m.repeticoes=0;
        emitir(m.p,0xffc463,1.4,18,3,true);dizer('Guarda rompida · ataque agora!',1150)
      }else if(adaptou)dizer('O inimigo leu seu golpe. Alterne com R ou pule.',1300);
      const poder=(16+(aventura.forca||0)*4+Era.bonus('arma')+s.haki[0]*2+combo*2+(furia>tempo?12:0)+(aura>tempo?13:0))*
         (pesado?pesada?2.38:1.91:aereo?1.54:haste&&combo===3?1.32:1)*(bloqueio&&m.preparo?.61:1);
      const parceiro=qualAliado===1&&haste||qualAliado===2&&pesado||qualAliado===3&&especial;
      const fator=(resposta?1.66:1)*(m.preso>tempo?1.27:1)*(adaptou?.55:1)*(1+.56*carregado)*(parceiro?1.14:1);
      ferir(m,Math.round(poder*multiplicador*fator*(especial?3.1+s.haki[2]*.19+(s.desperta?1:0):1)));
      if(m.o.visible&&(pesado||combo===estilo[1])&&!m.chefe&&!m.preparo){
         for(let j=0;j<5;j++)andar(m,.23*dx/max(.1,hypot(dx,dz)),.23*dz/max(.1,hypot(dx,dz)));
      }
      if(!tocou&&m.hp&&combo===estilo[1]){aro(m.p,0xffce7e,2.5);dizer(estilo[0]+' · finalizador ×'+estilo[1],920)}
      tocou=true;if(longo&&!especial)break;
   }
   comboValido=tocou;
   if(tocou){contraAte=0;if(!especial)carga=min(3,carga+1)}
   for(const c of estilhaços)if(!c.morto&&distancia(c,p)<raio){c.objeto.visible=false;c.morto=true;aro(c.objeto.position,0xffaa43,1.5)}
   $('[data-a=poder]').classList.toggle('pronto',carga===3);
   barras()
   }}
 }
 function resolverAtaques(){
   if(eu.contato&&tempo>=eu.contato.em){
     const impacto=eu.contato;eu.contato=null;eu.mira=null;
     if(B.vital().hp>0&&!emDuelo()&&!emSala())impacto.executar()
   }
   if(eu.fila){
     const {k,ate}=eu.fila;
     if(tempo>ate)eu.fila=null;
     else if(!eu.contato&&tempo-eu.esquiva>=.33&&tempo>=eu.guarda&&tempo>=(eu.fila.defender?min(eu.livreEm??0,eu.atacou+.19):(eu.livreEm??0)))lutar(k)
   }
 }
 function recuperar(){
   if(livro.open)return;
   abrir('Derrota','À deriva','<p>O resgate leva você de volta ao acampamento. Recupere um pouco de vida ou volte à enfermaria.</p>'+acao('voltar','Aceitar resgate','destaque')+link('navio.html','Enfermaria'))
 }
 function encontro(dt){
    if(emDuelo()||emSala()){$('#postura').hidden=true;cargaUI.textContent=''}
    let proximo=18;travado=null;
    if(sentinela?.visible){
       sentinela.rotation.y=atan2(p.x,p.z+38);
       sentinela.position.y=sitio('ruina').p.y+.18*sin(tempo*2);
       if(emSala()){arena();return}
       barras()
    }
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
          m.o.visible=m.sombra.visible=true;m.hp=m.saude;m.p.copy(m.origem);m.irritado=false;m.postura=100;m.padrao=0;m.repeticoes=0;m.preso=0;
       }
       const d=distancia(p,m.p),base=distancia(m.p,m.origem),alcance=m.chefe?4.39:2.28;
       if(d<proximo){travado=m;proximo=d}
       if(d>48)continue;
       const x0=m.p.x,z0=m.p.z;
       const enfurecido=m.chefe&&m.hp<m.saude*.5;
       const caçar=(d<(m.chefe?14:hostil?11:7)||m.irritado)&&base<24&&B.vital().hp>0;
       if(d>24||base>24)m.irritado=false;
       let alvo=caçar?p:m.origem,vel=caçar?(enfurecido?4.36:3.1):1.98;
       // Deixar espaço para focinho e presas. Manter uma margem entre recuar e
       // perseguir evita inverter a direção duas vezes no mesmo quadro.
       const limitePresas=!!m.corpo.mesh&&!m.chefe;
       const recuar=alcance*(limitePresas?.817:.66),parar=caçar?alcance*(limitePresas?.88:.754):.3;
       if(caçar)m.o.rotation.y=virar(m.o.rotation.y,atan2(p.x-m.p.x,p.z-m.p.z),-Math.expm1(-dt*13));
       if(caçar&&!m.preparo&&!(m.preso>tempo)&&d<recuar){
          const passo=min(dt*2,recuar-d);
          andar(m,-sin(m.o.rotation.y)*passo,-cos(m.o.rotation.y)*passo)
       }
       if(m.preso>tempo){vel=0;m.preparo=0;m.aviso.visible=false}
       if(tempo-m.impacto>2.6&&!m.preparo)m.postura=min(100,m.postura+dt*9);
       if(m.preparo){
          m.aviso.visible=true;
          m.aviso.material.uniforms.progresso.value=limite((tempo-m.inicioAviso)/(m.preparo-m.inicioAviso),0,1);
          if(tempo>=m.preparo){
             m.atacando=tempo;m.aviso.visible=false;m.espera=tempo+(enfurecido?.63:1.36);m.preparo=0;
             const ponto=m.aviso.position,acerto=distancia(p,ponto)<m.raio;
             aro(ponto,m.corGolpe,m.raio);
             if(acerto&&m.tecnica==='onda'&&eu.y>.53){
               energia=min(100,energia+18);contraAte=tempo+1.18;dizer('Salto preciso · contra-ataque!',900)
             }else if(acerto&&tempo-eu.esquiva<=.33){
               if(Era.mov)tempoLento=tempo+.24;
               carga=min(3,carga+1);contraAte=tempo+1.26;dizer('Esquiva perfeita · +1 carga',900)
             }else if(acerto&&invulneravel<=tempo&&tempo-eu.esquiva>.44){
                if(eu.guarda>tempo&&m.tecnica!=='queda'){
                  const perfeito=eu.guarda-tempo>.36;
                  ferir(m,perfeito?52:23);carga=min(3,carga+1);
                  if(perfeito){m.preso=tempo+1.18;contraAte=tempo+1.36}
                  dizer(perfeito?'Aparo perfeito · contra-ataque!':'Aparou! +1 carga',900);Era.som('defesa')
                }else{
                   const perda=max(5,(m.chefe?enfurecido?68:46:hostil?26:19)-Era.bonus('roupa')-B.estado().haki[1]*2);
                   eu.tomou=tempo;B.vida(B.vital().hp-perda);numero(p,'−'+perda,'#ffae94');Era.som('impacto');
                   if(m.chefe&&enfurecido){ferido=Date.now()+45000;B.mudar({feridoAte:ferido})}
                   if(Era.mov)mundo.animate([{boxShadow:'inset 0 0 78px #cd2e21'},{boxShadow:'none'}],240);
                   if(!B.vital().hp){recuperar();return}
                }
             }
             $('[data-a=poder]').classList.toggle('pronto',carga===3);barras()
          }
       }else if(caçar&&d<(m.chefe&&m.ciclo[m.padrao%m.ciclo.length]==='queda'?11:alcance*(limitePresas?.91:.84))&&tempo>=m.espera&&vel){
           m.tecnica=m.chefe?m.ciclo[m.padrao++%m.ciclo.length]:'rasgo';
           const queda=m.tecnica==='queda',onda=m.tecnica==='onda';
           m.raio=queda?3.34:onda?6.54:alcance;
           m.corGolpe=queda?0xb754ff:onda?0x19eaff:0xff4626;
           m.preparo=tempo+(enfurecido?.74:1.02)+(queda?.4:0);
           m.aviso.position.copy(queda?p:m.p);
           prepararArea(m)
       }else if((caçar?d:base)>parar&&vel){
           const ang=atan2(alvo.x-m.p.x,alvo.z-m.p.z);
           const passo=min(vel*dt,(caçar?d:base)-parar);
           if(!caçar)m.o.rotation.y=virar(m.o.rotation.y,ang,-Math.expm1(-dt*8));
           andar(m,sin(ang)*passo,cos(ang)*passo);
       }
       const recuo=sin(limite(tempo-m.impacto,0,.26)*12.09);
       m.o.rotation.z=recuo*(m.chefe?.117:.219);
       const distanciaLocal=((m.p.x-x0)*sin(m.o.rotation.y)+(m.p.z-z0)*cos(m.o.rotation.y))/m.tam;
       m.fase+=distanciaLocal*4.65;
       m.p.y=ilha.altura(m.p.x,m.p.z);
       m.sombra.position.set(m.p.x,m.p.y+.065,m.p.z);
       m.corpo.animar(tempo,m.fase,m.preparo,m.atacando===tempo,distanciaLocal/max(.001,dt),dt)
    }
    const el=$('#alvo');
    if(alvoFixo?.o.visible&&monstros.includes(alvoFixo)){travado=alvoFixo;proximo=distancia(p,travado.p)}
    $('#postura').hidden=false;
    const txt=carregou>=0?'Carregando '+Math.round(limite((tempo-carregou)/1.12,0,1)*100)+'%':contraAte>tempo?'Contra-ataque · J':(proximo<14?estiloAtual+' · '+(comboValido&&tempo-eu.atacou<1.22?combo+' golpes · ':'')+'Poder '+carga+'/3':'')+(ferido>Date.now()?'  ✚ Ferido · '+Math.ceil((ferido-Date.now())/1000)+' s':'');
    if(txt!==cargaUI.textContent)cargaUI.textContent=txt;
    el.hidden=!travado||proximo>12;
    if(!el.hidden){
       $('#alvo small').textContent=travado.preparo?({rasgo:'⚠ Apare ou esquive',queda:'⚠ Impacto · saia do círculo',onda:'⚠ Onda · pule ou apare'})[travado.tecnica]:travado.preso>tempo?'Guarda aberta':(travado.chefe?travado.hp<travado.saude*.5?'Fase 2 · Fúria':'Fase 1':'Fera')+' · Guarda '+Math.round(travado.postura)+'%';
       $('#postura i').style.width=travado.postura+'%';
       $('#alvo strong').textContent=travado.nome;$('#alvo meter').value=travado.hp*100/travado.saude
    }
 }
 const hud=$('#destino'),usar=$('#usar');
 function marcar(id,girar=true){
    id=id.replace(/^trilha/,'rota');foco=sitio(id)||null;
    if(id==='chefe')foco=chefe;
    B.mudar({guiaIlha:{ref,id}});atualizarMissao();if(girar&&foco)mirar(foco.p)
 }
 function mirar(q){eixo=atan2(p.x-q.x,p.z-q.z)}
 function destinoTarefa(passo){
    if(passo==='caca'){
      const alvos=monstros.filter(m=>m.o.visible&&!m.chefe);
      const criatura=alvos.sort((a,b)=>distancia(p,a.p)-distancia(p,b.p))[0];
      return criatura?'fera'+monstros.indexOf(criatura):'chefe'
    }
    if(['mina','ervas'].includes(passo)){
      const candidatos=saques.filter(a=>a.indice>=3&&!a.oculto&&a.indice%2===Number(passo==='ervas'));
      return candidatos.sort((a,b)=>distancia(p,a.p)-distancia(p,b.p))[0]?.chave
    }
    if(['buscar','inscricao'].includes(passo))return proxima().chave;
    if(!['taverna','mercado','comprar','pescar','grelhar','treino','oficio','cauda','baleia','forja','guardiao','fantasma','tirano'].includes(passo))return;
    return ({taverna:'taverna',mercado:'loja',comprar:'loja',pescar:'pesca',grelhar:'porto',treino:'porto',oficio:'porto',cauda:'rota0',baleia:'rota2',forja:'forja',guardiao:'chefe',fantasma:'chefe',tirano:'chefe'})[passo]
 }
 function atualizarMissao(){
    const s=B.estado(),c=Contratos.ativos(Contratos.estado())[0],passo=c?.passos[c.etapa];
    const manual=s.guiaIlha?.ref===ref&&s.guiaIlha.id;
    const t=Contratos.tarefas[passo];
    const localMissao=t?.[1].split('?ilha=')[1];
    const rota=localMissao&&localMissao!==ref;
    const alvo=manual||(rota?'porto':destinoTarefa(passo))||(!s.conheceuNara?'guia':s.entrega3d?.ref===ref?'porto':!c?'correio':null);
    foco=alvo==='chefe'?chefe:sitio(alvo);
    $('#destino small').textContent=manual?'Destino marcado':c?c.titulo:'Exploração livre';
    $('#destino b').textContent=manual?foco?.nome||local.nome:rota?'Viajar para '+Portos[localMissao]?.nome:c?t?.[0]||'Receber recompensa':alvo==='guia'?'Encontre Nara':s.entrega3d?.ref===ref?'Entregue a carta no cais':'Fale com Ivo';

 }
 const edificios=ilha.obst.filter(a=>a.w&&a.d>1.2);
 function indicadores(){
    perto=null;let alcance=3.04;
    for(const a of destinos){
       if(a.oculto)continue;const v=distancia(a.p,p);
       if(v<alcance){perto=a;alcance=v}
    }
    usar.hidden=emDuelo()||!perto;
    if(perto){const rotulo=(perto.predio!=null||perto.gruta?'Entrar · ':'')+perto.nome;if(usar.textContent!==rotulo)usar.textContent=rotulo}
    for(const m of marcas){
       if((emSala()&&m.classe!=='aliado')||(m===travado?.placa&&!$('#alvo').hidden)){m.el.hidden=true;continue}
       const d=distancia(m.p,p),destaque=m===foco?.placa;
       const maxD=m.classe==='morador'?6.4:m.classe==='hostil'?(instinto>tempo?48:20):m.nome.match(/minério|ervas|baú/i)?4.5:15;
       if(d>(destaque?100:maxD)||m.off||saques.some(a=>a.placa===m&&a.oculto)||monstros.some(a=>a.placa===m&&!a.o.visible)){m.el.hidden=true;continue}
       // Não projetar nomes por trás de paredes ou sobre o objetivo do HUD.
       if(!destaque&&d>2&&edificios.some(a=>{
          const dx=m.p.x-camera.position.x,dz=m.p.z-camera.position.z;
          const t=limite(((a.x-camera.position.x)*dx+(a.z-camera.position.z)*dz)/(dx*dx+dz*dz||1),0,1);
          return t<.96&&Math.abs(a.x-camera.position.x-t*dx)<a.w&&Math.abs(a.z-camera.position.z-t*dz)<a.d
       })){m.el.hidden=true;continue}
       const v=proj(m.p,m.h);
       m.el.hidden=!v.ok||v.y<70||(v.x<Math.min(246,innerWidth*.33)&&v.y<253)||v.y>innerHeight*.84||v.x<48||v.x>innerWidth-48||d<1.19&&m.classe!=='hostil';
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
   const cartografia=B.estado().cartografia;
   for(const a of destinos)if((a.tipo!=='recurso'||qualAliado===1||cartografia)&&!a.oculto)ponto(a.p,grande?6:5,a.tipo==='rota'?a.visto?'#51efde':'#ffc545':'#f7ffed',grande&&['porto','ruina','torre','taverna'].includes(a.chave)?a.nome:null);
   for(const m of monstros)if(m.o.visible)ponto(m.p,m.chefe?9:5,'#ff5637',m.chefe?m.nome:null);
   for(const a of pilotos.values())ponto(a.p,6,'#76edff');
   if(foco)ponto(foco.p,9,'#ffce39');
   c.translate(w+(p.x-cx)*amp,w+(p.z-cz)*amp);c.rotate(-eixo);
   c.beginPath();c.moveTo(0,-17);c.lineTo(11,11);c.lineTo(0,6);c.lineTo(-11,11);c.closePath();c.fillStyle='white';c.strokeStyle='#11223f';c.lineWidth=3;c.stroke();c.fill()
 }
 function mapa(){
   abrir(local.mar,local.nome,acao('rumo','Explorar · '+proxima().nome,'destaque')+'<canvas id="mapaG" width="650" height="650"></canvas><small>Marcar destino</small><br>'+destinos.filter(v=>v.tipo!=='recurso').map(v=>acao('marcar/'+v.chave,v.nome)).join('')+acao('marcar/chefe','Chefe')+acao('marcar/','Limpar')+link('aventura.html','Atlas dos mares','destaque'));
   pintar($('#mapaG'),true)
 }
 $('#mapa').onclick=mapa;
 hud.onclick=()=>{if(foco&&distancia(foco.p,p)<3&&foco.tipo)return interagir(foco);if(foco){mirar(foco.p);dizer('Siga o losango dourado até '+foco.nome+'.',2000)}else painel('tarefas')};
 usar.onclick=()=>sala.ativo?sala.interagir():interagir(perto);
 // Câmera, acessibilidade e controles físicos.
 const pad={x:0,z:0,ant:[],correr:false},barra=$('#util'),fotoUi=$('#fotografo');
 let foto=null,alvoFixo=null,aura=0,instinto=0,temor=0,tempoLento=0,carregou=-1;
 function controles(dt){
    const g=navigator.getGamepads?.()?.find?.(v=>v?.connected&&v.mapping==='standard');
    if(!g){pad.x=pad.z=0;pad.ant=[];pad.correr=false;return}
    const ler=a=>Math.abs(a)<.16?0:Math.sign(a)*(Math.abs(a)-.16)/.84;
    const b=g.buttons.map(i=>i.pressed),tocou=i=>b[i]&&!pad.ant[i];
    if(livro.open){
       const l=[...livro.querySelectorAll('button:not(:disabled),a')].filter(e=>e.offsetWidth>0);
       if(tocou(1)||tocou(9))fechar();
       else if(tocou(0))document.activeElement?.click();
       else if(tocou(12)||tocou(13)||tocou(14)||tocou(15)){
          const i=l.indexOf(document.activeElement);l[(i+l.length+(tocou(12)||tocou(14)?-1:1))%l.length]?.focus()
       }
    }else{
       pad.x=ler(g.axes[0]);pad.z=ler(g.axes[1]);pad.correr=b[10]||b[7];
       eixo-=ler(g.axes[2])*dt*3;elevacao=limite(elevacao+ler(g.axes[3])*dt*2,-.25,1.18);
       if(sala.ativo){if(tocou(9)||tocou(1))sala.sair();else if(tocou(5))sala.interagir();else if(tocou(0))sala.pular()}
       else if(tocou(9))painel('opcoes');
       else if(tocou(11))travar();
       else if(tocou(8))mapa();
       else if(tocou(5))interagir(perto);
       else if(tocou(12))atalho();
       else for(const [n,k] of [[0,'salto'],[1,'esquivar'],[2,'golpe'],[3,'poder'],[4,'aparar'],[6,'forte']])if(tocou(n))lutar(k);
    }
    pad.ant=b
 }
 function travar(){
    alvoFixo=alvoFixo?null:travado;
    if(alvoFixo)mirar(alvoFixo.p);else if(foco)mirar(foco.p);
    dizer(alvoFixo?'Mira fixa · F para soltar':'Câmera livre',1100)
 }
 function atalho(){
    if(emDuelo()||livro.open||foto)return;
    const a=Era.inventario().filter(i=>B.cura(i)>0);
    const item=a.find(i=>String(i.id)===B.estado().rapido)||a[0];
    if(item){dizer(B.consumir(item.id));barras()}else dizer('Sem provisões na mochila.')
 }
 function haki(){
    if(emDuelo()||livro.open||tempo<aura||energia<32)return dizer('É preciso recuperar o fôlego.');
    const s=B.estado(),n=s.haki||[0,0,0];
    aura=tempo+6;instinto=tempo+9;temor=tempo+2;
    energia-=32;eu.b.haki?.(true);eu.b.bracos.forEach(br=>br.traverse(o=>{if(o.isMesh){o.userData.original=o.material;o.material=acoHaki}}));
    if(n[2]||s.desperta)for(const m of monstros)if(!m.chefe&&distancia(p,m.p)<10)m.preso=tempo+4;
    aro(p,0xac73ff,9);dizer(n[2]||s.desperta?'Haki do Rei · inimigos atordoados':'Haki · armamento e observação')
 }
 const acoHaki=new T.MeshStandardMaterial({color:0x17122a,roughness:.2,metalness:.4,emissive:0x170c34});
 function auxilios(dt){
    if(alvoFixo){
      if(!alvoFixo.o.visible||!alvoFixo.o.parent||distancia(p,alvoFixo.p)>17)alvoFixo=null;
      else eixo=virar(eixo,atan2(p.x-alvoFixo.p.x,p.z-alvoFixo.p.z),1-Math.exp(-7*dt))
    }
    if(aura&&tempo>=aura){
       aura=0;
       eu.b.haki?.(false);
       for(const a of eu.b.bracos)a.traverse(o=>{if(o.userData.original){o.material=o.userData.original;delete o.userData.original}})
    }
    if(temor>tempo&&Era.mov&&Math.random()<.34)emitir(p,0x882fff,.54,3,3.6,true);
    mundo.classList.toggle('visao',instinto>tempo);
    mundo.classList.toggle('lento',tempoLento>tempo);
    $('#util').hidden=emDuelo()
 }
 function iniciarFoto(){
    if(online)return dizer('Para pausar o mundo, selecione Jogar solo.');
    foto={eixo,elevacao,zoom,centro:p.clone(),altura:1.4};
    fechar();limpar();mundo.classList.add('foto');fotoUi.hidden=false
 }
 function fotografar(dt){
    const v=movimento();foto.centro.x+=v.x*6*dt;foto.centro.z+=v.z*6*dt;
    foto.centro.y=ilha.altura(foto.centro.x,foto.centro.z)+foto.altura;
    const r=6*zoom;
    camera.position.set(sin(eixo)*r*cos(elevacao),r*sin(elevacao),cos(eixo)*r*cos(elevacao)).add(foto.centro);
    camera.position.y=max(camera.position.y,ilha.altura(camera.position.x,camera.position.z)+.22);
    camera.lookAt(foto.centro);desenhar();
    if(foto.salvar){
       foto.salvar=false;
       canvas.toBlob(blob=>{if(!blob)return;const a=document.createElement('a');a.href=URL.createObjectURL(blob);
       a.download='viagem-'+ref+'.png';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),15000)})
    }
 }
 function sairFoto(){
    if(!foto)return;
    azimute=inclinacao=null;eixo=foto.eixo;elevacao=foto.elevacao;zoom=foto.zoom;foto=null;limpar();fotoUi.hidden=true;mundo.classList.remove('foto')
 }
 fotoUi.onclick=e=>{
    if(!foto)return;
    const k=e.target.dataset.foto;
    if(k==='fechar')sairFoto();
    if(k==='salvar')foto.salvar=true
 };
 $('#altura-foto').oninput=e=>{if(foto)foto.altura=Number(e.target.value)};
 $('#zoom-foto').oninput=e=>zoom=Number(e.target.value);
 function layout(){
    const v=Era.ler('hud_'+Era.nome,{});
    for(const k of ['controle','acoes']){
       const a=$('#'+k);
       a.style.translate=v[k]?v[k][0]+'vw '+v[k][1]+'vh':''
    }
 }
 layout();addEventListener('resize',layout);
 function ajustes(){
    abrir('Câmera e interface','Preferências',
     '<p>Renderização · '+(software&&localStorage.onda_grafico==null?'Modo leve automático neste dispositivo':['Leve','Equilibrada','Alta','Ultra'][qualidade])+'</p>'+
     ['Leve','Equilibrada','Alta','Ultra'].map((t,i)=>acao('qualidade/'+i,t,i===qualidade?'destaque':'')).join('')+
     '<p>Desloque os controles em relação às bordas. As posições ficam salvas neste navegador.</p>'+
     ['controle','acoes'].map((k,i)=>'<div><span>'+(i?'Combate':'Movimento')+'</span>'+[0,1].map(j=>'<label>'+(j?'Y':'X')+'<input type="range" data-hud="'+k+'" data-e="'+j+'" min="'+(j?-22:i?-20:0)+'" max="'+(j?0:i?0:20)+'" value="'+(Era.ler('hud_'+Era.nome,{})[k]?.[j]||0)+'"></label>').join('')+'</div>').join('')+
     acao('repor','Restaurar posições')+acao('sair','Pronto','destaque'))
 }
 menu.addEventListener('input',e=>{
    const k=e.target.dataset.hud;if(!k)return;
    const v=Era.ler('hud_'+Era.nome,{});v[k]??=[0,0];v[k][+e.target.dataset.e]=Number(e.target.value);
    localStorage.setItem('hud_'+Era.nome,JSON.stringify(v));layout()
 });
 barra.onclick=e=>({mira:travar,cura:atalho,forte:()=>lutar('forte'),haki})[e.target.closest('button')?.dataset.util]?.();

 const mapeamento={j:'golpe',k:'esquivar',q:'aparar',l:'poder',' ':'salto'};
 const setas={arrowup:'w',arrowdown:'s',arrowleft:'a',arrowright:'d'};
 addEventListener('keydown',e=>{
   if(livro.open||e.ctrlKey||e.metaKey||e.altKey||e.target.closest('input,select,textarea'))return;
   let k=e.key.toLowerCase();k=setas[k]||k;
   if([' ','w','a','s','d','e','q'].includes(k))e.preventDefault();
   if(e.repeat)return;
   if(foto){if(k==='escape')sairFoto();else teclas.add(k);return}
   if(sala.ativo){
     if(k==='escape')return sala.sair();
     if(k==='e')return sala.interagir();
     if(k===' ')return sala.pular();
     teclas.add(k);return
   }
   if(k==='escape')return painel('opcoes');
   if(k==='1')return atalho();
   if(k==='h')return haki();
   if(k==='r')return lutar('forte');
   if(k==='u')return painel('pessoas');
   if(k==='j'){carregou=tempo;return}
   if(k==='e')return interagir(perto);
   if(k==='m')return mapa();
   if(k==='i')return painel('bolsa');
   if(k==='f')return travar();
   if(mapeamento[k])return lutar(mapeamento[k]);teclas.add(k)
 });
 addEventListener('keyup',e=>{const k=e.key.toLowerCase();teclas.delete(setas[k]||k);if(k==='j'&&carregou>=0){lutar(tempo-carregou>.45?'forte':'golpe');carregou=-1}});
 addEventListener('blur',limpar);
 for(const btn of document.querySelectorAll('[data-a]')){
   if(btn.dataset.a!=='golpe'){btn.onclick=()=>lutar(btn.dataset.a);continue}
   btn.onpointerdown=e=>{btn.setPointerCapture(e.pointerId);carregou=tempo};
   btn.onpointerup=()=>{if(carregou>=0)lutar(tempo-carregou>.45?'forte':'golpe');carregou=-1};
   btn.onpointercancel=()=>{carregou=-1};
   btn.onclick=e=>{if(e.detail===0)lutar('golpe')}
 }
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
    const x=direcao.x+pad.x+Number(teclas.has('d'))-Number(teclas.has('a')),z=direcao.y+pad.z+Number(teclas.has('s'))-Number(teclas.has('w')),f=max(1,hypot(x,z));
    return {x:(cos(eixo)*x+sin(eixo)*z)/f,z:(cos(eixo)*z-sin(eixo)*x)/f}
 }
 function mover(dt,tempoSubpasso){
    const d=movimento(),correndo=(corrida||pad.correr||teclas.has('shift'))&&energia>1&&tempo>eu.pausa,rapidez=montado?(correndo?12:7.4):correndo?8.7:4.36;
    const rolando=tempo-eu.esquiva<.34;
    const velocidade=rolando?13:eu.guarda>tempo?1.66:rapidez*(ferido>Date.now()?.84:1);
    const anteriorX=p.x,anteriorZ=p.z;
    const alvoX=(rolando?eu.dx:d.x)*velocidade,alvoZ=(rolando?eu.dz:d.z)*velocidade;
    Movimento.acelerar(eu.vel,alvoX,alvoZ,dt,rolando);
    const mira=alvoFixo||eu.mira;
    if(mira)eu.o.rotation.y=virar(eu.o.rotation.y,atan2(mira.p.x-p.x,mira.p.z-p.z),1-Math.exp(-dt*27));
    else if(eu.vel.lengthSq()>.01&&tempo-eu.atacou>.25)eu.o.rotation.y=Movimento.orientar(eu.o.rotation.y,atan2(eu.vel.x,eu.vel.z),dt);
    andar(eu,eu.vel.x*dt,eu.vel.z*dt);
    if(p.x===anteriorX)eu.vel.x=0;
    if(p.z===anteriorZ)eu.vel.z=0;
    if(eu.avanco){
       const a=eu.avanco,f=limite((tempoSubpasso-a.inicio)/max(.01,a.fim-a.inicio),0,1);
       const total=a.total*f*f*(3-2*f),passo=total-a.feito;
       if(mira?.o.visible){
         const ang=atan2(mira.p.x-p.x,mira.p.z-p.z);
         andar(eu,sin(ang)*passo,cos(ang)*passo)
       }
       a.feito=total;if(f>=1)eu.avanco=null
    }
    const noAr=eu.y>0;
    eu.vy-=16*dt;eu.y=max(0,eu.y+eu.vy*dt);
    if(!eu.y){if(noAr){eu.pouso=tempoSubpasso;emitir(p,0xffe6be,.08,13,1.43)}eu.vy=0}
    energia=limite(energia+((correndo&&eu.vel.length()>4)?qualAliado===2?-9:-17:14)*dt,0,100);
    if(energia<=1)eu.pausa=tempo+1.75;
    if(furia<tempo&&transformado){eu.b.tronco.remove(transformado);transformado=null}
 }
 function salvar(){
    if(Era.ler('ultimoPersonagem',{}).nome!==Era.nome)return;
    B.mudar({costa:{ref,x:p.x,z:p.z,eixo}})
 }
 addEventListener('pagehide',salvar);
 document.addEventListener('visibilitychange',()=>{if(document.hidden){salvar();limpar()}});
 let salvoEm=0;
 function quadro(ms){
    if(ms<=ultimo||document.hidden||gl.isContextLost())return requestAnimationFrame(quadro);
    const real=min(.16,(ms-ultimo)/1000);
    const pausa=min(real,pausaImpacto);
    pausaImpacto-=pausa;
    const dt=(real-.82*pausa)*(tempoLento>tempo?.41:1);
    if(!oficial&&!primeiro&&!foto&&!livro.open&&!sala.ativo)adaptar(ms-ultimo);
    ultimo=ms;
    if(Expedicao.prova){Expedicao.controle();requestAnimationFrame(quadro);return}
    controles(dt);
    if(sala.ativo&&(emDuelo()||invasao()))sala.sair();
    if(sala.ativo){
       if(!livro.open){eixo=0;const d=movimento();sala.quadro(dt,d.x,d.z,corrida||pad.correr||teclas.has('shift'))}
       requestAnimationFrame(quadro);return
    }
    if(foto){fotografar(dt);requestAnimationFrame(quadro);return}
    if(livro.open&&!primeiro){requestAnimationFrame(quadro);return}
    tempo+=dt;acumulado+=dt;
    const passos=max(1,Math.ceil(dt/.0167));
    for(let j=0;j<passos;j++)mover(dt/passos,tempo-dt+(j+1)*dt/passos);
    const [hora,clima]=ilha.animar(tempo,p);
    horaAtual=hora;
    vida(dt,hora);percorrer();
    for(const a of criados)if(a.o.visible){
      // Manter o relógio da simulação em todos os NPCs, mas espaçar apenas
      // o cálculo das juntas distantes. Atualizar sempre a posição no chão.
      const longe=a!==eu&&distancia(a.p,p)>23&&tempo-a.atacou>1;
      a.intervalo=(a.intervalo||0)+dt;
      if(longe&&!primeiro&&a.intervalo<.046){
        a.p.y=ilha.altura(a.p.x,a.p.z)+a.y;
        a.sombra.position.set(a.p.x,a.p.y-a.y+.055,a.p.z)
      }else{animar(a,a.intervalo,tempo);a.intervalo=0}
    }
    acompanhar(dt);
    resolverAtaques();encontro(dt);auxilios(dt);atualizarCamera(dt);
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
    traco.atualizar(eu.b,tempo,camera,Era.mov);
    dispersar(dt);
    for(const a of criados)if(a!==eu&&a.o.visible)a.b.distanciaCamera?.(a.p.distanceTo(camera.position));
    desenhar();
    if(primeiro&&!gl.isContextLost()){
       primeiro=false;
       setTimeout(()=>$('#chegando').style.opacity=0,1980);
       if(!oficial)mundo.dataset.pronto='sim';
       if(!B.vital().hp&&!emDuelo())recuperar();
    }
    requestAnimationFrame(quadro)
 }
 // A cartógrafa permanece na chegada. Os outros moradores passeiam pela praça.
 const passeios=[
    [sitio('correio').ator,[3.6,4.5],[1,9.4],[3.2,12.9],[1,3.6]],
    [sitio('medica').ator,[-5,-4],[-3,.9],[-2.8,7],[-2,-1.4]]
 ];
 const vizinhos=Regioes.moradores(local.id,ilha.portas,ilha.marcos,livre,
   (x,z)=>destinos.some(v=>(v.p.x-x)**2+(v.p.z-z)**2<2.34**2)||ilha.feras.some(([u,v])=>(u-x)**2+(v-z)**2<25))
   .map(m=>{
      const v=reg('vizinho'+m.i,m.oficio,m.x,m.z,'pessoa',2.21);
      v.morador=m;v.oculto=v.placa.off=true;
      v.placa.classe='morador';return v
   });
 // Limitar os esqueletos ativos e montar no máximo um morador novo por quadro.
 let proximoGrupo=0;
 function atualizarVizinhos(dt){
   if(tempo>=proximoGrupo){
     proximoGrupo=tempo+.14;
     for(const v of vizinhos)v.dist=distancia(p,v.p);
     vizinhos.sort((a,b)=>a.dist-b.dist);
     let criou=false;
     for(const [i,v] of vizinhos.entries()){
       const m=v.morador,j=m.i;
       const perto=v.dist<4||i<[3,4,6,8][qualidade]&&v.dist<[13,17,22,26][qualidade]+(v.oculto?0:2);
       if(perto&&!v.ator&&!criou){
          const a=modelo(v.p,Mare.figurino(m.oficio,j,local.id),Linhagens.ler(m.raca));
          v.ator=a;v.p=v.placa.p=a.p;v.placa.h=a.h+.29;a.fase=j;criou=true
       }
       v.oculto=v.placa.off=!(perto&&v.ator);
       if(v.ator)v.ator.o.visible=v.ator.sombra.visible=!v.oculto
     }
   }
   for(const v of vizinhos){
      if(v.oculto)continue;
      const a=v.ator,m=v.morador,t=tempo*(.58+.023*m.i)+m.i*2.1;
      a.vel.set(0,0,0);
      if(distancia(v.p,p)<3.6){
         a.o.rotation.y=virar(a.o.rotation.y,atan2(p.x-a.p.x,p.z-a.p.z),5*dt);continue
      }
      const u=limite(1.46*sin(t),-1,1);
      a.vel.set(m.x+m.dx*u-v.p.x,0,m.z+m.dz*u-v.p.z).multiplyScalar(4).clampLength(0,1.11);
      if(a.vel.lengthSq()>.008){
        a.o.rotation.y=virar(a.o.rotation.y,atan2(a.vel.x,a.vel.z),5*dt);
        andar(a,a.vel.x*dt,a.vel.z*dt)
      }
   }
 }

 function vida(dt,hora){
    atualizarVizinhos(dt);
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
 let equipe=null,convite=null,sentinela=null,redeOcupada=false;
 const quadroEquipe=$('#equipe'),meuEstado=()=>equipe?.membros.find(a=>a.id===idLocal);
 const invasao=()=>equipe?.estado==='luta'&&equipe.ilha===ref;
 const emSala=()=>invasao()&&distancia(p,sitio('ruina').p)<10&&!emDuelo();
 function montarEquipe(d){
    const velha=equipe,ultimoConvite=convite;
    equipe=d.equipe||null;convite=d.convite||null;
    if(convite&&convite.id!==ultimoConvite?.id)dizer('Convite de '+convite.nome+' · abra Multiplayer');
    botaoRede.classList.toggle('convite',!!convite||duelo?.etapa==='aguarda'&&duelo.b===idLocal);
    if(invasao()&&!sentinela){
       sentinela=new T.Group();sentinela.position.copy(sitio('ruina').p);cena.add(sentinela);
       for(const k of [-1,1]){
          objeto(sentinela,'pico',0x28334d,k*.69,1.7,0,.55,2.36,.59).rotation.z=-k*.45;
          objeto(sentinela,'pico',0xffd88c,k*.425,3.55,0,.13,1.06,.16).rotation.z=-k*.42;
          for(let i=0;i<4;i++)objeto(sentinela,'pico',i%2?0x32aed9:0x12406f,k*(.87+i*.28),2.24+i*.12,-.38,.24,2.01,.36).rotation.z=-k
       }
       objeto(sentinela,'rocha',0x254f77,0,1.52,0,.91,1.33,.61);
       objeto(sentinela,'rocha',0xe6a449,0,2.84,0,.611,.556,.543);
       objeto(sentinela,'bola',0x4c1129,0,2.89,.442,.465,.169,.113);
       objeto(sentinela,'bola',0x83ffed,0,2.89,.564,.099,.131,.112);
       objeto(sentinela,'bola',0x50d8ed,0,1.84,.601,.281,.377,.201);
       emitir(sentinela.position,0x64ecff,1,25,4,true)
    }
    if(sentinela){
       sentinela.visible=invasao();
       if(equipe&&velha&&equipe.chefe<velha.chefe&&velha.id===equipe.id){
          numero(sentinela.position,'−'+(velha.chefe-equipe.chefe),'#ffde83');aro(sentinela.position,0xff6659,3.2)
       }
    }
    if(equipe?.aviso&&equipe.aviso!==velha?.aviso)dizer(equipe.aviso,2200);
    if(equipe?.estado&&equipe.estado!==velha?.estado&&invasao()){marcar('ruina');fechar()}
    if(velha?.estado!==equipe?.estado)barras();
    quadroEquipe.hidden=!equipe;
    quadroEquipe.innerHTML=equipe?equipe.membros.map(a=>'<span>'+E(a.nome)+' · '+(a.vida||'Caído')+'</span><meter max="160" value="'+a.vida+'"></meter>').join(''):'';
    painelEquipe()
 }
 function painelEquipe(){
    const div=$('#sala-online');if(!div||!livro.open)return;
    const lider=equipe?.lider===idLocal;
    const lista=equipe?.membros.map(a=>'<p>'+E(a.nome)+' · '+a.vida+' HP · '+a.dano+' dano'+(a.fala?'<br>'+E(a.fala):'')+(!a.vida&&invasao()?acao('time/resgate-'+a.id,'Reanimar'):'')+'</p>').join('');
    const conteudo=equipe?'<p>Apare para abrir uma janela de 4 s. Os companheiros ganham +5 de dano.</p><small>Incursão · '+E(Portos[equipe.ilha]?.nome||local.nome)+' · '+equipe.membros.length+'/20</small>'+lista+
       (equipe.aviso?'<p>'+E(equipe.aviso)+'</p>':'')+
       (equipe.estado==='grupo'&&lider?acao('time/iniciar','Despertar sentinela','destaque'):'')+
       (invasao()?acao('marcar/ruina','Marcar arena','destaque'):'')+acao('time/sair','Sair do grupo'):
       convite?'<p>'+E(convite.nome)+' convidou você para uma incursão.</p>'+acao('time/aceitar-'+convite.id,'Aceitar convite','destaque')+acao('time/recusar','Recusar'):
       acao('time/criar','Criar grupo · até 20','destaque');
    if(div.innerHTML!==conteudo)div.innerHTML=conteudo;
    if($('#voz-time'))$('#voz-time').hidden=!equipe
 }
 async function time(acao,dados={}){
    if(redeOcupada)return;
    redeOcupada=true;
    try{
       await requisicao;
       const r=await Onda.pedir(acao,dados,undefined,false,'incursao');montarEquipe(r);listar();
       if(acao==='convidar')dizer('Convite enviado.')
    }finally{redeOcupada=false}
 }
 // A antecipação pode começar antes da resposta da rede. Dano, esquiva,
 // defesa, custos e o gesto público continuam condicionados à confirmação.
 function anteciparOnline(k){
    if(!['golpe','forte','poder'].includes(k))return;
    eu.atacou=tempo;
    return Movimento.iniciar(eu.b,tempo,k)
 }
 function cancelarAntecipacao(previa){
    if(previa&&eu.b.acao===previa){eu.b.acao=null;eu.atacou=-4}
 }
 async function lutarJuntos(k){
    if(redeOcupada)return;
    let previa;
    try{
       if(!meuEstado().vida)return dizer('Peça resgate pelo chat de grupo.');
       eu.o.rotation.y=atan2(-p.x,-38-p.z);
       previa=anteciparOnline(k);
       await time('lutar',{golpe:k==='forte'?'golpe':k});
       gesto=k;
       if(k==='aparar'){eu.guarda=tempo+.62;aro(p,0x7ad5ff,1.2);Era.som('defesa');return}
       if(k==='poder')aro(p,0x72faff,6);
       Era.som('corte')
    }catch(e){cancelarAntecipacao(previa);dizer(e.message,1300)}
 }
 function arena(){
    const a=meuEstado(),rodada=equipe.rodada;
    $('#alvo').hidden=false;$('#alvo strong').textContent='Sentinela do arco';
    $('#alvo small').textContent=(rodada%4===3?'⚠ Apare agora':'Grupo · '+a.combo+'/3')+' · '+equipe.chefe+' HP';
    $('#alvo meter').value=equipe.chefe*100/equipe.total;
    $('#dados span').textContent=a.vida+' / 160';
    $('#dados i').style.width=(a.vida/1.6)+'%';
    $('[data-a=poder]').classList.toggle('pronto',a.combo===3)
 }

 const lembrar='costa_rede_'+Era.nome,botaoRede=$('[data-menu=pessoas]');
 let online=false,duelo=null,idLocal=0,gesto='',pedidos=0,requisicao=Promise.resolve(),falhas=0;
 const emDuelo=()=>duelo?.etapa==='lutando';
 const meuLado=()=>Number(duelo.a!==idLocal);
 const adversario=()=>pilotos.get(meuLado()?duelo.a:duelo.b);
 const tecnicas={golpe:'Ataque',poder:'Supremo',aparar:'Contra-ataque',esquivar:'Esquiva'};
 function removerPiloto(a){
    cena.remove(a.o,a.sombra);a.placa.el.remove();
    if(a.b.liberar)a.b.liberar();else a.o.traverse(o=>{if(o.isMesh)o.geometry.dispose()});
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
          else{a.atacou=tempo;Movimento.iniciar(a.b,tempo,v.gesto);aro(a.p,v.gesto==='poder'?0x75dfff:0xffdb6b,v.gesto==='poder'?5:2.5,v.gesto!=='poder',v.giro)}
       }
       a.em=v.em;
       if(v.fala&&a.falado!==v.falado)dizer(v.nome+' · '+v.fala,4900);
       a.fala=v.fala;a.falado=v.falado
    }
 }
 function sincronizar(d){
    const antes=duelo;
    online=true;tentativas=0;retorno=0;falhas=0;idLocal=d.id;pessoas(d.pessoas);duelo=d.duelo;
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
    montarEquipe(d);listar()
 }
 function desligar(){
    online=false;duelo=null;montarEquipe({});pessoas([]);botaoRede.classList.remove('convite','online');barras()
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
    await enviar('entrar',{raca:Linhagens.atual().nome,modelo:Equipagem.compartilhar(Estaleiro.aparencia(),Era.inventario())});
    localStorage.setItem(lembrar,'1')
 }
 let retorno=0,tentativas=0;
 const inscrito=()=>Frota.inscrito()&&localStorage.getItem(lembrar)==='1';
 function reagendar(){
    desligar();
    if(!inscrito())return;
    retorno=Date.now()+Math.min(30000,2400*2**Math.min(tentativas++,4));
    if(tentativas===1)dizer('Conexão interrompida. Tentando voltar à ilha online.');
    if(livro.open&&($('#presentes')||$('#retorno-rede')))comunidade()
 }
 function retomar(){
    if(!inscrito()||online||pedidos||foto||document.hidden||B.ler()||!navigator.onLine)return;
    conectar().then(()=>{
       if(livro.open&&$('#retorno-rede'))comunidade();
       dizer('Conectado à ilha online.')
    }).catch(reagendar)
 }
 addEventListener('online',()=>{if(retorno)retomar()});
 setInterval(()=>{
    if(pedidos||redeOcupada||document.hidden||B.ler())return;
    if(!online){
       if(retorno&&Date.now()>=retorno&&tentativas<7)retomar();
       return
    }
    enviar('ver').catch(()=>{if(++falhas>=3)reagendar()})
 },620);
 function listar(){
    const lista=$('#presentes');if(!livro.open||!lista)return;
    const bloco=$('#desafio');
    const html=emDuelo()?'<p>Duelo com '+E(duelo.nome)+' · 1 ação por segundo. Defenda no momento do golpe.</p>'+acao('render/'+duelo.id,'Render-se'):
       duelo?.etapa==='aguarda'?'<p>'+E(duelo.nome)+(duelo.b===idLocal?' quer duelar.':' recebeu o seu desafio.')+'</p>'+(duelo.b===idLocal?acao('aceitar/'+duelo.id,'Aceitar duelo','destaque'):'')+acao('recusar/'+duelo.id,duelo.b===idLocal?'Recusar':'Cancelar desafio'):'';
    if(bloco.innerHTML!==html)bloco.innerHTML=html;
    const rows=Array.from(pilotos.values(),a=>{
       const d=distancia(a.dest,p);
       return '<div><span>'+E(a.nome)+' · '+Math.round(d)+' m'+(a.fala?'<br>'+E(a.fala):'')+'</span>'+acao('olhar/'+a.id,'Localizar')+(d<26&&equipe?.lider===idLocal&&equipe.estado==='grupo'&&!equipe.membros.some(t=>t.id===a.id)?acao('time/convidar-'+a.id,'Convidar'):'')+(d<=18&&!html&&!invasao()?acao('desafiar/'+a.id,'Desafiar'):'')+'</div>'
    }).join('')||'<p>Você é o primeiro por aqui. Convide alguém para entrar em '+E(local.nome)+'.</p>';
    if(lista.innerHTML!==rows)lista.innerHTML=rows;
    $('#desligar').hidden=emDuelo()
 }
 function comunidade(){
    if(!online&&retorno&&inscrito())return abrir('Multiplayer · '+local.nome,'Conexão interrompida',
       '<p id="retorno-rede">'+(tentativas<7?'Tentando reconectar. Seu progresso local continua disponível.':'Confira sua conexão para voltar à frota.')+'</p>'+acao('conectar','Tentar agora')+acao('desconectar','Jogar solo'));
    if(!online)return abrir('Multiplayer · '+local.nome,'Encontrar jogadores','<p>Ao entrar na frota, você compartilha nome do capitão, visual e posição com outros jogadores desta ilha. Converse, marque um encontro e desafie quem estiver perto.</p>'+acao('conectar','Entrar na ilha online','destaque')+acao('sair','Continuar solo'));
    abrir('Multiplayer · '+local.nome,'Capitães na ilha','<article id="desafio"></article><article id="sala-online"></article><article id="presentes"></article><p>Conversa em até 26 m. A última mensagem aparece por 20 segundos.</p><div><input id="frase" placeholder="Diga algo à tripulação…" aria-label="Mensagem aos jogadores próximos" maxlength="140">'+acao('falar','Enviar','destaque')+'</div><button id="voz-time" data-op="time/falar">Enviar ao grupo</button><aside id="desligar">'+acao('desconectar','Jogar solo')+link('amigos.html','Amigos')+link('governo.html#tripulacoes','Cofre e tripulação')+'</aside>');
    listar();painelEquipe();$('#frase').onkeydown=e=>{if(e.key==='Enter')$('[data-op=falar]').click()}
 }
 async function social(k,valor){
    if(k==='time'){
       const [op,id]=valor.split('-');
       if(op==='falar'){await time('falar',{texto:$('#frase').value});$('#frase').value='';return}
       if(op==='resgate')return time('lutar',{golpe:'resgate',id:+id});
       return time(op,id?{id:+id}:{})
    }
    if(k==='conectar'){if(!pedidos)await conectar();return comunidade()}
    if(k==='desconectar'){
       retorno=0;tentativas=0;localStorage.removeItem(lembrar);
       try{await enviar('sair')}finally{retorno=0;desligar();localStorage.removeItem(lembrar);fechar()}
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
    let previa;
    try{
       const rival=adversario();
       if(!rival)return dizer('Aguardando o adversário. Você pode se render em Multiplayer.');
       const op=k==='forte'?'golpe':k,ataque=op==='golpe'||op==='poder';
       if(ataque)eu.o.rotation.y=atan2(rival.dest.x-p.x,rival.dest.z-p.z);
       previa=anteciparOnline(k);
       await enviar('golpe',{id:duelo.id,op:tecnicas[op],gesto:k});
       if(ataque){if(op==='poder')aro(p,0x72ffff,6)}
       else if(k==='aparar')eu.guarda=tempo+.62;
       else{eu.esquiva=tempo;const d=movimento();eu.dx=d.x;eu.dz=d.z}
       Era.som(ataque?'corte':'defesa')
    }catch(e){cancelarAntecipacao(previa);dizer(e.message,1600)}finally{lutarOnline.ocupado=false}
 }
 if(inscrito()){retorno=Date.now();retomar()}


 // Atividades de campo, tarefas de campanha e diálogos.
 const dia=()=>Math.floor(Date.now()/86400000);
 function sitio(k){
   if(/^fera[0-9]+$/.test(k))return monstros[Number(k.slice(4))];
   return destinos.find(v=>v.chave===k?.replace(/^trilha/,'rota'))
 }
 const opcoes=()=>acao('sair','Retomar')+link('cidade.html','Cidade clássica')+link('mundo.html','Navegar no mar')+link('aventura.html','Atlas')+link('navio.html','Meu navio')+link('inventario.html','Equipamentos')+link('aventuras.html','Poderes e profissão')+link('batalha.html','Batalha por turnos')+link('porto-livre.html','Porto Livre')+link('governo.html','Grand Line')+link('governo.html#nuvem','Backup')+link('lobby.html','Voltar ao lobby');
 function orientacao(){
    const s=B.estado();
    if(s.destinoFinal&&Object.hasOwn(Portos,s.destinoFinal)&&s.destinoFinal!==ref)return link(Expedicao.rota(s.destinoFinal,s.parada?.ref===s.destinoFinal?s.parada.i:null),'Continuar até '+Portos[s.destinoFinal].nome,'destaque');
    return ''
 }
 function painel(k){
    if(emDuelo())return comunidade();
    const s=B.estado(),pr=RpgSistemas.obterProgresso(Era.ler('ultimoPersonagem',{}));
    if(k==='opcoes')return abrir(local.mar,local.nome,'<p>'+E(Era.nome)+' · Nível '+pr.nivel+' · '+pr.berris.toLocaleString('pt-BR')+' B</p>'+orientacao()+acao('trilha/diario','Crônica da aurora','destaque')+acao('trilha/talentos','Especializações')+acao('ajustes','Gráficos e interface')+acao('foto','Fotografar')+opcoes()+'<hr>'+acao('ajuda','Controles')+acao('som',localStorage.costaSom==='0'?'Ativar música':'Silenciar música')+acao('zoom','Alternar câmera')+acao('resgate','Voltar à trilha'));
    if(k==='tarefas'){
       const lista=Contratos.ativos(Contratos.estado());
       const tarefas=lista.map(c=>{
         const t=Contratos.tarefas[c.passos[c.etapa]];
         return `<div><span>${E(c.titulo)} · ${c.etapa}/${c.passos.length}<br>${t?E(t[0]):'Recompensa disponível'}</span>${link(Contratos.link(c),t?'Ir à etapa':'Resgatar')}</div>`
       }).join('');
       return abrir('Diário · '+local.nome,'Missões',acao('rumo','Expedição · '+Expedicao.registro(ref).visitados.length+'/3 · '+proxima().nome,'destaque')+'<p>Visite os três cristais no mapa e desvende a câmara. Converse na taverna para decidir o futuro do porto.</p>'+acao('trilha/diario','Crônica da aurora · '+aventura.etapa+'/24','destaque')+acao('trilha/grupo','Companheiros')+acao('trilha/mapa','Fragmentos')+tarefas+(!lista.length?'<p>Converse com Nara no caminho da vila ou aceite um contrato no quadro.</p>':'')+link('missoes.html','Quadro de missões','destaque')+
        '<p>'+(s.entrega3d?.ref===ref?'Entregue a carta de Ivo no cais.':'Ivo oferece entregas na praça.')+'</p>'+acao('marcar/'+(s.entrega3d?.ref===ref?'porto':'correio'),'Marcar no mapa')+acao('marcar/','Seguir campanha'))
    }
    if(k==='bolsa'){
       const inv=Era.inventario(),vida=B.vital();
       return abrir(inv.length+' / 120 espaços','Mochila · '+vida.hp+' HP',inv.filter(i=>B.cura(i)>0||i.equipado).map(i=>'<div><span>'+E(i.nome)+' ×'+Number(i.quantidade||1)+'</span>'+(B.cura(i)?acao('usar/'+i.id,'+'+B.cura(i)+' HP')+acao('rapido/'+i.id,'✚'):'Equipado')+'</div>').join('')+'<p>'+E(Object.entries(s.recursos||{}).filter(([,n])=>n>0).map(([t,n])=>t+' ×'+n).join(' · ')||'Colete recursos na ilha.')+'</p>'+link('inventario.html','Abrir inventário','destaque'))
    }
    if(k==='pessoas')return comunidade()
 }
 function semFoco(){B.mudar({guiaIlha:null});atualizarMissao()}
 function interagir(a,interno=false){
    if(emDuelo()||!a||a.oculto||livro.open||distancia(a.p,p)>3.2)return;
    const s=B.estado(),tag=local.nome,k=a.chave;
    if(a.predio!=null&&!interno)return dentro(a);
    if(a.tipo==='rota'){
      if(!a.visto)return dizer('Chegue até o cristal.');
      if(trilhas.avancar('trilha'+a.numero,corrida||teclas.has('shift')||eu.vel.length()>6))return;
      return trilhas.visitar(a.numero)
    }
    if(foco===a)semFoco();
    Era.som('voz');
    if(trilhas.avancar(k,corrida||teclas.has('shift')||eu.vel.length()>6))return;
    if(a.morador){
       const {dica,destino}=a.morador,meta=sitio(destino);
       const registro=meta.tipo==='rota'?(meta.visto?' · descoberto':' · por descobrir'):'';
       return abrir(E(tag),E(a.nome),'<p>'+E(dica)+'</p><p>'+E(meta.nome+registro)+' · '+Math.round(distancia(p,meta.p))+' m</p>'+
          acao('marcar/'+destino,'Marcar '+E(meta.nome),'destaque')+acao('marcar/','Seguir campanha'))
    }
    if(k==='cofre')return abrir('Fragmentos','Um brilho no solo',acao('trilha/cofre','Desenterrar','destaque'));
    if(k==='fruto')return abrir('Pomar','Fruta misteriosa','<p>Consumir uma fruta fixa seu poder. Você pode guardar o fruto antes de decidir.</p>'+acao('trilha/fruta','Recolher','destaque'));
    if(a.tipo==='recurso'){
       limpar();
       return Expedicao.habilidade(a.nome,a.indice%2&&a.indice>=3?1:2,()=>{
       const s=B.estado(),mapa=s.coleta3d||{},id=ref+'-'+a.indice;
       if(mapa[id]>Date.now())return recursos();
       const bau=a.indice<3;
       if(bau&&!B.ganhar({nome:'Baú da enseada',tipo:'tesouros',raridade:'Raro',origem:local.nome}))return dizer('Mochila cheia.');
       const recurso=a.indice%2?'Ervas':'Minério',r=s.recursos||{};
       if(!bau)r[recurso]=(r[recurso]||0)+1;
       mapa[id]=Date.now()+(bau?3600000:90000);
       B.mudar({coleta3d:mapa,recursos:r,materia:s.materia+(bau?1:0)});
       if(!bau)Contratos.registrar(a.indice%2?'ervas':'mina');
       emitir(a.p,bau?0xffd239:0x78fbdb,.57,19,2.25,true);
       dizer(bau?'Baú da enseada · +1 lingote':recurso+' +1');Era.som('premio');recursos();atualizarMissao()
       })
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
    if(k==='medica'&&Expedicao.registro(ref).destino==='abrigo')return abrir('Mina','A vila agradece','<p>Tratamento gratuito para quem salvou a enfermaria.</p>'+acao('curar','Tratar ferimentos'));
    if(k==='medica')return abrir('Curandeira · '+tag,'Mina','<p>Com uma erva da trilha faço uma compressa. Ela restaura 120 HP. Traga duas para fabricar um tônico de viagem.</p>'+acao('curar','Tratar ferimentos','destaque')+acao('tonico','Fabricar tônico')+acao('marcar/torre','Onde procurar'))
    if(k==='porto')return abrir(tag,'Docas',(travessia?acao('oculta','Explorar '+travessia.nome,'destaque'):'')+(s.entrega3d?.ref===ref?acao('entregar','Entregar carta · 320 B','destaque'):'')+orientacao()+'<p>Você pode circular livremente nesta ilha. Ao zarpar, todos os passageiros ficam a bordo até a chegada.</p>'+link('navio.html','Explorar o navio','destaque')+link('aventura.html','Traçar rota')+link('mundo.html','Mar aberto')+acao('marcar/pesca','Pescar no píer'))
    if(k==='pesca')return abrir('Pesqueiro','O reflexo das escamas','<p>Os peixes-lanterna seguem a sombra das velas. Guarde a pesca para preparar atum na cozinha do navio.</p>'+acao('pescar','Lançar a linha','destaque')+link('navio.html#tripulacao','Cozinha'))
    if(k==='loja'){
       if(ref==='east-shells')Contratos.registrar('mercado');
       const valor=preco();
       return abrir('Mercadora · '+tag,a.nome,'<p>Compro o minério da ilha por '+valor+' Berris a unidade. O preço muda a cada dia conforme o porto.</p>'+link('loja.html','Armazém','destaque')+acao('vender','Vender 1 minério')+link('porto-livre.html','Lojas dos jogadores'))
    }
    if(k==='taverna'){
       if(ref==='east-foosha')Contratos.registrar('taverna');
       return abrir('Taberneira · '+tag,'Dora','<p>'+(ref==='east-foosha'?'Vi a vela negra além dos recifes. Os marinheiros estão famintos. Pesque no cais e grelhe o peixe na cozinha do navio.':'As patrulhas estão atrás de contrabandistas. No cais você encontra o jornal da frota.')+'</p>'+acao('marcar/pesca','Ir ao pesqueiro','destaque')+link('gazeta.html','Ler o jornal')+acao('diario','Missões')+acao('crise','Destino da vila'))
    }
    if(k==='forja')return bancada();
    if(k==='lar')return abrir(tag,'Alojamento','<p>Use a rede para recuperar o descanso e 50 HP. O registro de casas e bases fica no Porto Livre.</p>'+acao('dormir','Descansar','destaque')+link('porto-livre.html','Propriedades'))
    if(k==='ruina'){
       return abrir('Pedras antigas',a.nome,'<p>As inscrições avisam sobre uma fera que protege a passagem. Espere o círculo vermelho e apare o ataque antes do impacto.</p>'+acao('marcar/chefe','Procurar o guardião','destaque')+acao('rumo','Investigar pistas'))
    }
    abrir(tag,a.nome,'<p>'+E(roteiro.locais.join(' · '))+'</p>'+acao('rumo','Seguir trilha')+acao('mapa','Mapa da ilha'))
 }
 const preco=()=>80+Number(Expedicao.registro(ref).destino==='pacto')*40+(dia()+local.ordem*19)%46;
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
     if(k==='oculta'&&travessia&&distancia(p,sitio('porto').p)<3.2){
        fechar();return dentro(travessia)
     }
     if(k==='frotaBusca'&&Frota.inscrito()&&distancia(p,exploracao[2].p)<3.2){
        fechar();return Expedicao.habilidade('Sintonize a bússola da frota',3,async()=>{
          try{
             const r=await Onda.pedir('investigar',{local:ref});
             if(new Set(r.campanha.indicios.map(t=>t.split('-')[0])).size>=5&&!B.estado().farol){
                B.mudar({farol:true,ilhas:[...(B.estado().ilhas||[]),{nome:'Farol do Horizonte',id:'farol',descricao:'O último guardião esconde um mapa sob a torre.'}]});
                B.cena('Jornada final','Farol do Horizonte','O atlas revela o destino das pistas de cinco mares.')
             }
             const fruta=r.frutas?.some(f=>f.dono===r.eu&&!f.ativo);
             dizer((fruta?'Uma fruta aguarda identificação. ':'Pista registrada. ')+'Grand Line · Frutas e relíquias',3800)
          }catch(e){dizer(e.message,3400)}
        })
     }
     if(k==='camara'&&distancia(p,exploracao[2].p)<3.2&&Expedicao.registro(ref).visitados.length===3){
        fechar();return dentro(exploracao[2])
     }
     if(k==='rumo'){if(sala.ativo)sala.sair();marcar(proxima().chave);return fechar()}
     if(k==='crise')return decisao();
     if(k==='vila'&&!Expedicao.registro(ref).destino&&['abrigo','pacto','saque','abandono'].includes(valor)){
        Expedicao.salvar(ref,{destino:valor});
        if(valor==='saque')B.mudar({materia:s.materia+3});
        hostil=['saque','abandono'].includes(valor);
        Era.noticia(local.nome+' · '+valor,hostil?36000:1200);return ok('Destino registrado · '+valor)
     }
     if(k==='criar'&&Object.hasOwn(Expedicao.receitas,valor)){
       fechar();return Expedicao.habilidade(Expedicao.receitas[valor][0],2,()=>dizer(Expedicao.oficio(valor)))
     }
     if(k==='trilha')return trilhas.agir(valor);
     if(k==='foto'){if(online)return erro('Para pausar a ilha, entre no modo solo.');return iniciarFoto()}
     if(k==='ajustes')return ajustes();
     if(k==='repor'){localStorage.removeItem('hud_'+Era.nome);layout();return ajustes()}
     if(k==='qualidade'){localStorage.onda_grafico=valor;localStorage.onda_leve=valor==='0'?'1':'0';salvar();return location.reload()}
     if(k==='rapido'){B.mudar({rapido:valor});return ok('Provisão pronta · use 1 ou ✚')}
     if(k==='mapa')return mapa();
     if(k==='diario')return painel('tarefas');
     if(k==='marcar'){if(sala.ativo)sala.sair();marcar(valor);return fechar()}
     if(k==='som'){localStorage.costaSom=localStorage.costaSom==='0'?'1':'0';if(localStorage.costaSom==='0')$('#musica-fundo').pause();else som();return painel('opcoes')}
     if(k==='zoom'){zoom=zoom===1?.74:zoom<1?1.33:1;return fechar()}
     if(k==='ajuda')return abrir('Aventura em terceira pessoa','Como jogar','<p>Ande com WASD, setas ou controle virtual. Arraste a tela para girar. Corra com Shift ou leve o controle até a borda. Pule com Espaço e interaja com E.</p><p>J ataca e manter pressionado carrega até 100%. Alterne leves, saltos e pesados para evitar a adaptação. Um golpe pesado bem carregado rompe a guarda durante o preparo. Pule o anel azul e saia do roxo. Q apara, K esquiva, L libera o poder e F olha para o inimigo. Segure J ou aperte R para o golpe pesado. H ativa o Haki e 1 usa a provisão marcada com ✚. No controle, use os analógicos, A para pular, X para atacar, B para esquivar, Y para o poder e RB para interagir. O mapa abre com M e a mochila com I.</p>'+acao('sair','Entendi','destaque'))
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
        fechar();
        return Expedicao.habilidade('Fisgue o peixe',2,()=>{
           const rec=B.estado().recursos||{};
           rec['Peixe-lanterna']=(rec['Peixe-lanterna']||0)+1;B.mudar({recursos:rec,proximaPesca:Date.now()+12000});
           Contratos.registrar('pescar');atualizarMissao();dizer('Peixe-lanterna +1')
        })
     }
     if(k==='vender'||k==='fundir'){
        const n=k==='vender'?1:2;if(!(r['Minério']>=n))return erro('Minério insuficiente.');
        if(n===1){
          r['Minério']--;B.mudar({recursos:r});creditar(preco());return ok('+'+preco()+' Berris')
        }
        fechar();return Expedicao.habilidade('Fundir lingote',2,()=>{
          const s=B.estado(),r=s.recursos||{};
          if(!(r['Minério']>=2))return dizer('Minério insuficiente.');
          r['Minério']-=2;B.mudar({recursos:r,materia:s.materia+1});
          Contratos.registrar('forja');dizer('Lingote +1');atualizarMissao()
        })
     }
     if(k==='curar'||k==='tonico'){
        const n=k==='curar'?Number(Expedicao.registro(ref).destino!=='abrigo'):2;if(n&&!(r.Ervas>=n))return erro('Ervas insuficientes.');
        if(n<2&&v.hp>=v.max&&!s.feridoAte)return erro('Sua vida já está cheia.');
        if(n===2&&!B.ganhar({nome:'Tônico da trilha',tipo:'medicinais',cura:180}))return erro('Mochila cheia.');
        if(n<2){B.vida(v.hp+120);ferido=0}if(n)r.Ervas-=n;B.mudar({recursos:r,feridoAte:ferido});return ok(n<2?'Compressa aplicada.':'Tônico guardado.')
     }
     await social(k,valor)
   }catch(err){erro(err.message)}finally{pendente=false}
 };

 let hostil=['saque','abandono'].includes(Expedicao.registro(ref).destino),ferido=estado.feridoAte||0;
 if(viagem&&estado.parada?.ref===ref&&[0,1,2].includes(estado.parada.i)){
    marcar('rota'+estado.parada.i);B.mudar({parada:null})
 }else if(travessia)marcar('porto');
 else if(caminho.has('caca'))marcar('rota2');
 else if(caminho.has('explorar'))marcar(proxima().chave);
 else if(caminho.has('missao'))marcar(destinoTarefa(caminho.get('missao'))||'');
 else if(/^[012]$/.test(caminho.get('marco')))marcar('rota'+caminho.get('marco'));
 window.Mare?.cenario(cena);
 atualizarMissao();barras();requestAnimationFrame(quadro);
})();
