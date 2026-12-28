(()=>{
 const $=id=>document.getElementById(id),B=Bordo,E=Era.escapar,porto=Era.diario().ultima||"east-foosha",sala=$('casco'),ilha=$('praca');
 const acao=(k,v)=>`<button data-vida="${k}">${v}</button>`;
 const falar=texto=>{
   let info=$('aviso-vida');
   if(!info){info=document.createElement("div");info.id="aviso-vida";info.setAttribute("role","status");document.body.append(info)}
   info.textContent=texto;clearTimeout(falar.t);falar.t=setTimeout(()=>info.textContent='',3500)
 };
 function botar(x,y,cor,nome,pai,eu=false){
    const el=document.createElement('div');el.className='trip'+(eu?' proprio':'');
    el.innerHTML='<em>'+E(nome)+'</em>'+B.avatar(eu?Era.p.raca:'Humano');
    pai.append(el);el.style.left=x+'%';el.style.top=y+'%';
    if(/^#[a-f0-9]{6}$/i.test(cor))el.lastChild.style.setProperty('--casaca',cor);
    return el
 }
 function dados(){
    const s=B.estado(),intervalo=Math.min(15,Math.max(0,Math.floor((Date.now()-(s.comeu||Date.now()))/600000)));
    const v={...s,sede:Math.max(0,(s.sede??100)-intervalo*4),comida:Math.max(0,(s.comida??100)-intervalo*3),descanso:Math.max(0,(s.descanso??100)-intervalo*2)};
    if(intervalo||!s.comeu)B.mudar({sede:v.sede,comida:v.comida,descanso:v.descanso,comeu:Date.now()});
    return v
 }
 function bolsa(recurso,qtd){
    const s=B.estado(),itens=s.recursos||{};
    itens[recurso]=Math.max(0,(itens[recurso]||0)+qtd);B.mudar({recursos:itens});
 }
 const tarefas={
    Cartografo:['Traçar carta','Trigo'],Timoneiro:['Guiar pesca','Peixe-lanterna'],Navegador:['Mapear cardume','Peixe-lanterna'],
    Medico:['Preparar curativos','Ervas'],Cozinheiro:['Separar cortes','Carne'],Ferreiro:['Refinar liga','Minério'],
    Alfaiate:['Extrair tintura','Ervas'],Musico:['Tocar na feira','Trigo'],Arqueologo:['Escavar jazida','Minério'],
    Biologo:['Estudar cardume','Peixe-lanterna'],Carpinteiro:['Recuperar ferragens','Minério'],Cientista:['Destilar essências','Ervas'],
    Botanico:['Cultivar mudas','Ervas'],Tesoureiro:['Negociar provisões','Trigo'],Interrogador:['Coletar relatos','Trigo'],
    Torturador:['Fazer ronda','Carne'],Informante:['Localizar pesqueiro','Peixe-lanterna'],'Oficial tatico':['Organizar reservas','Carne'],
    Erudito:['Catalogar plantas','Ervas'],'Agente de inteligencia':['Rastrear contrabando','Minério'],Artilheiro:['Reciclar munição','Minério'],
    Explorador:['Seguir pegadas','Carne'],Corretor:['Negociar cereais','Trigo']
 };
 const atividade=tarefas[Era.p.profissao]||tarefas.Explorador;
 function oficio(){
   const s=dados(),r=s.recursos||{},xp=s.oficio||0,prof=Era.p.profissao||'Explorador',nivel=1+Math.floor(xp/5);
   const lugar=sala?$('tripulacao'):$('oficio');
   lugar.innerHTML=`<div class="linha-mar"><h2>${sala?'Vida a bordo':'Oficina da ilha'}</h2><small>${E(prof)} · Nv. ${nivel}</small></div>
    <div class="suprimentos">${[['Saciedade',s.comida],['Água',s.sede],['Descanso',s.descanso]].map(([t,v])=>`<label>${t} ${v}%<meter min="0" max="100" value="${v}"></meter></label>`).join('')}</div>
    <div class="tabua"><article>${sala?'<i class="rede-sono" style="--rede:'+({Esmeralda:'#32e9b1',Carmesim:'#fa5c66'}[s.redeCor]||'#40c4ff')+'"></i>':''}<b>${sala?'Alojamento de '+E(Era.nome):'Coleta e cultivo'}</b><p>${sala?'Sua rede · '+E(s.redeCor||'Azul')+' · Ferimentos '+(s.feridas||0):'Reúna recursos para as receitas. Equipar a ferramenta certa aumenta o rendimento.'}</p>
    ${sala?acao('cama','Dormir')+acao('cor','Trocar rede')+acao('treinar','Treinar no convés'):acao('mina','Minerar')+acao('floresta','Coletar ervas')+acao('caca','Caçar')+acao('plantar',s.colheita?'Colher trigo':'Plantar trigo')}
    ${acao('beber','Beber água')+acao('pesca','Pescar')+acao('trabalhar',atividade[0]+' · '+atividade[1])}</article>
    <article><b>Cozinha e enfermaria</b><p>${['Ervas','Peixe-lanterna','Trigo','Minério','Carne'].map(n=>n+' ×'+(r[n]||0)).join(' · ')}</p>${acao('grelhar','Grelhar · 1 peixe')+acao('pao','Assar pão · 2 trigo')+acao('remedio','Tratar · 2 ervas')+acao('forja','Fundir · 2 minérios')+acao('assado','Assar · 1 carne')+acao('restaurar','Reparar equipamento · 1 lingote')}</article>
    <article><b>Especialização · ${E(s.especialidade||'Aprendiz')}</b><p>${xp} de experiência · Receitas avançadas no nível 2</p>${nivel>=2?acao('precisao','Precisão')+acao('rendimento','Rendimento')+acao('elixir','Elixir · 3 ervas'):''}
    ${sala?'':`<p>${E(Era.p.familia||'Sem família')} · ${heranca().nome}</p>${acao('herdar','Reivindicar herança')}`}</article>
    ${sala?`<article><b>Mesa da tripulação</b><p>O maior valor vence a rodada de 30 segundos. Sem apostas.</p>${acao('Dados','Rolar dados')+acao('Cartas','Puxar carta')}<div id="jogadas"></div></article>`:`<article><b>Relação com a ilha</b><p>Prestígio ${(s.prestigio||{})[porto]||0} · ${E(Portos[porto]?.nome)}</p>${acao('doar','Doar 1 erva')}<a href="governo.html#frutos">Buscar fruta única ›</a></article>`}</div>`;
   if($('jogadas'))mesa()
 }
 function heranca(){
   const codigo=[...String(Era.p.familia||Era.nome)].reduce((t,c)=>(t*31+c.charCodeAt(0))%997,0);
   return codigo%50===0?{nome:'Sangue celeste · +3 lingotes',q:3}:codigo%5===0?{nome:'Forjadores · +2 lingotes',q:2}:{nome:'Pioneiros · +1 lingote',q:1}
 }
 let jogando=false;
 async function mesa(jogo){
   if(jogando||!$('jogadas'))return;jogando=true;
   try{
     if(!B.ler()?.rede){
       if(jogo){
          const max=jogo==="Dados"?6:13,a=1+Math.floor(Math.random()*max),b=1+Math.floor(Math.random()*max);
          $('jogadas').textContent='Você '+a+' × '+b+' Imediato · '+(a>b?'Vitória':a===b?'Empate':'Derrota');
       }
       return;
     }
     const r=await Onda.pedir('mesa',{op:jogo});
     if($('jogadas'))$('jogadas').innerHTML='<small>'+r.faltam+'s restantes</small>'+(r.jogadas||[]).map(i=>'<p>'+(i.atual?'':'Anterior · ')+E(i.nome)+' · '+i.jogo+' '+i.valor+'</p>').join('');
   }catch{falar("Mesa desconectada")}finally{jogando=false}
 }
 function fazer(k,concluido=false){
   if(!concluido){
     if(!sala&&['floresta','mina','pesca','caca'].includes(k)){
        const destino={floresta:'ervas',mina:'mina',pesca:'pescar',caca:'caca'}[k];
        return location.href='ilha.html?missao='+destino
     }
     if(sala&&k==='treinar')return document.querySelector('[data-palco=defesa]').click();
     if(sala&&k==='pesca')return Turno.iniciar(1);
     if(['trabalhar','plantar','forja','grelhar','pao','assado','remedio','elixir','restaurar'].includes(k)){
        const rotulo=document.querySelector('[data-vida="'+k+'"]')?.textContent||'Ofício';
        return Expedicao.habilidade(rotulo,2,()=>fazer(k,true))
     }
   }
   if(['Dados','Cartas'].includes(k))return mesa(k);
   const s=dados(),r=s.recursos||{},tool=Era.inventario().find(i=>i.oficio===Era.p.profissao&&i.equipado&&i.durabilidade!==0);
   const soma=(tool?2:1)+(s.especialidade==='Rendimento'?1:0);
   const tempo=Date.now();
   const atividades={trabalhar:atividade[1]};
   const receitas={grelhar:['Peixe-lanterna',1,'Atum grelhado',110],pao:['Trigo',2,'Pão de alho',85],remedio:['Ervas',2],forja:['Minério',2],assado:['Carne',1,'Pernil assado',220],elixir:['Ervas',3,'Elixir do cirurgião',420],doar:['Ervas',1]};
   if(atividades[k]){
      if(s.trabalho>tempo)return falar('Nova ação em '+Math.ceil((s.trabalho-tempo)/1000)+'s');
      if(Math.min(s.descanso,s.sede,s.comida)<4)return falar('Coma, beba e descanse antes de continuar.');
      bolsa(atividades[k],soma);
      B.mudar({trabalho:tempo+9000,oficio:(s.oficio||0)+2,sede:Math.max(0,s.sede-4),comida:Math.max(0,s.comida-3),descanso:Math.max(0,s.descanso-3)});
      falar('+'+soma+' '+atividades[k]);
   }else if(k==='plantar'){
     if(!s.colheita)B.mudar({colheita:tempo+45000});
     else if(s.colheita>tempo)return falar("Colheita em "+Math.ceil((s.colheita-tempo)/1000)+"s");
     else{bolsa('Trigo',3);B.mudar({colheita:null})}
   }else if(k==='beber')B.mudar({sede:100});
   else if(k==='cama')B.mudar({descanso:100});
   else if(k==='cor')B.mudar({redeCor:({Azul:'Esmeralda',Esmeralda:'Carmesim',Carmesim:'Azul'})[s.redeCor||'Azul']});
   else if(k==='herdar'){
      if(s.herdou)return falar('Herança já recebida.');
      B.mudar({herdou:true,materia:s.materia+heranca().q});
   }else if(k==='restaurar'){
      if(s.materia<1)return falar('Falta um lingote.');
      const inv=Era.inventario(),item=inv.find(i=>i.equipado&&i.durabilidade<100);
      if(!item)return falar('Equipe primeiro um item desgastado.');
      item.durabilidade=100;B.guardar(inv);B.mudar({materia:s.materia-1});falar(item.nome+' reparado.');
   }else if(k==='precisao'||k==='rendimento')B.mudar({especialidade:k==='precisao'?'Precisão':'Rendimento'});
   else if(receitas[k]){
      const [ingrediente,q,nome,cura]=receitas[k];
      if(!(r[ingrediente]>=q))return falar('Falta '+ingrediente);
      if(nome&&!B.ganhar({nome,cura,tipo:k==='elixir'?'medicinais':'alimentacao',raridade:s.especialidade==='Precisão'?'Raro':'Incomum',origem:'Oficina'}))return falar("Mochila cheia.");
      bolsa(ingrediente,-q);
      if(k==='forja')B.mudar({materia:s.materia+(s.especialidade==='Precisão'?2:1)});
      if(k==='remedio'){B.vida(B.vital().hp+100);B.mudar({feridas:0})}
      if(k==='doar')B.mudar({prestigio:{...s.prestigio,[porto]:(s.prestigio?.[porto]||0)+2}});
      falar(nome?nome+' foi para a mochila.':'Concluído.');
   }
   const etapa=({treinar:'treino',trabalhar:'oficio',floresta:'ervas'})[k]||k;
   if(k!=='plantar'||s.colheita)Contratos.registrar(etapa);
   oficio();Era.som("metal");
 }
 if($('tripulacao')||$('oficio')){
   oficio();document.addEventListener("banquete",oficio);
   document.addEventListener('click',e=>{const b=e.target.closest('[data-vida]');if(b)fazer(b.dataset.vida);if(e.target.closest('[data-faz^=usar]'))oficio()});
   if(sala)setInterval(()=>{if(!document.hidden&&B.ler()?.rede)mesa()},6500)
 }
 if(ilha||sala){
   const campo=ilha||sala,me=ilha?$('andante'):botar(45,49,'',Era.nome,sala,true);
   const outros=new Map();
   let x=45,y=49,atualizando=false;
   if(sala){
      const mover=(u,v)=>{
         x=Math.max(6,Math.min(92,u));y=v<50?49:76;
         me.classList.add('andando');me.style.left=x+'%';me.style.top=y+'%';
         setTimeout(()=>me.classList.remove('andando'),420)
      };
      document.addEventListener('passo3d',e=>mover(...e.detail));
      sala.addEventListener('click',e=>{
        const r=campo.getBoundingClientRect(),p=e.target.closest('[data-sala]');
        mover(p?parseFloat(p.style.left):(e.clientX-r.left)*100/r.width,p?parseFloat(p.style.top):(e.clientY-r.top)*100/r.height);
      });
      addEventListener('keydown',e=>{
         if(document.querySelector('#palco-vivo[open]')||e.target.closest('input,button,select,textarea')||!e.key.startsWith('Arrow'))return;
         e.preventDefault();mover(x+(e.key==='ArrowRight'?6:e.key==='ArrowLeft'?-6:0),e.key==='ArrowDown'?76:e.key==='ArrowUp'?49:y)
      });
   }
   async function presenca(){
      if(!Frota.inscrito()||atualizando||document.hidden||(sala&&!B.ler()?.rede)||localStorage.getItem("navegar_solo_"+Era.nome))return;
      atualizando=true;
      try{
         const lista=await Onda.pedir('presenca',{local:'ilha-'+porto,x:Math.round(parseFloat(me.style.left)||50),y:Math.round(parseFloat(me.style.top)||64),cor:B.estado().roupa||Era.p.modelo?.roupa||'#782c52'});
         if(sala)document.dispatchEvent(new CustomEvent("presenca3d",{detail:lista}));
         for(const [id,ent] of outros)if(!lista.some(i=>i.jogador===id)){ent.remove();outros.delete(id)}
         for(const i of lista){
           if(!outros.has(i.jogador))outros.set(i.jogador,botar(i.x,i.y,i.cor,i.nome,campo));
           const el=outros.get(i.jogador);el.classList.toggle('andando',el.style.left!==i.x+'%');el.style.left=i.x+'%';el.style.top=i.y+'%';
         }
      }catch{}finally{atualizando=false}
   }
   presenca();setInterval(presenca,1700);
 }
 if(ilha){
   const s=B.estado(),pos=Object.keys(Portos).indexOf(porto);
   const quadro=porto==='novo-fishman-island'?6:porto.startsWith('skypiea-')?7:porto==='novo-punk-hazard'?8:null;
   function praca(){if(quadro!==null)interior(ilha,quadro)}praca();document.addEventListener('ilha:praca',praca);
   const nomes=['Isa','Gael','Suri','Breno','Sol','Luna'];
   const npc=botar(39,62,'#c63c33',nomes[pos%6],ilha);
   npc.classList.add("passeante");npc.tabIndex=0;npc.setAttribute("role","button");
   function turno(){
      const h=new Date().getHours();
      return h<6||h>=22?['Descansando',33,64]:h<11?['No cais',47,74]:h<16?['Trabalhando',28,63]:h<19?['Na praça',56,58]:['Na taverna',72,62]
   }
   function rotina(){
      const [t,x,y]=turno();
      npc.querySelector('em').textContent=nomes[pos%6]+' · '+t;
      const repouso=t==='Descansando';
      npc.style.left=(x+(repouso?0:Math.cos(Date.now()/15000)*4))+'%';npc.style.top=y+'%';
      if(!repouso&&Era.mov){npc.classList.add('andando');setTimeout(()=>npc.classList.remove("andando"),2300)}
   }
   rotina();setInterval(rotina,Era.mov?7800:60000);
   npc.onclick=e=>{
     e.stopPropagation();
     const af=B.estado().amizade||{},p=Math.min(5,(af[porto]||0)+1);
     B.mudar({amizade:{...af,[porto]:p}});
     $('quem').textContent=nomes[pos%6]+' · '+turno()[0]+' · Afinidade '+p+'/5';
     $('lugar').textContent=Portos[porto]?.locais[p%3]||'Vila';
     $('dialogo').textContent=['Explore as ruínas para procurar frutas.','O mercado paga mais em outras ilhas.','O Calm Belt abriga Reis dos Mares.','As cartas do tesouro têm enigmas.','Vou contar um segredo. Traga pistas de cinco mares ao farol.'][p-1];
     $('escolhas').innerHTML='<a href="aventuras.html">Investigar ›</a>';
   };
   npc.onkeydown=e=>{if(e.key==='Enter')npc.click()};
 }
 function interior(el,n){
   el.classList.add('interior');el.style.setProperty('--recorte',(n%3)*50+'% '+Math.floor(n/3)*50+'%')
 }
 document.addEventListener("ilha:interior",e=>interior(ilha,e.detail));
 if($('trilha')){
    function pintar(){
       const img=$('trilha').querySelector('.paisagem'),i=+$('trilha').dataset.local||0;
       if(!img||img.dataset.terra!==undefined)return;
       interior(img,[3,4,5,1][i]);
    }
    pintar();new MutationObserver(pintar).observe($('trilha'),{childList:true});
 }
})();
