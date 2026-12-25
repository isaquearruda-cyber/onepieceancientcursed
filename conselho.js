(()=>{
 const convite=location.hash.match(/^#ativar=([a-f0-9-]{36})$/i)?.[1];
 if(convite)history.replaceState(null,"",location.pathname);
 const $=id=>document.getElementById(id),E=Era.escapar,lista=v=>v||[];
 const op=(id,t)=>`<button data-cmd="${id}">${t}</button>`;
 let estado,painel,ocupado=false;
 const msg=t=>{$("recado").textContent=t;setTimeout(()=>$("recado").textContent='',5200)};
 async function agir(fn){
    if(ocupado)return;ocupado=true;
    try{await fn()}catch(e){msg(e.message)}finally{ocupado=false}
 }
 function render(){
    const p=painel.eu,g=p.bando,aliados=lista(painel.ranking).filter(i=>i.bando===g);
    $('eu').textContent=p.nome+' · Capitão #'+p.id;
    $('rede').innerHTML=`<small>Online · ${p.saldo} dobrões</small><p>Abra o navio para entrar com um código, ou prepare uma viagem pelo atlas e convide até 11 companheiros.</p>
    <a href="navio.html" class="principal">Meu navio</a><a href="aventura.html">Planejar viagem</a><a href="mundo.html">Mar aberto</a><a href="gazeta.html">Jornal e mercado</a>${op('atualizar','Atualizar')}`;
    const lider=lista(estado.lideres).find(i=>i.bando===g);
    $('conclave').innerHTML=`<section class="painel"><small>Eleições</small><h2>${E(g||'Sem bando')}</h2>${g?`<p>${lider?'Capitão eleito · '+E(lider.nome)+' ('+lider.votos+')':'Eleja o capitão do bando.'}</p>${aliados.map(i=>op('voto'+i.id,'Votar · '+E(i.nome))).join('')}`:'<a href="bando.html">Criar bando</a>'}</section>
    <section class="painel"><small>Diplomacia</small><h2>Pactos e disputas</h2>
    ${lista(estado.pactos).map(t=>{
      const aceito=lista(estado.pactos).find(o=>o.origem===t.alvo&&o.alvo===t.origem&&o.acordo==='Aliança');
      return `<p>${E(t.origem)} → ${E(t.alvo)} · ${t.acordo==='Aliança'&&!aceito?'Proposta de aliança':E(t.acordo)}</p>`;
    }).join('')||'<p>Para formar uma aliança, os dois capitães precisam aceitá-la.</p>'}
    ${lider?.id===p.id?`<select id="alvo">${lista(painel.bandos).filter(i=>i.bando!==g).map(i=>'<option>'+E(i.bando)+'</option>').join('')}</select>${['Aliança','Rivalidade','Neutro'].map(t=>op('pacto'+t,t)).join('')}`:''}</section>
    <section class="painel"><small>Mural da campanha</small><h2>Contratos</h2>
    ${lista(estado.criacao).map(i=>`<article><h3>${E(i.tipo)} · ${E(i.nome)}</h3><p>${E(i.descricao)}</p>${i.recebido?'Concluído':op('obra'+i.id,({Item:'Receber',Fruta:'Colher',Ilha:'Explorar'})[i.tipo]||'Batalhar · '+i.valor+' dobrões')}${estado.mestre?op('fim'+i.id,'Arquivar'):''}</article>`).join('')||'<p>Nenhum contrato do mestre no momento.</p><a href="gazeta.html#guerra">Disputar territórios</a>'}</section>`;
    $('mestre').innerHTML='';
    if(!estado.mestre)return;
    const ec=estado.economia;
    $('mestre').innerHTML=`<section class="painel"><small>Administração</small><h2>Economia do servidor</h2><p>${ec.contas} capitães · ${ec.saldo} dobrões · ${ec.ofertas} ofertas · ${ec.suspensoes} suspensões</p>
    <label>Capitão<select id="jogador">${lista(painel.ranking).map(i=>`<option value="${i.id}">#${i.id} · ${E(i.nome)}</option>`).join('')}</select></label>
    <label>Valor em dobrões ou horas de suspensão (0 para reativar)<input id="valor" type="number" min="0" max="10000"></label>
    ${op('premiar','Premiar')}${op('suspender','Aplicar suspensão')}
    <h3>Novo conteúdo</h3><select id="tipo">${['Evento','Missão','Item','Fruta','Chefe','Ilha'].map(t=>'<option>'+t+'</option>').join('')}</select>
    <input placeholder="Nome" maxlength="48" id="nome"><textarea id="descricao" maxlength="260" placeholder="História ou descrição"></textarea>
    <input type="number" id="premio" placeholder="Recompensa de combate em dobrões" min="0" max="10000">${op('publicar','Publicar na campanha')}</section>`;
 }
 async function atualizar(){
   painel=await Frota.entrar();estado=await Frota.enviar('conselho');
   if(convite&&!estado.mestre){
      const {url,anonKey}=SUPABASE_CONFIG;
      const r=await fetch(url+"/rest/v1/rpc/assumir_painel",{method:"POST",headers:{"Content-Type":"application/json",apikey:anonKey,Authorization:"Bearer "+anonKey},
        body:JSON.stringify({segredo:localStorage.getItem("frota_chave_"+Era.nome),convite})});
      if(!r.ok)throw Error("Abra o convite no mesmo navegador e personagem usados para entrar na frota.");
      estado=await Frota.enviar("conselho");
   }
   render();
   if(convite&&estado.mestre)$("mestre").scrollIntoView();
 }
 $('ligar').onclick=()=>agir(atualizar);
 if(Frota.inscrito())agir(atualizar);
 else if(convite)$("rede").firstElementChild.textContent="Entre com o mesmo personagem e navegador já cadastrados na frota para ativar o painel." ;
 $('conselho').onclick=e=>{
   const c=e.target.dataset.cmd;if(!c)return;
   agir(async()=>{
     if(c.startsWith('voto'))await Frota.enviar('votar',{id:+c.slice(4)});
     if(c.startsWith('pacto'))await Frota.enviar('pacto',{acordo:c.slice(5),alvo:$('alvo').value});
     if(c.startsWith('obra')){
        const item=estado.criacao.find(i=>i.id===+c.slice(4));
        if(['Chefe','Missão','Evento'].includes(item.tipo)){
           localStorage.setItem('desafio_'+Era.nome,JSON.stringify(item));
           return Era.navegar('batalha.html?chefe='+({Chefe:'rei',Missão:'tritao',Evento:'wotan'})[item.tipo]+'&rank=B&obra='+item.id);
        }
        if(Era.inventario().length>=120)throw Error("Mochila cheia.");
        await Frota.enviar('resgatar',{id:item.id});
        if(item.tipo==='Ilha'){
          Bordo.mudar({ilhas:[...(Bordo.estado().ilhas||[]),{id:item.id,nome:item.nome,descricao:item.descricao}]});
          Bordo.cena('Ilha descoberta',item.nome,'Explore pelo atlas · '+item.descricao);
        }
        Bordo.ganhar({nome:item.tipo==='Ilha'?'Baú de '+item.nome:item.nome,tipo:item.tipo==='Ilha'?'tesouros':item.tipo==='Fruta'?'especiais':'equipamentos',fruta:item.tipo==='Fruta'?item.nome:null,descricao:item.descricao,raridade:'Épico'});
     }
     if(c==='publicar')await Frota.enviar(c,{tipo:$('tipo').value,nome:$('nome').value,descricao:$('descricao').value,valor:+$('premio').value});
     if(c.startsWith('fim'))await Frota.enviar('arquivar',{id:+c.slice(3)});
     if(['premiar','suspender'].includes(c)&&confirm('Confirmar a ação para o capitão #'+$('jogador').value+'?'))await Frota.enviar(c,{id:+$('jogador').value,valor:+$('valor').value});
     await atualizar();msg("Conselho atualizado.");
   });
 };
})();
