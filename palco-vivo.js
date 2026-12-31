// Um só cenário articulado atende ao encontro do bando, à travessia e ao treino.
(()=>{
 const T=window.THREE,B=Bordo;
 const salas=['Cabine','Convés','Canhões','Cozinha','Enfermaria','Oficina'];
 const xy=i=>[(i%3-1)*5.5,i>2?2.55:-2.4];
 const limite=(v,min,max)=>Math.max(min,Math.min(max,v));
 const acoes={j:'golpe',k:'aparar',l:'haki',' ':'esquiva'};
 let aberto=false;
 document.addEventListener('click',e=>{
   const b=e.target.closest('[data-palco]');
   if(!b||aberto)return;
   const d=document.createElement('dialog');
   d.id='palco-vivo';d.setAttribute('aria-label',b.textContent);document.body.append(d);d.showModal();aberto=true;
   d.addEventListener('close',()=>{aberto=false;d.remove()});
   try{entrar(d,b.dataset.palco)}catch(err){
     console.warn(err);d.textContent='Não foi possível abrir a cena 3D. Confira se a aceleração gráfica está ativa. ';
     const sair=document.createElement('button');sair.textContent='Voltar';sair.onclick=()=>d.close();d.append(sair)
   }
 });
 function entrar(d,modo){
   const defesa=modo==='defesa',treino=modo==='treino'||defesa,lobby=modo==='bando',visita=modo==='navio',s=B.estado();
   const nivel=Number(localStorage.onda_grafico||(localStorage.onda_leve==='1'?'0':'2'));
   d.innerHTML=`<div class="pc-fita"><div><small>${defesa?'Abordagem · defenda o convés':treino?'Arena · treino sem perdas':lobby?'Reunião do bando':'A bordo · convés'}</small><strong></strong><div class="pc-barras" ${treino?'':'style="display:none"'}>Você <meter max="100" value="100"></meter><meter max="100" value="100"></meter>Rival</div><p role="status"></p></div><div class="pc-ponte"><button aria-label="Alternar câmera" data-camera>◎</button><button aria-label="Fechar convés" data-sair>×</button></div></div>
   <div class="pc-base"><div class="pc-mover">${[...'wasd'].map((k,i)=>'<button data-mover="'+k+'">'+[...'↑←↓→'][i]+'</button>').join('')}</div>
   <div class="pc-comandos">${treino?'<button data-luta="aparar">Aparar</button><button data-luta="esquiva">Esquiva</button><button data-luta="haki">Haki</button><button class="pc-acao" data-luta="golpe">Golpe</button>':(visita?'<button data-servicos hidden>Serviços</button>':'')+'<button data-ir class="pc-acao">Explorar</button>'}</div></div>`;
   const $=q=>d.querySelector(q),titulo=$('strong'),aviso=$('p'),medidas=d.querySelectorAll('meter');
   const tempo=()=>performance.now()/1000;
   let falaAte=0;
   function dizer(t,duracao=2.2){aviso.textContent=t;falaAte=tempo()+duracao}
   const sair=()=>d.close();$('[data-sair]').onclick=sair;
   const render=new T.WebGLRenderer({antialias:nivel>0,powerPreference:nivel>1?'high-performance':'low-power'});
   const canvas=render.domElement;d.append(canvas);
   const cena=new T.Scene(),camera=new T.PerspectiveCamera(45,1,.1,130);
   cena.background=new T.Color(0xffd7ad);cena.fog=new T.FogExp2(0xffe0c5,.023);
   const sol=new T.DirectionalLight(0xffebcb,1.33);sol.position.set(-7,14,6);
   cena.add(sol,new T.HemisphereLight(0xfffaff,0xb9a4a3,1.41));
   const pinturas=new Map(),geos=new Map();
   function objeto(forma,cor,x,y,z,pai=cena){
     if(!pinturas.has(cor))pinturas.set(cor,new T.MeshStandardMaterial({color:cor,roughness:.79}));
     const o=new T.Mesh(forma,pinturas.get(cor));o.position.set(x,y,z);pai.add(o);return o;
   }
   function geo(tipo,...a){
      const id=tipo+a.join('_');if(!geos.has(id))geos.set(id,new T[tipo](...a));
      return geos.get(id);
   }
   const cubo=(cor,x,y,z,w,h,p,padre)=>objeto(geo('BoxGeometry',w,h,p),cor,x,y,z,padre);
   const tubo=(cor,x,y,z,r,h,top=r,padre)=>objeto(geo('CylinderGeometry',top,r,h,12),cor,x,y,z,padre);
   const bola=(cor,x,y,z,r,padre)=>objeto(geo('SphereGeometry',r,10,8),cor,x,y,z,padre);
   const negro=0x213450,roble=0x753c31,oro=0xffc558,hueso=0xffedc0;
   const agua=objeto(new T.PlaneGeometry(145,145,64,64),0x138ea6,0,-1.4,0);
   agua.rotation.x=-Math.PI/2;
   const mare={value:0};window.Mare?.superficie(agua,'mar',mare);
   const ondas=agua.geometry.attributes.position;
   const espuma=Array.from({length:nivel?58:18},(_,j)=>cubo(j%3?0x75ded2:0xfff7d5,Math.random()*54-27,-1.1,Math.random()*34-27,.4+Math.random()*2,.044,.08));
   for(const a of [-1,1]){
     for(let i=0;i<7;i++)tubo(i%2?0x31717a:0x276478,20*a+i*1.5,1,-21+i*2,6,3+i,1.6);
     for(let i=0;i<6;i++)bola(hueso,a*(15+i*1.6),8+Math.sin(i),-26,2);
   }
   for(let j=0;j<22;j++){
     const z=(j-10.5)*.46;
     const larg=18-Math.pow(Math.abs(z)*.252,4);
     const prancha=cubo([0xbb6d43,0xc47a4f,0xb86a43,0xd58852][j%4],0,-.16,z,larg,.32,.453);
     window.Mare?.superficie(prancha,'deck');
     for(let k=-1;k<=1;k++)cubo(0x824835,k*5+(j%3-1)*1.38,.001,z,.035,.008,.453)
   }
   for(const k of [-1,1]){
      cubo(roble,0,-.58,4.91*k,16,1,.44);
      cubo(oro,0,-.33,5.14*k,16,.11,.04);
      for(let i=-7;i<=7;i+=2){
        cubo(roble,i,.29,4.87*k,.24,.88,.24);cubo(oro,i,.74,4.87*k,.28,.11,.28)
      }
      cubo(roble,0,.59,4.87*k,16,.15,.16);
      for(let i=-4;i<=4;i+=2)cubo(roble,k*(8.87-.049*i*i),.35,i,.24,.84,.24);
      for(const i of [-1,1])cubo(roble,k*8.56,.66,i*2.1,.15,.19,4.59).rotation.y=-k*i*.2
   }
   const mastil=0x824332;
   for(const k of [-1,1]){
     tubo(mastil,3.6*k,3,-4.55,.24,7,.164);
     for(let j=0;j<4;j++)tubo(j%2?oro:negro,3.6*k,.33+.22*j,-4.55,.274,.12);
     cubo(mastil,3.6*k,5.2,-4.55,6.8,.156,.163);
     for(let i=0;i<10;i++){
       const dx=i*.6-2.7;
       cubo(i===2||i===7?s.cor:hueso,3.6*k+dx,4,-4.5+Math.cos(dx*.48)*.45,.608,2.4,.075).rotation.y=Math.sin(dx*.48)*.2
     }
     for(let lado of [-1,1]){
       const x=3.6*k+lado*2.88;
       tubo(oro,x,4.11,-4.41,.043,2.66);
       tubo(negro,x,2.73,-4.41,.089,.23);
       for(let i=0;i<5;i++)tubo(hueso,x,2.22+i*.098,-4.41,.053,.084);
     }
     const corda=tubo(hueso,5.6*k,2.77,-4.55,.035,6.25);corda.rotation.z=k*.7
   }
   const cajas=[],bloqueios=[],animais=[],rotulos=[],membros=new Map();
   function etiqueta(p,texto,h,eu=false){
      const l=document.createElement('span');l.textContent=texto;l.className='pc-label'+(eu?' eu':'');d.append(l);
      rotulos.push({p,l,h});return l
   }
   function caixote(x,z){
      const p=new T.Group();p.position.set(x,0,z);cena.add(p);
      cubo(0x9b4e2c,0,.495,0,1.01,.97,1,p);
      for(const k of [-1,1]){
         cubo(0xffbc6d,0,.5,k*.51,1.24,.112,.04,p).rotation.z=k*.78;
         cubo(negro,k*.384,.49,0,.078,1.023,1.033,p)
      }
      cubo(oro,0,1.01,0,.34,.042,.46,p);
      cajas.push(p);bloqueios.push(p);
   }
   const acu=0x25cede;
   if(!treino){
     // Estante de mapas, aquário, instrumentos, fogão, enfermaria e bancada.
     for(const x of [-7.4,-5.1])cubo(roble,x,1.21,-4.1,.19,2.42,.61);
     for(let i=0;i<3;i++){
        cubo(roble,-6.25,.15+i*.79,-4.1,2.56,.13,.67);
        for(let j=0;j<9;j++)cubo([negro,oro,0xc44130,0x4f8782][(i+j)%4],-7.19+j*.23,.49+i*.79,-4.15,.195,.57+.07*Math.cos(j),.52)
     }
     for(let i=0;i<Math.min(4,s.vitorias||0);i++)tubo(oro,-7+i*.5,2.06,-4.12,.047,.61,.21);
     cubo(0x116578,0,.77,-4.07,3.85,1.54,.6);
     for(const k of [-1,1]){
       cubo(oro,k*1.84,.86,-3.67,.053,1.39,.049);
       for(let j=0;j<4;j++)cubo(j%2?0x19a18e:0x53cdad,k*(1.09+.17*j),.426,-3.711,.09,.61+.2*Math.cos(j),.046).rotation.z=.29*Math.sin(j*2)
     }
     for(let i=0;i<8;i++)bola(0x71e5ff,Math.sin(i*1.7)*1.51,.52+i*.115,-3.69,.018+i%3*.016);
     for(const y of [.14,1.54])cubo(mastil,0,y,-4.13,4,.175,1.24);
     for(let j=0;j<6;j++){
       const peixe=new T.Group();cena.add(peixe);peixe.position.set(1.39*Math.cos(2.4*j),.44+j*.16,-3.56);
       const modelo=Fauna.criar('peixe'+j%3,peixe);
       peixe.rotation.y=Math.PI/2;
       animais.push({peixe,modelo})
     }
     for(const x of [5.48,7.13]){
       cubo(mastil,x,.32,-4,1.16,.64,1.21);
       tubo(negro,x,.83,-4,.32,1.61,.237).rotation.x=1.73;
       tubo(oro,x,.94,-4.61,.31,.103).rotation.x=1.73
     }
     for(const x of [-6,0,6]){
       cubo(mastil,x,.411,4.21,2.5,.812,.93);
       cubo(x===0?hueso:0xd98752,x,.86,4.21,2.66,.12,1.06);
       if(x===0){for(const k of [0,1])cubo(0xe62f28,0,.94,4.21,k?.74:.22,.04,k?.22:.74)}
       else if(x===-6){tubo(negro,x,1.16,4.21,.33,.48,.42);tubo(0xff9835,x,1.42,4.21,.384,.053)}
       else for(let i=0;i<3;i++)cubo(negro,x-.6+i*.59,1.016,4.21,.22,.19,.76).rotation.y=-.29;
     }
   }
   if(treino){for(const x of [-4.6,4.6])for(const z of [-2,2])caixote(x,z);caixote(0,-1.4);caixote(0,1.4)}
   function pessoa(nome,modelo,raca,x,z,principal=false){
      const b=Estaleiro.criar(Estaleiro.limpar(modelo||{}),principal?Era.inventario():Equipagem.observar(modelo),Linhagens.ler(raca));
      const p=b.raiz;p.scale.multiplyScalar(.52);p.position.set(x,0,z);cena.add(p);
      const sombra=tubo(0x68342a,x,.022,z,.48*b.altura,.02);sombra.scale.z=.74;
      const l=etiqueta(p,nome,b.altura*2.43,principal);
      return {p,b,l,sombra,x,z,vida:100,anim:0,ataque:0,defesa:0,esquiva:0,efeito:0}
   }
   const eu=pessoa(Era.nome,Estaleiro.aparencia(),Linhagens.atual().nome,treino?-2.1:0,.1,true);
   const rival=treino?pessoa('Corsário do sul',{roupa:'#9f2338',cabelo:'#743327',chapeu:2,acessorio:4,pele:'#cb8254'},'Oni',2.1,.1):null;
   if(treino){eu.p.rotation.y=1.57;rival.p.rotation.y=-1.57}
   const pos=a=>a.p.position,dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
   const anel=objeto(geo('TorusGeometry',.62,.036,6,42),0xffdc53,0,.037,0);
   anel.rotation.x=Math.PI/2;
   const pulso=objeto(geo('TorusGeometry',1,.048,5,48),0x9cebff,0,.3,0);
   pulso.visible=false;pulso.rotation.x=Math.PI/2;
   let eco=0,tamanho=1;
   function onda(p,t,cor){
     eco=tempo();tamanho=t;pulso.position.set(p.x,.43,p.z);
     pulso.material=pinturas.get(cor)||pulso.material;pulso.visible=Era.mov;
   }
   let sincronizando=false;
   async function juntar(){
     if(treino||sincronizando||document.hidden||!Frota.inscrito()||visita&&!B.ler()?.rede)return;
     sincronizando=true;
     try{
       const lista=await Onda.extra('grupo',{raca:Linhagens.atual().nome,modelo:Equipagem.compartilhar(Estaleiro.aparencia(),Era.inventario())});
       if(!d.open)return;
       for(const [id,m] of membros)if(!lista.some(a=>a.id===id)){m.l.hidden=true;m.sombra.visible=m.p.visible=false}
       lista.forEach((a,i)=>{
         const [x,z]=lobby?[[1.38,-1.38,3.4,-3.4,5.6,-5.6][i%6],i<6?-.44:2.2]:xy(Math.max(0,salas.indexOf(a.sala)));
         const visual=JSON.stringify([a.modelo,a.raca]),antigo=membros.get(a.id);
         if(!antigo||antigo.visual!==visual){
            if(antigo){
               cena.remove(antigo.p,antigo.sombra);antigo.l.remove();
               const indice=rotulos.findIndex(o=>o.p===antigo.p);if(indice!==-1)rotulos.splice(indice,1);
               antigo.b.malha?.skeleton.dispose();const pecas=new Set();antigo.p.traverse(o=>{if(o.isMesh){pecas.add(o.geometry);pecas.add(o.material)}});pecas.forEach(o=>o.dispose())
            }
            const novo=pessoa(a.nome,a.modelo,a.raca,x,z);novo.visual=visual;membros.set(a.id,novo)
         }
         const m=membros.get(a.id);m.p.visible=m.sombra.visible=true
       })
     }catch{dizer('Sem conexão com o bando. O convés continua disponível.')}finally{sincronizando=false}
   }
   juntar();
   const rolar=setInterval(juntar,11500);
   const controle=new AbortController(),on=(alvo,n,f)=>alvo.addEventListener(n,f,{signal:controle.signal});
   on(document,'presenca3d',e=>{for(const i of e.detail){
     const p=membros.get(i.jogador);if(p){p.x=(i.x-50)*.17;p.z=i.y>55?2.2:-1.8}
   }});
   const teclas=new Set(),toques=new Map();
   const direcionais={arrowleft:'a',arrowright:'d',arrowup:'w',arrowdown:'s'};
   let alvo,sala=1,perto=false,zoom=false,fim=false,perigo=0,limiteIA=0,combo=0,energia=0,ultimoEnvio=0;
   const ponto=new T.Vector3(),raio=new T.Raycaster(),chao=new T.Plane(new T.Vector3(0,1,0),0);
   const ajustar=()=>{camera.aspect=d.clientWidth/d.clientHeight;camera.updateProjectionMatrix();render.setPixelRatio(Math.min([1,1.25,1.65,2][nivel]||1,devicePixelRatio));render.setSize(d.clientWidth,d.clientHeight,false)};
   ajustar();on(window,'resize',ajustar);$('[data-camera]').onclick=()=>zoom=!zoom;
   canvas.onpointerdown=e=>{
     const r=canvas.getBoundingClientRect();
     raio.setFromCamera({x:(e.clientX-r.left)*2/r.width-1,y:1-(e.clientY-r.top)*2/r.height},camera);
     if(raio.ray.intersectPlane(chao,ponto)){
       alvo={x:limite(ponto.x,-7.8,7.8),z:limite(ponto.z,-3.15,3.15)};
       anel.position.set(alvo.x,.037,alvo.z)
     }
   };
   function mover(a,x,z){
     const p=pos(a),outro=a===eu?rival:eu;
     const livre=(x,z)=>!bloqueios.some(c=>c.visible&&Math.abs(c.position.x-x)<.82&&Math.abs(c.position.z-z)<.82)&&(!treino||dist({x,z},pos(outro))>.77);
     x=limite(x,-7.8,7.8);z=limite(z,-3.13,3.13);
     if(livre(x,p.z))p.x=x;if(livre(p.x,z))p.z=z;
   }
   const direcao=()=>[Number(teclas.has('d'))-Number(teclas.has('a')),Number(teclas.has('s'))-Number(teclas.has('w'))];
   const traco=treino?Movimento.efeitos(cena):null;
   function lutar(tipo){
     const t=tempo(),p=pos(eu),q=pos(rival);
     if(fim||t-eu.ataque<.32||eu.esquiva>t||eu.defesa>t)return;
     const [x,z]=direcao(),dx=x||z?x:p.x-q.x,dz=x||z?z:p.z-q.z;
     if(tipo==='esquiva'){
        const f=2.1/Math.max(.1,Math.hypot(dx,dz));
        eu.desvio={x:dx*f,z:dz*f,fracao:0,inicio:t};
        eu.b.acao=null;
        alvo=null;eu.esquiva=t+.39;eu.ataque=t;Era.som('passo');return
     }
     if(tipo==='aparar'){eu.defesa=t+.53;eu.ataque=t;dizer('Guarda erguida',.48);return}
     const haki=tipo==='haki';
     if(haki&&energia<3)return dizer('Acerte três golpes para carregar o Haki.',1.2);
     combo=t-eu.ataque<1.05&&combo<3?combo+1:1;
     eu.ataque=t;eu.anim=t+.32;
     const acao=Movimento.iniciar(eu.b,t,haki?'poder':'leve');
     eu.contato=contato=>{
     if(haki)energia=0;
     const raio=haki?4.65:eu.b.kit?.perfil.longo?8:eu.b.kit?.perfil.haste?3.24:1.87;
     const caixas=cajas.filter(c=>c.visible&&dist(p,c.position)<raio);
     caixas.forEach(c=>c.visible=false);
     onda(p,raio,haki?oro:hueso);Era.som(haki?'raio':'metal');
     if(dist(p,q)>raio){combo=0;dizer(caixas.length?'Cobertura quebrada!':'Chegue mais perto.',.8);return}
     energia=Math.min(3,energia+(haki?0:1));
     rival.vida-=haki?31:6+combo*2;rival.efeito=contato+.24;
     traco.acertar(contato,p,q,.47,haki||combo===3);
     dizer(haki?'Haki · onda de impacto':'Sequência ×'+combo,.86);
     mover(rival,q.x+(q.x-p.x)*.29,q.z+(q.z-p.z)*.29)
     };
     eu.instante=acao?.contato??t;
   }
   function usar(){
     if(treino)return;
     if(lobby){sair();location.href="navio.html";return}
     if(!perto){const [x,z]=xy(sala);alvo={x,z};return}
     teclas.clear();alvo=null;
     document.querySelector('[data-sala="'+sala+'"]').click();
     Turno.iniciar(sala)
   }
   if(visita)$('[data-servicos]').onclick=()=>{
     if(!perto)return;
     sair();document.querySelector('[data-sala="'+sala+'"]').click();
     document.getElementById('ordens').scrollIntoView({block:'center'})
   }
   if(!treino)$('[data-ir]').onclick=usar;
   for(const b of d.querySelectorAll('[data-mover]')){
      b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);toques.set(e.pointerId,b.dataset.mover);teclas.add(b.dataset.mover);alvo=null};
      b.onlostpointercapture=e=>{teclas.delete(toques.get(e.pointerId));toques.delete(e.pointerId)}
   }
   d.querySelectorAll('[data-luta]').forEach(b=>b.onclick=()=>lutar(b.dataset.luta));
   on(window,'keydown',e=>{
      if(document.querySelector('#turno[open]'))return;
      const k=e.key.toLowerCase(),m=direcionais[k]||k;
      if(!['a','s','d','w','e',...Object.keys(acoes)].includes(m))return;
      e.preventDefault();e.stopPropagation();
      if(e.repeat)return;
      if(m==='e')usar();else if(acoes[m]){if(treino)lutar(acoes[m])}else{alvo=null;teclas.add(m)}
   });
   on(window,'keyup',e=>{const k=e.key.toLowerCase();teclas.delete(direcionais[k]||k)});
   on(window,'blur',()=>teclas.clear());
   function ia(t,dt){
     const q=pos(rival),p=pos(eu),dx=p.x-q.x,dz=p.z-q.z,delta=dist(q,p);
     virar(rival,Math.atan2(dx,dz),dt);virar(eu,Math.atan2(-dx,-dz),dt);
     if(perigo&&t>perigo){
       perigo=0;limiteIA=t+1.05;rival.anim=t+.32;
       if(eu.defesa>t&&delta<2.3){rival.vida-=16;energia=Math.min(3,energia+1);dizer('Contra-ataque perfeito!',1);onda(q,1.1,oro)}
       else if(delta<2.25&&eu.esquiva<t){eu.vida-=13;eu.efeito=t+.3;dizer('Você sofreu 13 de dano.',.86)}
       else dizer('Evitou o ataque!',.8);
       Era.som('metal')
     }else if(!perigo&&t>=limiteIA){
       if(delta<1.64){perigo=t+.84;Movimento.iniciar(rival.b,perigo-.14);rival.l.textContent='⚠ Golpe à vista';dizer('Apare ou esquive!',.81)}
       else{
         const v=2.42*dt/delta,x=q.x,z=q.z;
         mover(rival,q.x+dx*v,q.z+dz*v);
         if(Math.hypot(q.x-x,q.z-z)<.4*dt)mover(rival,q.x-Math.sign(q.x)*dt*1.5,q.z-Math.sign(q.z)*dt*2.3);
       }
     }
     if(!perigo)rival.l.textContent='Corsário do sul';
     rival.l.style.background=perigo?'#b41b27':'#162e49';
     medidas[0].value=eu.vida;medidas[1].value=rival.vida;
     titulo.textContent='Haki  '+('◆'.repeat(energia)+'◇'.repeat(3-energia));
     if(eu.vida<=0||rival.vida<=0){
        fim=true;zoom=true;
        const ganhou=rival.vida<=0;titulo.textContent=ganhou?'Vitória no convés':defesa?'Convés tomado':'Treino encerrado';
        const atual=B.estado();
        if(defesa&&ganhou&&!(atual.proximaDefesa>Date.now())&&Era.ler('ultimoPersonagem',{}).nome===Era.nome){
           B.mudar({proximaDefesa:Date.now()+300000,materia:atual.materia+1,passos:(atual.passos||0)+1,defesas:(atual.defesas||0)+1});
           Contratos.registrar('treino');document.dispatchEvent(new Event('banquete'));
           dizer('Invasor repelido · +1 lingote de salvamento. Nova recompensa em 5 minutos.',9999)
        }else dizer(defesa?(ganhou?'Convés protegido. Espere a próxima recompensa.':'Apare o golpe no instante do aviso vermelho.'):'Treino livre · seu HP e inventário foram preservados.',9999);
        (ganhou?rival:eu).p.rotation.z=1.15;Era.som(ganhou?'premio':'onda');
        $('.pc-comandos').innerHTML='<button class="pc-acao">Treinar de novo</button>';
        if(defesa)$('.pc-comandos button').textContent='Defender novamente';
        $('.pc-comandos button').onclick=()=>{sair();setTimeout(()=>document.querySelector('[data-palco='+modo+']').click(),80)};
     }
   }
   function virar(a,alvo,dt){
      const r=a.p.rotation,delta=alvo-r.y;
      r.y+=Math.atan2(Math.sin(delta),Math.cos(delta))*(1-Math.exp(-17*dt))
   }
   function animar(a,t,dt){
     const {b,p}=a;
     const taxa=1-Math.exp(-14*dt);
     const dx=(p.position.x-(a.ultimoX??p.position.x))/Math.max(.001,dt);
     const dz=(p.position.z-(a.ultimoZ??p.position.z))/Math.max(.001,dt);
     a.ultimoX=p.position.x;a.ultimoZ=p.position.z;
     const vel=Math.hypot(dx,dz);
     a.ritmo=(a.ritmo||0)+(Math.min(1,vel/2.55)-(a.ritmo||0))*taxa;
     a.fase=(a.fase||0)+dt*Movimento.ritmo(b,vel);
     const v=a.ritmo,f=a.fase,golpe=b.mare?0:Math.sin(Math.PI*limite((a.anim-t)/.34,0,1)),def=b.mare?0:Number(a.defesa>t);
     for(let j=0;j<2;j++){
        const k=j?1:-1,passo=Math.sin(f)*k*v,dobra=.064+Math.max(0,-Math.cos(f)*k)*v*.84;
        b.joelhos[j].rotation.x=dobra;
        b.pernas[j].rotation.x=.64*passo-.5*dobra;
        b.bracos[j].rotation.x=-passo*.69+.17*v-.13-(j?.34:2.09)*golpe-1.19*def;
        b.cotovelos[j].rotation.x=-.117-v*.61-def*.44;
        b.capas[j].rotation.x=.21*Math.abs(passo);b.capas[j].rotation.y=k*(.034+.175*v);
     }
     b.echarpe.rotation.x=-.29-v*.68;b.cauda.rotation.x=.081+.41*v;
     b.tronco.rotation.z+=(Number(a.efeito>t)*-.38-b.tronco.rotation.z)*taxa;
     b.tronco.rotation.y=Math.sin(f)*.17*v-.82*golpe;
     b.cabeca.rotation.y=-b.tronco.rotation.y*.59;
     b.tronco.position.y=b.base+(Era.mov?.017*Math.cos(t*3):0)-.061*v*Math.abs(Math.sin(f));
     if(Era.mov){
       for(const [j,[mecha,inicio]] of b.mechas.entries())mecha.rotation.z=inicio+Math.sin(t*3.3-j*.19)*(.03+v*.076);
       for(const olho of b.olhos)olho.scale.y=.09+.91*Math.min(1,Math.abs(t%4-2)*13);
       b.asas.forEach((asa,i)=>asa.rotation.y=Math.sin(t*3)*.23*(i===0?-1:1))
     }
     if(b.mare){
       for(const [j,br] of b.bracos.entries())br.rotation.z=(j?1:-1)*.106;
       b.tronco.position.y=b.base+(Era.mov?.017*Math.cos(t*3):0);
       Movimento.passos(b,f,v,vel,dx,dz,p.rotation.y,{dt,pronto:treino&&!fim?1:0,tempo:Era.mov?t:0,inclinacao:a.efeito>t?-.28:0,
          esquiva:Math.sin(Math.PI*limite((a.esquiva-t)/.39,0,1))});
       a.guarda=(a.guarda||0)+(Number(a.defesa>t)-(a.guarda||0))*(-Math.expm1(-23*dt));
       Movimento.pose(b,t,a.guarda)
     }
     b.mover?.(Era.mov?t:0);
     p.position.y+=(Number(a.esquiva>t)*.22-p.position.y)*taxa;
     a.sombra.position.set(p.position.x,.022,p.position.z)
   }
   let frame,anterior=0,anteriorSala=-1;
   const velocidade=new T.Vector3();
   const mira=new T.Vector3(),destinoCam=new T.Vector3();
   function renderizar(ms){
     frame=requestAnimationFrame(renderizar);
     if(document.hidden||ms-anterior<6.55)return;
     const dt=Math.min(.065,(ms-anterior)/1000),t=ms/1000;
     anterior=ms;
     if(Era.mov){
       mare.value=t;
       if(nivel)for(let i=0;i<ondas.count;i++)ondas.setZ(i,.29*Math.sin(t+ondas.getX(i))+.23*Math.sin(ondas.getY(i)*1.32+t*1.83));
       ondas.needsUpdate=true;
       espuma.forEach((o,i)=>{o.position.x-=dt*(.7+i%4*.4);if(o.position.x<-27)o.position.x=27;o.position.y=-1.02+.17*Math.sin(t*2+i)});
       animais.forEach(({peixe,modelo},i)=>{
         const a=t*(.63+i*.047)+i*2.4;
         peixe.position.set(1.46*Math.cos(a),.433+i*.165+.042*Math.cos(2*a),-3.457+.166*Math.sin(a));
         peixe.rotation.y=Math.atan2(-1.46*Math.sin(a),.166*Math.cos(a));
         modelo.animar(t+i)
       });
     }
     const p=pos(eu),[x,z]=direcao();
     let dx=alvo?alvo.x-p.x:x,dz=alvo?alvo.z-p.z:z;
     const distancia=Math.hypot(dx,dz);
     if(!fim&&eu.desvio){
        velocidade.setScalar(0);
        const d=eu.desvio,u=limite((t-d.inicio)/.294,0,1),f=u*(2-u),n=Math.max(1,Math.ceil((f-d.fracao)*10));
        for(let j=0;j<n;j++)mover(eu,p.x+d.x*(f-d.fracao)/n,p.z+d.z*(f-d.fracao)/n);
        d.fracao=f;if(u===1)eu.desvio=null
     }else if(!fim){
        const n=Math.max(1,Math.ceil(dt/.0167)),h=dt/n;
        const fator=distancia>.08?Math.min(5.15/distancia,alvo?10:Infinity):0;
        if(alvo&&!fator){alvo=null;velocidade.setScalar(0)}
        for(let j=0;j<n;j++){
          Movimento.acelerar(velocidade,dx*fator,dz*fator,h);
          if(!treino&&fator)eu.p.rotation.y=Movimento.orientar(eu.p.rotation.y,Math.atan2(dx,dz),h);
          const ax=p.x,az=p.z;
          mover(eu,p.x+velocidade.x*h,p.z+velocidade.z*h);
          if(ax===p.x)velocidade.x=0;
          if(az===p.z)velocidade.z=0
        }
        if(fator&&visita&&t>ultimoEnvio){
          document.dispatchEvent(new CustomEvent('passo3d',{detail:[50+p.x*5.8,p.z<0?39:72]}));ultimoEnvio=t+.15
        }
     }else{velocidade.setScalar(0);alvo=null}
     if(!fim&&treino){if(eu.contato&&t>=eu.instante){eu.contato(t);eu.contato=null}ia(t,dt);animar(rival,t,dt)}
     if(!treino){
        sala=(p.z>0?3:0)+(p.x<-2.62?0:p.x>2.62?2:1);
        const [sx,sz]=xy(sala),junto=Math.hypot(sx-p.x,sz-p.z)<1.86;
        if(sala!==anteriorSala||perto!==junto||lobby&&d.dataset.total!==String(membros.size)){
          d.dataset.total=String(membros.size);
          anteriorSala=sala;perto=junto;
          titulo.textContent=lobby?(Era.p.grupoSocial?.nome||'Seu bando')+' · '+(1+[...membros.values()].filter(m=>m.p.visible).length):salas[sala];
          if(visita)$('[data-servicos]').hidden=!junto;
          $('[data-ir]').textContent=lobby?'Meu navio ›':(junto?Turno.salas[sala][0]+' · E':'Ir para '+salas[sala]+' ›')
        }
        anel.position.set(sx,.04,sz);
     }else anel.position.set(p.x,.044,p.z);
     if(t>falaAte){
       const guia=treino?d.clientWidth>620?'Mover com WASD · J golpe · K aparar · Espaço esquiva · L Haki':'Toque no chão para andar. Apare ao ver o aviso vermelho.':lobby?Frota.inscrito()?'Os integrantes do bando aparecem com o último visual compartilhado.':'Entre na frota para reunir os demais capitães.':['Biblioteca e troféus · mude a bandeira do navio','Aquário · acompanhe a viagem','Artilharia · defenda o casco','Cozinha · prepare uma refeição','Enfermaria · restaure a vida','Oficina · conserte e melhore o navio'][sala];
       if(aviso.textContent!==guia)aviso.textContent=guia;
     }
     for(const m of membros.values())if(m.p.visible){
        const o=pos(m),x=m.x-o.x,z=m.z-o.z;
        if(Math.hypot(x,z)>.046){
           virar(m,Math.atan2(x,z),dt);o.x+=x*dt*3;o.z+=z*dt*3
        }else virar(m,0,dt)
        animar(m,t,dt)
     }
     animar(eu,t,dt);
     if(traco)traco.atualizar(eu.b,t,camera,Era.mov);
     if(pulso.visible){pulso.scale.setScalar(tamanho*Math.max(.03,(t-eco)*2.48));if(t-eco>.4)pulso.visible=false}
     const centro=treino&&!fim?(p.x+pos(rival).x)/2:p.x;
     const lejos=zoom?Math.max(5,5*eu.b.altura):treino?Math.max(6.7,5.5*eu.b.altura,5.45*rival.b.altura):camera.aspect<1?(lobby?12.6:9.6):12.5;
     const distCam=treino&&!fim?Math.max(lejos,(Math.abs(p.x-pos(rival).x)+2.3)*1.18/camera.aspect):lejos;
     const cx=limite(centro,-8,8)*(lobby&&camera.aspect>1&&!zoom?.12:.86),cz=(treino&&!fim?(p.z+pos(rival).z)/2:p.z)*.74;
     const cameraSuave=destinoCam.y?1-Math.exp(-10*dt):1;
     const recuo=treino&&!fim?Math.max(0,rival.efeito-t,eu.efeito-t):0;
     camera.position.lerp(destinoCam.set(cx,distCam*(treino?.425:.68)+1,cz+distCam*(treino?.935:.79)+recuo),cameraSuave);
     mira.lerp(destinoCam.set(cx,1,cz),cameraSuave);camera.lookAt(mira);
     render.render(cena,camera);
     for(const {p:o,l,h} of rotulos){
       puntoEtiqueta.copy(o.position);puntoEtiqueta.y+=h;puntoEtiqueta.project(camera);
       l.hidden=!o.visible||Math.abs(puntoEtiqueta.x)>1||Math.abs(puntoEtiqueta.y)>.72;
       if(!l.hidden){l.style.left=((1+puntoEtiqueta.x)*50)+'%';l.style.top=((1-puntoEtiqueta.y)*50)+'%'}
     }
   }
   window.Mare?.contatos(cena,treino?cajas.map(o=>[o.position.x,o.position.z,1.21,.98]):
     [[-6.17,-4,2,1.26],[0,-4,2.82,1.39],[6.32,-4,2.3,1.56],...[-6,0,6].map(x=>[x,4.16,2.16,1.12])]);
   window.Mare?.cenario(cena);
   const puntoEtiqueta=new T.Vector3();
   dizer('Toque no piso ou use WASD e as setas para andar.');
   frame=requestAnimationFrame(renderizar);
   d.addEventListener('close',()=>{
     cancelAnimationFrame(frame);clearInterval(rolar);controle.abort();
     const descartar=new Set();cena.traverse(o=>{if(o.isSkinnedMesh)descartar.add(o.skeleton);if(o.isMesh){descartar.add(o.geometry);descartar.add(o.material)}});
     descartar.forEach(a=>a.dispose());render.dispose();render.forceContextLoss()
   },{once:true})
 }
})();
