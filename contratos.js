// O diário é separado por capitão e avança somente com ações concluídas.
window.Contratos=(()=>{
 const B=Bordo,E=Era.escapar,ranks='EDCBA',chave="rpg_missoes_aceitas_"+Era.nome.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 const tarefas={
   taverna:["Ouvir a taberneira","cidade.html?ilha=east-foosha","Na Vila Foosha, visite a taverna."],
   pescar:["Pescar um peixe","mundo.html","Lance a linha no pesqueiro do cais ou pelo radar no mar."],
   grelhar:["Preparar atum grelhado","navio.html#tripulacao","Na cozinha, grelhe o peixe que você pescou."],
   ervas:["Colher ervas","aventuras.html#oficio","Encontre ervas na ilha e colha no tempo certo."],
   doar:["Ajudar os moradores","aventuras.html#oficio","Doe uma erva na oficina da ilha."],
   mina:["Extrair minério","aventuras.html#oficio","Encontre um veio na ilha e acerte a faixa dourada."],
   forja:["Fundir um lingote","aventuras.html#oficio","Funda dois minérios na oficina."],
   buscar:["Procurar vestígios","aventuras.html","Alcance um cristal na trilha da ilha."],
   plantar:["Colher trigo","aventuras.html#oficio","Plante trigo, espere crescer e colha."],
   pao:["Assar pão","aventuras.html#oficio","Use dois trigos para assar pão."],
   mercado:["Visitar o mercado","cidade.html?ilha=east-shells","Visite a loja em Shells Town."],
   comprar:["Comprar no armazém","loja.html","Compre uma provisão ou um equipamento."],
   tesouro:["Abrir baú de naufrágio","mundo.html","No radar, navegue até um naufrágio. Ao chegar, ice o baú pelo radar."],
   treino:["Treinar no convés","navio.html#tripulacao","Use Treinar no convés."],
   cauda:["Seguir pegadas em Little Garden","cidade.html?ilha=paraiso-little-garden","Visite a mata dos brontossauros."],
   baleia:["Investigar a mata de Zou","cidade.html?ilha=novo-zou","Encontre o terceiro marco na floresta."],
   inscricao:["Decifrar o mapa","aventuras.html","Visite os três marcos e desvende a câmara do terceiro."],
   oficio:["Trabalhar no seu ofício","navio.html#tripulacao","Use Exercer profissão a bordo."],
   luta:["Vencer um duelo","batalha.html","Derrote o adversário e salve a vitória."],
   tirano:["Derrotar o tirano","batalha.html?chefe=dinossauro","Salve a vitória sobre o tirano."],
   rival:["Vencer o capitão rival","batalha.html?rival=1","O rival evolui a cada vitória. Salve o resultado."],
   guardiao:["Derrotar o guardião","batalha.html?chefe=guardiao","Vença o guardião de ametista."],
   fantasma:["Vencer o capitão fantasma","batalha.html?chefe=espectro","Salve a vitória contra o Capitão Sem-Lua."],
   rei:["Derrotar o Rei dos Mares","batalha.html?chefe=rei","Salve sua vitória contra o Rei dos Mares."]
 };
 const ciclos={saga:'Campanha',diarias:'Diárias',semanais:'Semanais',mensais:'Mensais'};
 const historias=[
 ['Um sinal no cais','O farol da vila apagou. A taberneira viu um navio sem bandeira levando a última carga de mantimentos.','taverna pescar grelhar','east'],
 ['A carga perdida','Os moradores precisam decidir entre socorrer a vila e perseguir os saqueadores.','buscar','south'],
 ['Rastros na selva','O mapa do imediato indica um depósito entre os vulcões. As pegadas ainda estão frescas.','cauda buscar tirano','paraiso'],
 ['A pedra que canta','Uma inscrição em Zou aponta para uma segunda pedra nas ruínas. Desvende o código antes do rival.','baleia buscar inscricao guardiao','novo'],
 ['O último horizonte','O navio sem bandeira voltou com as cartas roubadas. Enfrente o guardião da passagem e seu rival pelo título de Rei dos Piratas.','fantasma rei rival','calm']
 ];
 const operacoes=[
 ['A última remessa','O cais precisa de provisões antes da troca de guarda.','pescar grelhar','east'],
 ['A botica da enseada','Reabasteça a enfermaria dos moradores.','ervas doar','south'],
 ['Ferro para a frota','A oficina perdeu as reservas de metal em uma emboscada.','mina mina forja','north'],
 ['Contrato de escolta','Uma mercadora busca proteção até o fim do turno.','mercado luta','west'],
 ['A trilha do mapa','Uma inscrição anuncia a chegada da lua nova.','buscar inscricao','paraiso'],
 ['Pão para a tripulação','Abasteça o refeitório com a colheita da ilha.','plantar pao','skypiea'],
 ['Destroços à deriva','Vasculhe os destroços e entregue a carga sob escolta.','tesouro treino luta','calm'],
 ['Aprendiz do porto','Reúna experiência antes de enfrentar o rival do cais.','oficio treino rival','novo']
 ];
 function estado(){
   const s=B.estado().contratos||{ativos:[],pagos:[],capitulo:0,rival:0};
   const ficha=Era.ler('ultimoPersonagem',{});
   if(ficha.nome===Era.nome&&Array.isArray(ficha.missoesConcluidas)){
      const ids=new Set(s.pagos);
      for(const m of ficha.missoesConcluidas){
        if(!m?.id?.startsWith?.('rota-'))continue;
        ids.add(m.id);
        if(m.periodo==='saga'){s.capitulo=Math.max(s.capitulo,Number(m.id.split('-').pop())+1);s.escolha??=m.escolha}
      }
      s.pagos=[...ids];s.ativos=s.ativos.filter(c=>!ids.has(c.id))
   }
   return s;
 }
 function salvar(s){
    B.mudar({contratos:s});
    const outras=Era.ler(chave,[]).filter(i=>!i.saga);
    localStorage.setItem(chave,JSON.stringify([...s.ativos.map(c=>({id:c.id,titulo:c.titulo,rank:c.rank,periodo:c.periodo,saga:true})),...outras].slice(0,60)));
 }
 function fim(periodo){
    const t=new Date();t.setHours(0,0,0,0);
    if(periodo==='mensais')t.setMonth(t.getMonth()+1,1);
    else t.setDate(t.getDate()+(periodo==='semanais'?7-(t.getDay()+6)%7:1));
    return t.getTime();
 }
 const ativos=s=>s.ativos.filter(c=>!c.vence||c.vence>Date.now());
 function criar(periodo,rank,indice){
   const s=estado(),hist=periodo==='saga',vence=hist?0:fim(periodo),nivel=ranks.indexOf(rank);
   const [titulo,descricao,seq,mar]=hist?historias[indice]:operacoes[(indice+nivel+Math.floor(vence/86400000))%operacoes.length];
   let passos=seq.split(' ');
   if(hist&&indice===1)passos.push(...(s.escolha==='socorro'?['ervas','doar']:['treino','rival']));
   if(!hist){
      if(nivel>=2)passos.push(['luta','tirano','guardiao'][nivel-2]);
      if(nivel===1)passos.unshift('oficio');
      if(periodo!=='diarias')passos.push('buscar','rival');
      if(periodo==='mensais')passos.push('treino','fantasma')
   }
   return {id:['rota',periodo,vence,rank,indice].join('-'),periodo,vence,rank,titulo,descricao,mar,passos,indice,etapa:0};
 }
 function link(c){
    const t=tarefas[c.passos[c.etapa]];
    if(!t)return 'missoes.html?aba=ativas';
    if(t[1].startsWith('cidade.html')){
      const ilha=t[1].split('=')[1];
      if((Era.diario().ultima||'east-foosha')!==ilha)return 'navio.html?para='+encodeURIComponent(ilha);
    }
    const etapa=c.passos[c.etapa];
    const ilha=Era.diario().ultima||'east-foosha';
    const local={tirano:'paraiso-little-garden',fantasma:'paraiso-thriller-bark-grand'}[etapa];
    if(local&&local!==ilha)return 'navio.html?para='+local;
    if(['taverna','pescar','mina','ervas','forja','buscar','inscricao','mercado','cauda','baleia','tirano','guardiao','fantasma'].includes(etapa))return 'ilha.html?missao='+etapa;
    return t[1].startsWith('batalha')?t[1]+(t[1].includes('?')?'&':'?')+'rank='+c.rank+'&contratoRota='+encodeURIComponent(c.id):t[1]
 }
 function registrar(tipo,detalhe){
    if(!Era.nome||!B.estado().contratos)return;
    const s=estado();s.ativos=ativos(s);
    const feitos=[];
    for(const c of s.ativos){
       const k=c.passos[c.etapa];
       if(k!==tipo||(k==='luta'&&ranks.indexOf(detalhe)<ranks.indexOf(c.rank)))continue;
       c.etapa++;feitos.push(c);
    }
    if(!feitos.length)return;
    salvar(s);if(document.body)rastrear(feitos[0]);Era.som('premio')
 }
 function rastrear(c=ativos(estado())[0]){
    const velho=document.getElementById('contrato-hud');
    if(!c||!Era.nome||document.getElementById('quadro-saga')||document.getElementById('porto')||B.ler()){velho?.remove();return}
    const alvo=tarefas[c.passos[c.etapa]];
    const a=velho||document.createElement('details');
    a.id='contrato-hud';a.innerHTML=`<summary>✦ ${c.etapa}/${c.passos.length} · ${alvo?alvo[0]:'Resgatar prêmio'}</summary><b>${E(c.titulo)}</b><p>${alvo?alvo[2]:'Você terminou todas as etapas.'}</p><a href="${link(c)}">${alvo?'Ir à etapa':'Receber'} ›</a> <a href="missoes.html?aba=ativas">Diário</a>`;
    if(!velho)document.body.append(a)
 }
 addEventListener('DOMContentLoaded',()=>rastrear());
 return {estado,salvar,ativos,criar,link,tarefas,registrar,ciclos,historias,ranks}
})();
