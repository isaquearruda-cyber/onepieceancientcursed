(()=>{
 const $=id=>document.getElementById(id),B=Bordo,E=Era.escapar;
 if(!Era.nome){location.replace('index.html');return}
 const q=new URLSearchParams(location.search),origem=Rumos.atual(),destino=q.get('para');
 const etapas=Rumos.trace(origem,destino),alvo=etapas[1],a=Portos[origem],b=Portos[alvo];
 const d=Rumos.distancia(origem,alvo);
 const nivel=Math.max(0,Math.min(4,B.estado().nivel,Number(q.get('nivel')??B.estado().nivel)|0)),horas=Math.ceil((d*6+Math.ceil(d/2)*3)*[1,.92,.85,.75,.65][nivel]);
 const nomes=['Barco simples','Veleiro leve','Navio reforçado','Navio de guerra','Navio lendário'],salas=[['Cabine',16,31],['Convés',48,33],['Canhões',78,39],['Cozinha',15,65],['Enfermaria',49,65],['Oficina',76,65]];
 let sala=1,ocupado=false,ultima='',confirmado=false;
 const recado=t=>{$('recado').textContent=t;clearTimeout(recado.t);recado.t=setTimeout(()=>$('recado').textContent='',4400)};
 const tempo=v=>Date.now()+(v.relogio||0);
 const fim=v=>v?.fim&&tempo(v)>=Date.parse(v.fim);
 const inimigo=v=>v?.inicio?(Math.floor((tempo(v)-Date.parse(v.inicio))/900000)+1===v.onda?v.inimigo:100):0;
 const acao=(id,t,cl='')=>`<button class="${cl}" data-faz="${id}">${t}</button>`;
 const ocultar=()=>{const h=$('ponte');if(h)h.hidden=!!B.ler();document.body.classList.toggle('embarcado',!!B.ler())};
 $('casco').insertAdjacentHTML('beforeend',salas.map(([t,x,y],i)=>`<button data-sala="${i}" style="left:${x}%;top:${y}%">${t}</button>`).join(''));
 function atualizar(){
   const v=B.ler(),s=B.estado(),livre=!v,espera=v&&!v.inicio,eu=v?.capitao===v?.eu,chegou=fim(v);
   ocultar();
   const cor=v?.cor||s.cor;
   $('bandeira').style.background=/^#[\da-f]{6}$/i.test(cor)?cor:'#ad3241';
   $('bandeira').textContent=v?.simbolo||s.simbolo;
   $('casco').style.setProperty('--vela',/^#[\da-f]{6}$/i.test(cor)?cor:'#13778c');
   $('casco').dataset.folego=String(v?.nivel??s.nivel);
   $('estado-rota').textContent=livre?d?'Preparar viagem':'Meu navio · Estaleiro':espera?'Embarque aberto':chegou?'Terra à vista':v.rede?'Em alto-mar · Frota':'Em alto-mar · Solo';
   $('onde').textContent=v||d?Portos[v?.origem||origem].nome+' → '+Portos[v?.alvo||alvo].nome:nomes[s.nivel]+' de '+Era.nome;
   $('esteira').hidden=!v?.inicio;
   $('partida').innerHTML=livre?(d?`<small>${Portos[alvo].mar}</small><h2>${horas}h de viagem</h2><p>${nomes[nivel]} · Rank ${'EDCBA'[nivel]} · ${450*d} Berris · pagos pelo capitão</p><p>${etapas.map(k=>E(Portos[k].nome)).join(' → ')}</p>${etapas.length>2?'<p>Tempo e preço deste trecho. Desembarque para continuar.</p>':''}
    <p>O tempo é real e continua com o jogo fechado. Após zarpar, você e quem embarcar só poderão explorar este navio até a chegada.</p>
    ${acao('solo','Zarpar solo · '+horas+'h','principal')}${acao('preparar','Convidar tripulação')}<a href="${a.regiao===b.regiao?'mar-'+a.regiao:'aventura'}.html">Alterar rota</a>`:
    `<small>Carta náutica</small><h2>Escolha seu rumo</h2><p>Trace a viagem no atlas ou use o código do seu capitão.</p><a class="principal" href="aventura.html">Planejar no atlas ›</a><a href="ilha.html">Explorar ilha em 3D ›</a><a href="conselho.html">Frota e alianças ›</a>`)+
    '<label>Convite do capitão<input id="convite" autocomplete="off" placeholder="Cole o código aqui"></label>'+acao('consultar','Ver convite')+'<div id="proposta"></div>':
    espera?`<small>${v.horas} horas reais</small><h2>${eu?'Reúna a tripulação':'Aguardando o capitão'}</h2><p>Até 12 a bordo. O convite expira em 30 minutos. Após a partida, só o navio fica disponível.</p>${eu?'<input id="codigo" readonly value="'+E(v.codigo)+'">'+acao('copiar','Copiar código')+acao('zarpar','Zarpar com todos','principal'):''}${acao('sair',eu?'Cancelar embarque':'Sair do navio')}`:
    chegou?`<small>Travessia completa</small><h2>${Portos[v.alvo].nome}</h2>${acao('desembarcar','Desembarcar','principal')}`:
    `<small>Chegada prevista</small><h2>${new Date(v.fim).toLocaleString('pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'})}</h2><p>Explore os seis ambientes a bordo. A chegada é automática, mesmo offline. Viagens da frota exigem conexão para desembarcar.</p>`;
   $('grupo').innerHTML=!v?'':`<small>Tripulação · ${v.tripulantes?.length||1}</small>`+(v.tripulantes||[{nome:Era.nome,sala:salas[sala][0]}]).map(t=>`<div class="linha-mar"><b>${E(t.nome)}</b><span>${E(t.sala)}</span></div>`).join('')+'<a href="index.html">Voltar ao início</a>';
   document.querySelectorAll('[data-sala]').forEach((el,i)=>el.setAttribute('aria-pressed',sala===i));
   const {hp,max}=B.vital();B.vida(hp);
   $('sala').textContent=salas[sala][0];
   $('casco').classList.toggle('avaria',v?.casco<=20);
   const comida=Era.inventario().filter(i=>B.cura(i)&&(sala===3?i.tipo==='alimentacao':i.tipo!=='alimentacao'));
   const oponente=inimigo(v);
   const alerta=!!(v?.inicio&&!chegou&&oponente>0);
   $('casco').dataset.combate=alerta?'ativo':'livre';
   const bateria=$('casco').querySelector('[data-sala="2"]');
   bateria.textContent=alerta?'⚠ Corsário':'Canhões';
   const uso=[
    `<p>${nomes[s.nivel]} · ${E(Era.nome)} · Personalize a vela e a bandeira para a próxima saída.</p><input type="color" id="cor" value="${E(s.cor)}">${['✦','⚓','☀','☾'].map(x=>acao('marca'+x,x)).join('')}`,
    `<p>${v?'Vigie o horizonte. A artilharia e a oficina compartilham o mesmo casco.':'Toque nas placas para circular pelo navio. Prepare comida, cuide dos ferimentos ou melhore o casco na oficina.'}</p><b>Casco · ${v?.casco??100}%</b> · ${v?.inicio?'Vigia a postos':'Ancorado'}`,
    v?.inicio&&!chegou?`<p>${oponente?'Corsário · '+oponente+'%':'Corsário destruído · Nova onda a cada 15 min'} · Casco ${v.casco}%</p>${v.casco<=0?'Bateria destruída. Repare na oficina.':oponente?acao('canhao','Disparar canhão','principal'):''}`:'<p>Os canhões entram em ação em alto-mar.</p>',
    '', '',
    `<p>Casco ${v?.casco??100}% · ${s.materia} lingotes · ${nomes[s.nivel]}</p>${v?.inicio?acao('reparar','Reparar casco +15%'):livre&&s.nivel<4?acao('construir','Construir '+nomes[s.nivel+1]+' · '+(s.nivel+1)+' lingotes'):'Estaleiro fechado'}`
   ];
   $('uso').innerHTML=sala===3||sala===4?(comida.map(i=>acao('usar'+E(i.id),E(i.nome)+' ×'+i.quantidade+' · +'+B.cura(i)+' HP')).join('')||'<p>Sem provisões nesta sala.</p>')+(sala===3?acao('cozinhar','Preparar caldo'):acao('repousar','Descansar · +50 HP')):uso[sala];
   $('uso').insertAdjacentHTML('beforeend',acao('desafio','✦ '+Turno.salas[sala][0]));
   if(sala===3)$('uso').insertAdjacentHTML('beforeend',acao('banquete','Banquete · 1 carne + 1 peixe'));
   if(v?.inicio&&!chegou&&v.casco<65){
      const salvamento=v.casco===0,incendio=v.casco>30;
      const perigo=salvamento?'Navio à deriva':incendio?'Incêndio na cozinha':'Vazamento no porão';
      const alvo=salvamento?1:incendio?3:5;
      $('uso').insertAdjacentHTML('afterbegin','<p class="aviso-casco">⚠ '+perigo+' · '+salas[alvo]+'</p>'+(sala===alvo?acao('socorro',salvamento?'Lançar bote de resgate':incendio?'Apagar o fogo':'Vedar casco','principal'):''));
      $('casco').dataset.risco=incendio?'fogo':'agua'
   }else delete $('casco').dataset.risco;
   if($('cor'))$('cor').onchange=e=>{B.mudar({cor:e.target.value});atualizar()};
   ultima=JSON.stringify({...v,relogio:null,chegou,oponente});
   relogio();
 }
 function relogio(){
   const v=B.ler();
   if(!v?.inicio){$('relogio').textContent=v?v.horas+'h':d?horas+'h':'';return}
   const ms=Math.max(0,Date.parse(v.fim)-tempo(v)),t=Math.ceil(ms/1000);
   $('relogio').textContent=[Math.floor(t/3600),Math.floor(t/60)%60,t%60].map(a=>String(a).padStart(2,'0')).join(':');
   $('esteira').style.setProperty('--via',Math.min(100,Math.max(0,100-ms/(v.horas*36000)))+'%');
   if(!v.rede&&ultima!==JSON.stringify({...v,relogio:null,chegou:fim(v),oponente:inimigo(v)}))atualizar();
   if(!ms&&!document.querySelector('[data-faz=desembarcar]'))atualizar();
 }
 async function trabalho(f){
   if(ocupado)return;
   ocupado=true;
   try{await f()}catch(e){recado(e.message)}finally{ocupado=false}
 }
 async function executar(id){
   const v=B.ler(),s=B.estado();
   const conferir=(valor)=>{
      const p=Era.ler('ultimoPersonagem',{}),r=RpgSistemas.obterProgresso(p);
      if(p.nome!==Era.nome||r.berris<valor)throw Error('Faltam Berris. Conclua missões para financiar a travessia.');
      return ()=>{r.berris-=valor;RpgSistemas.salvarProgresso(p,r)}
   };
   if(id==='desafio')return Turno.iniciar(sala);
   if(id==='consultar'){
     const codigo=$('convite').value.trim();
     if(!/^[a-f0-9-]{36}$/i.test(codigo))throw Error('Confira o código de convite.');
     await Frota.entrar();
     const p=await Frota.enviar('consultar',{codigo});
     $('proposta').innerHTML=`<p>${E(p.nome)} · ${Portos[p.origem].nome} → ${Portos[p.alvo].nome}. Apenas o navio ficará disponível por ${p.horas} horas reais após a partida.</p>${acao('embarcar','Aceitar convite','principal')}`;
     confirmado=codigo;return;
   }
   if(id==='copiar'){await navigator.clipboard.writeText(v.codigo);recado('Convite copiado');return}
   if(id==='preparar'||id==='solo'){
     if(!d||v)return;
     if(nivel>s.nivel||origem!==Rumos.atual())throw Error('Reabra a rota no atlas.');
     const cobrar=conferir(d*450);
     const plano={origem,alvo,nivel,cor:s.cor,simbolo:s.simbolo};
     const parada=/^[012]$/.test(q.get('marco'))?{ref:destino,i:Number(q.get('marco'))}:null;
     const rota={destinoFinal:etapas.length>2?destino:null,parada};
     if(id==='preparar'){await Frota.entrar();await B.baixar('preparar',plano);B.mudar(rota)}
     else{
       if(!confirm('Zarpar agora? Você ficará a bordo por '+horas+' horas reais, sem saída antecipada.'))return;
       cobrar();B.mudar(rota);
       const inicio=Date.now();B.salvar({...plano,horas,inicio:new Date(inicio).toISOString(),fim:new Date(inicio+horas*3600000).toISOString(),casco:100});
     }
   }else if(id==='embarcar')await B.baixar(id,{codigo:confirmado});
   else if(id==='desembarcar'){
     if(!fim(v))return;
     if(v.rede)await Frota.enviar(id);
     return B.chegar(v.alvo);
   }else if(id==='zarpar'||id==='sair'){
     if(id==='zarpar'&&!confirm('Iniciar a viagem de '+v.horas+' horas reais para todos a bordo?'))return;
     const custo=id==='zarpar'?450*Rumos.distancia(v.origem,v.alvo):0;
     const cobrar=custo?conferir(custo):null;
     const confirmada=await B.baixar(id);
     if(confirmada?.inicio&&cobrar)cobrar();
   }else if(id==='banquete'){
     const r=s.recursos||{};
     if(!r.Carne||!r['Peixe-lanterna'])throw Error('Cace e pesque para reunir 1 carne e 1 peixe.');
     B.mudar({recursos:{...r,Carne:r.Carne-1,'Peixe-lanterna':r['Peixe-lanterna']-1},descanso:100,comida:100,sede:100,comeu:Date.now()});
     B.vida(B.vital().max);B.cena('Cozinha','Banquete a bordo','Sua vida, sede, fome e descanso foram restaurados.');
     document.dispatchEvent(new Event('banquete'));
   }else if(id==='canhao'||id==='reparar'||id==='socorro'){
     if(id==='socorro'){
        if(!v||v.casco>=65)return;
        id='reparar';Era.som('onda');
     }
     if(!v?.inicio||fim(v))return;
     if(v.rede)await B.baixar(id);
     else{
       if(id==='reparar')v.casco=Math.min(100,v.casco+15);
       else if(v.casco&&inimigo(v)){
         v.inimigo=Math.max(0,inimigo(v)-22-v.nivel*4);v.onda=Math.floor((tempo(v)-Date.parse(v.inicio))/900000)+1;
         v.casco=Math.max(0,v.casco-(v.inimigo?13:0));
         if(!v.inimigo)B.mudar({materia:s.materia+1});
       }
       B.salvar(v);
     }
     if(id==='canhao'){Era.som('raio');if(Era.mov)$('casco').animate([{filter:'brightness(2.4)'},{filter:'none'}],320)}
   }else if(id.startsWith('usar'))recado(B.consumir(id.slice(4)));
   else if(id.startsWith('marca'))B.mudar({simbolo:id.slice(5)});
   else if(id==='construir'&&!v&&s.nivel<4){
      if(s.materia<=s.nivel)throw Error('Explore as ilhas para coletar lingotes.');
      B.mudar({nivel:s.nivel+1,materia:s.materia-s.nivel-1});localStorage.setItem('rpg_barco_rank_'+Era.nome,'rank-'+'edcba'[s.nivel+1]);
   }else if(id==='cozinhar'||id==='repousar'){
      if(Date.now()<(s[id]||0))throw Error('Aguarde '+Math.ceil((s[id]-Date.now())/1000)+' s para usar de novo.');
      if(id==='cozinhar'){
        if(!B.ganhar({nome:'Caldo de bordo',tipo:'alimentacao',arte:3,cura:Era.p.profissao==='Cozinheiro'?140:75}))throw Error('Mochila cheia');
      }else{
         const {hp,max}=B.vital();
         if(hp>=max)throw Error('Seu HP já está cheio.');
         B.vida(hp+50);
      }
      B.mudar({[id]:Date.now()+60000});
   }
   if(B.ler())history.replaceState(null,'','navio.html');
   atualizar();
 }
 $('navio').onclick=e=>{
   const {faz,sala:i}=e.target.closest('button')?.dataset||{};
   if(faz)trabalho(()=>executar(faz));
   if(i!==undefined){
     sala=+i;Era.som('passo');atualizar();
     if(B.ler()?.rede)trabalho(async()=>{await B.baixar('sala',{sala:salas[sala][0]});atualizar()});
   }
 };
 function sincronizar(){
   if(document.hidden||!B.ler()?.rede)return;
   atualizarRede();
 }
 function atualizarRede(){trabalho(async()=>{
    const v=await B.baixar('estado');
    if(!v){recado('Embarque encerrado');atualizar();return}
    const salvo=B.ler();
    if(JSON.stringify({...salvo,relogio:null,chegou:fim(salvo),oponente:inimigo(salvo)})!==ultima)atualizar();
 })}
 addEventListener('storage',e=>{if(e.key==='embarque_'+Era.nome)atualizar()});
 addEventListener('DOMContentLoaded',ocultar);
 atualizar();sincronizar();setInterval(sincronizar,4500);setInterval(relogio,1000);
})();
