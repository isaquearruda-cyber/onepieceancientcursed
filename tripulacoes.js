// O servidor confere cargos, convites, saldos e alianças em cada operação.
window.Tripulacoes=(()=>{
 const E=Era.escapar;
 const painel=(titulo,sub,corpo)=>`<section class="painel"><small>${E(sub)}</small><h2>${E(titulo)}</h2>${corpo}</section>`;
 const acao=(id,titulo,alvo='')=>`<button type="submit" name="ordem" value="${id}" data-alvo="${alvo}">${E(titulo)}</button>`;
 const num=(nome,texto,max=10000)=>`<label>${texto} <input name="${nome}" required type="number" min="1" max="${max}" placeholder="1"></label> `;
 const quantia=num('valor','Dobrões'),capitao=num('id','Nº do capitão',Number.MAX_SAFE_INTEGER);
 const linha=(texto,corpo)=>`<form class="linha-mar"><span>${E(texto)}</span><div>${corpo}</div></form>`;
 const preco={transferir:'Transferir o comando e passar a imediato',expulsar:'Retirar o companheiro da equipe',depositar:'Depositar no cofre coletivo',pagar:'Pagar com dinheiro do cofre',dividir:'Dividir o valor por pessoa usando o cofre',base:'Investir no porto',sair:'Deixar a tripulação',recompensa:'Reservar seus dobrões para o vencedor de um duelo',romper:'Cancelar o acordo'};
 function pagina(d){
   const g=d.grupo,lider=d.cargo==='Capitão',convites=d.convites||[],membros=d.membros||[];
   const convite=convites.map(c=>linha(c.nome,acao('aceitar','Aceitar',c.id)+acao('recusar','Recusar',c.id))).join('');
   let html=!g?painel('Forme sua tripulação','Convites válidos por 24 horas',convite+
      linha('Novo grupo','<input aria-label="Nome do grupo" name="nome" placeholder="Nome da tripulação" required minlength="3" maxlength="36">'+acao('criar','Fundar'))):
     painel(g.nome,d.cargo+' · '+membros.length+'/30 · Equipe #'+g.id,
       (lider||d.cargo==='Imediato'?linha('Convite',capitao+acao('convidar','Convidar')):'')+
       membros.map(m=>linha(m.nome+' #'+m.id+' · '+m.cargo+' · Doou '+m.doado+' · Recebeu '+m.recebido,
         m.id===d.eu?(lider?'Você':acao('sair','Sair')):!lider?'':
         (m.cargo==='Tripulante'?acao('promover','Promover',m.id):acao('rebaixar','Rebaixar',m.id))+
         acao('transferir','Passar comando',m.id)+acao('expulsar','Dispensar',m.id))+
         (lider&&m.id!==d.eu?linha('Pagar a '+m.nome,quantia+acao('pagar','Pagar',m.id)):'')).join(''));
   if(g){
     const bases=(d.territorios||[]).filter(id=>!g.sede||id===g.sede);
     const porto=id=>Portos[id]?.nome||id;
     html+=painel('Cofre · '+g.cofre+' dobrões','Saldo pessoal · '+d.saldo,
       linha('Contribuição',quantia+acao('depositar','Depositar'))+
       (lider&&membros.length>1?linha('Valor para cada um dos '+membros.length+' membros',quantia+acao('dividir','Dividir')):'')+
       '<details><summary>Últimas movimentações</summary>'+(d.historico||[]).map(r=>'<p>'+E(new Date(r.quando).toLocaleString('pt-BR')+' · '+r.texto+' · Saldo '+r.saldo)+'</p>').join('')+'</details>');
     html+=painel(g.sede?porto(g.sede)+' · Nível '+g.nivel:'Base de operações','Território',
       '<p>Cada nível soma 1 de dano nas incursões da sede enquanto sua equipe controla o porto.</p>'+
       (!bases.length?'<p>Conquiste '+E(g.sede?porto(g.sede):'um porto')+' na arena.</p>':
        lider&&g.nivel<5?linha('Investir no porto','<select aria-label="Sede" name="ilha">'+bases.map(i=>'<option value="'+E(i)+'">'+E(porto(i))+'</option>').join('')+'</select>'+acao('base','Investir '+(g.nivel+1)*50)):''));
     html+=painel('Alianças','+3 de dano lutando com um aliado ativo',
       (d.ligas||[]).map(l=>linha(l.nome+' · '+(l.enviada&&l.recebida?'Aliados':l.enviada?'Pendente':l.recebida?'Proposta recebida':'Independente'),
         !lider?'':(!l.enviada?acao('aliar',l.recebida?'Aceitar':'Propor',l.id):'')+(l.enviada||l.recebida?acao('romper','Encerrar',l.id):''))).join('')||'<p>Nenhuma outra equipe registrada.</p>');
   }
   return html+painel('Cartazes de procura','Duelos com no mínimo cinco turnos',
    '<p>O prêmio fica reservado até alguém vencer o alvo. Você pode cancelar sua parte antes do resgate. O autor não recebe a própria oferta.</p>'+
    linha('Oferecer recompensa',capitao+quantia+acao('recompensa','Reservar'))+
    (d.procurados||[]).map(p=>linha('#'+p.id+' '+p.nome+' · '+p.premio+' dobrões',p.minha?acao('cancelar','Cancelar minha oferta',p.id):'')).join(''))+
    painel('Copa semanal','Uma vitória por rival · Reinicia segunda às 00h UTC',
     '<a href="#arena">Ir à arena ›</a>'+(d.copa||[]).map((p,i)=>'<p>'+(i+1)+'º · '+E(p.nome)+' · '+p.vitorias+' vitórias</p>').join(''))
 }
 let gravando=false,versao=0;
 function montar(el,atualizar){
    const raiz=document.createElement('div');
    el.replaceChildren(raiz);
    async function pedir(ordem,args){
      const n=++versao;
      if(ordem!=='listar')gravando=true;
      if(!raiz.children.length)raiz.textContent='Consultando a frota…';
      raiz.inert=true;
      try{
        const r=await Onda.pedir(ordem,args,undefined,false,'tripulacoes');
        if(!raiz.isConnected||n!==versao)return;
        atualizar(r.saldo);raiz.innerHTML=pagina(r)
      }catch(e){
        if(!raiz.isConnected||n!==versao)return;
        if(!raiz.children.length)raiz.textContent='Tripulações indisponíveis. Confira a conexão e a versão do servidor.';
        raiz.querySelector('[role=alert]')?.remove();
        const erro=document.createElement('p');erro.role='alert';erro.textContent=e.message;raiz.prepend(erro);erro.scrollIntoView({block:'center'})
      }finally{raiz.inert=false;if(ordem!=='listar')gravando=false}
    }
    raiz.onsubmit=e=>{
       e.preventDefault();if(gravando||!e.submitter)return;
       const b=e.submitter,ordem=b.value,args=Object.fromEntries(new FormData(e.target));
       if(b.dataset.alvo)args.id=b.dataset.alvo;
       if(preco[ordem]&&!confirm(preco[ordem]+'? '+e.target.textContent+' '+(args.valor||'')))return;
       pedir(ordem,args)
    };
    pedir('listar',{})
 }
 return {montar}
})();
