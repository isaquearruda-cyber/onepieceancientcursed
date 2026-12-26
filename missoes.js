(()=>{
 const C=Contratos,$=id=>document.getElementById(id),E=Era.escapar,R=RpgSistemas;
 if(!Era.nome){location.replace("index.html");return}
 const q=new URLSearchParams(location.search),abas={...C.ciclos,ativas:'Em curso'};
 let periodo=Object.hasOwn(abas,q.get('aba'))?q.get('aba'):'saga',rank='E',ocupado=false,disponiveis=[];
 const btn=(nome,op,id,extra='')=>`<button data-m="${op}" data-id="${E(id)}" class="${extra}">${E(nome)}</button>`;
 const msg=t=>{$('recado').textContent=t;clearTimeout(msg.timer);msg.timer=setTimeout(()=>$('recado').textContent='',4100)};
 const valor=c=>R.recompensasAtividade('missao',c.rank,c.periodo==='saga'?'semanais':c.periodo);
 function card(c,s){
   const a=s.ativos.find(o=>o.id===c.id),pronta=a?.etapa===a?.passos?.length&&!!a;
   if(a)c=a;
   const feito=s.pagos.includes(c.id),r=valor(c),fase=feito?c.passos.length:c.etapa;
   const etapa=C.tarefas[c.passos[fase]];
   return `<article class="tarefa ${feito?'paga':a?'acompanhada':''}" data-mar="${c.mar}">
    <header style="background-image:linear-gradient(0deg,#07172e 1%,transparent 95%),url(assets/mares/mar-${c.mar}.webp)"><small>${c.periodo==='saga'?'Saga '+(c.indice+1):C.ciclos[c.periodo]} · Rank ${c.rank}</small><h2>${E(c.titulo)}</h2></header>
    <div><p>${E(c.descricao)}</p><ol>${c.passos.map((k,i)=>`<li class="${i<fase?'feita':fase===i?'ativa':''}">${i<fase?'✓':i+1+' ·'} ${C.tarefas[k][0]}</li>`).join('')}</ol>
    ${a&&etapa?'<p class="pista">'+etapa[2]+'</p>':''}
    <div class="moedas">+${r.exp} EXP · ${r.berris.toLocaleString('pt-BR')} B · ${r.pontosAtributo} pts</div>
    <nav>${feito?'✓ Recompensa recebida':pronta?btn("Receber recompensa","receber",c.id,'principal'):a?`<a class="principal" href="${C.link(c)}">Ir à etapa ${fase+1} ›</a>${(s.ativos[0]===c?'':btn('Fixar no painel','fixar',c.id))+btn('Abandonar','sair',c.id)}`:btn('Aceitar missão','aceitar',c.id,'principal')}</nav></div></article>`;
 }
 function desenhar(){
   const s=C.estado();s.ativos=C.ativos(s);C.salvar(s);
   $('nome-jornal').textContent=Era.nome+' · '+Era.org;
   $('status-jornal').textContent=s.ativos.length+'/3 em curso · '+s.pagos.length+' concluídas';
   $('abas-periodo').innerHTML=Object.entries(abas).map(([k,v])=>btn(v,'aba',k,periodo===k?'principal':'')).join('');
   const fixa=periodo==='saga',ativas=periodo==='ativas';
   $('abas-rank').innerHTML=fixa||ativas?'':[...C.ranks].map(r=>btn('Rank '+r,'rank',r,r===rank?'principal':'')).join('');
   let extra='';
   if(fixa){
     disponiveis=s.capitulo<5?[C.criar('saga',C.ranks[s.capitulo],s.capitulo)]:[];
     if(s.capitulo===1&&!s.escolha){
        extra='<article class="decisao"><small>Decisão permanente da campanha</small><h2>De quem é a carga?</h2><p>O povo pede remédios. Seu imediato quer perseguir os ladrões. Escolha um destino para o navio.</p>'+btn('Socorrer a vila · prestígio','escolha','socorro')+btn('Caçar o rival · lingotes','escolha','caca')+'</article>';disponiveis=[];
     }
     const fim=s.capitulo>=C.historias.length;
     extra+=`<aside class="sagas"><small>${fim?'Rei dos Piratas':'Rumo ao último horizonte'}</small><h2>Diário de campanha</h2>${C.historias.map((h,i)=>`<div class="${i===s.capitulo?'vez':''}">${i<s.capitulo?'✓':i===s.capitulo?'➤':'◇'} ${h[0]}</div>`).join('')}<p>${s.escolha==='socorro'?'A vila se lembra da sua ajuda.':s.escolha==='caca'?'O rival jurou vingança.':'Cada capítulo abre a próxima rota.'}</p>${fim?'<b>O tesouro é seu. Sua conquista entrou na história.</b>':''}</aside>`;
   }else disponiveis=ativas?s.ativos:Array.from({length:periodo==='diarias'?8:periodo==='semanais'?6:5},(_,i)=>C.criar(periodo,rank,i));
   $('grade-missoes').classList.toggle('saga',fixa);
   $('grade-missoes').innerHTML=disponiveis.map(c=>card(c,s)).join('')+extra+(ativas&&!disponiveis.length?'<p>Escolha uma missão nas outras abas para começar.</p>':'');
   $('prazo').textContent=ativas?'As missões avançam enquanto você joga.':fixa?'Sem prazo · Salve as vitórias para avançar.':'Renovação em '+new Date(disponiveis[0].vence).toLocaleString('pt-BR');
 }
 async function realizar(b){
   const op=b.dataset.m,id=b.dataset.id,s=C.estado();
   s.ativos=C.ativos(s);
   const c=s.ativos.find(x=>x.id===id);
   if(op==='aba'){periodo=id;history.replaceState(null,'','?aba='+id)}
   if(op==='rank')rank=id;
   if(op==='escolha'&&s.capitulo===1&&!s.escolha&&confirm('Confirmar esta escolha permanente na campanha?')){
      s.escolha=id;
      const p=Era.ler('ultimoPersonagem',{}),m=p.missoesConcluidas?.find(o=>o.id==='rota-saga-0-E-0');
      if(m&&p.nome===Era.nome){m.escolha=id;localStorage.setItem('ultimoPersonagem',JSON.stringify(p))}
   }
   if(op==='aceitar'){
     if(s.ativos.length>=3)return msg('Conclua ou abandone uma das três missões atuais.');
     const nova=disponiveis.find(x=>x.id===id);
     if(!nova||c||s.pagos.includes(id)||nova.vence&&nova.vence<=Date.now())return desenhar();
     s.ativos.unshift(nova);msg("Missão aceita. Siga a etapa marcada em dourado.")
   }
   if(op==='fixar'&&c)s.ativos=[c,...s.ativos.filter(x=>x!==c)];
   if(op==='sair'&&c&&confirm('Abandonar esta missão e perder as etapas atuais?'))s.ativos=s.ativos.filter(x=>x!==c);
   if(op==='receber'){
      if(!c||s.pagos.includes(id)||c.etapa!==c.passos.length)return desenhar();
      s.pagos.push(id);s.ativos=s.ativos.filter(x=>x!==c);
      if(c.periodo==='saga'){
          s.capitulo++;
          if(s.capitulo===2){
            const a=Bordo.estado();
            if(s.escolha==='caca')Bordo.mudar({materia:a.materia+5});
            else Bordo.mudar({prestigio:{...a.prestigio,'east-foosha':(a.prestigio?.['east-foosha']||0)+15}})
          }
          if(s.capitulo===5){s.titulo='Rei dos Piratas';Bordo.mudar({nivel:4})}
      }
      const p=Era.ler('ultimoPersonagem',{});if(p.nome!==Era.nome)throw Error('Reabra a ficha do capitão.');
      C.salvar(s);
      p.missoesConcluidas=[...(p.missoesConcluidas||[]),{id:c.id,titulo:c.titulo,periodo:c.periodo,rank:c.rank,organizacao:Era.org,escolha:s.escolha,concluidaEm:new Date().toISOString()}];
      const r=valor(c);
      await R.concluirAtividade(p,{tipo:'missao',titulo:c.titulo,rank:c.rank,periodo:c.periodo,recompensas:r});
      Era.noticia(s.titulo&&c.indice===4?'Conquistou o último horizonte!':'Concluiu '+c.titulo,2500*(C.ranks.indexOf(c.rank)+1));
      Bordo.cena('Recompensa · Rank '+c.rank,c.titulo,'+'+r.exp+' EXP · +'+r.berris+' Berris');
      desenhar();return
   }
   C.salvar(s);desenhar()
 }
 $('quadro-saga').onclick=async e=>{
   const b=e.target.closest('[data-m]');if(ocupado||!b)return;
   ocupado=true;try{
    const f=()=>realizar(b);if(b.dataset.m==='receber'&&navigator.locks)await navigator.locks.request('missao-'+Era.nome,f);else await f()
   }catch(e){msg('Confira seu progresso no diário. '+e.message)}finally{ocupado=false}
 };
 addEventListener('pageshow',desenhar);desenhar();
})();
