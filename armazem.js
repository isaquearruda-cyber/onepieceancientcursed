(()=>{
 const $=id=>document.getElementById(id),todos=[];
 const cat={alimentacao:'Comidas',medicinais:'Remédios',armamentos:'Armamentos',vestimentas:'Armaduras',equipamentos:'Acessórios',ferramentas:'Profissões',navegacao:'Navegação',tecnologicos:'Tecnologia'};
 const oficios=['Cartografo','Timoneiro','Navegador','Medico','Cozinheiro','Ferreiro','Alfaiate','Musico','Arqueologo','Biologo','Carpinteiro','Cientista','Botanico','Tesoureiro','Interrogador','Torturador','Informante','Oficial tatico','Erudito','Agente de inteligencia','Artilheiro','Explorador','Corretor'];
 function lote(tipo,lista,preco){
   lista.split('|').forEach((nome,i)=>{
      const cura=tipo==='alimentacao'?[35,50,65,85,110,145,180,220,255,310][i]:tipo==='medicinais'?[65,110,165,235,300,420][i]:undefined;
      const oficio=tipo==='ferramentas'?oficios[i]:undefined;
      const grau=oficio?1:Math.min(4,i%5);
      const item={nome,tipo,cura,oficio,raridade:Era.raridades[grau],preco:cura?cura*3:preco*[1,2,4,8,15][grau],origem:'Armazém'};
      if(nome.endsWith('da aurora'))item.conjunto='Aurora';
      const slot=({armamentos:'arma',vestimentas:'roupa',navegacao:'naval'})[tipo]||'acessorio';
      item.descricao=cura?'Recupera '+cura+' HP.':(oficio?oficio+' · ':'')+'+'+Era.poder(item,slot)+' '+Era.atributos[slot][0]+(oficio?' · Bônus de ofício +8 já somado quando aplicável.':'');
      todos.push(item);
   });
 }
 lote("alimentacao","Tangerina|Bolinho de arroz|Pão de alho|Sopa de algas|Atum grelhado|Espeto de javali|Lámen do cais|Pernil assado|Moqueca da enseada|Banquete dos gigantes");
 lote("medicinais","Bandagem|Pomada de ervas|Tônico restaurador|Kit médico|Soro de coral|Elixir do cirurgião");
 lote("armamentos","Adaga de convés|Sabre curvo|Rapieira|Katana da aurora|Montante negro|Porrete|Machado de abordagem|Martelo de guerra|Maça do vulcão|Guandao do trovão|Lança|Arpão farpado|Tridente|Foice de corrente|Naginata lunar|Estilingue|Arco longo|Besta de repetição|Pistola dupla|Rifle de precisão|Soqueira|Tonfa|Bastão de aço|Manoplas de impacto|Canhão portátil",450);
 lote("vestimentas","Jaqueta de couro|Peitoral de escamas|Armadura de placas|Manto da névoa|Armadura do leviatã",390);
 lote("equipamentos","Luvas náuticas|Botas de ferro|Colar de jade|Anel de obsidiana|Diadema solar",380);
 lote("navegacao","Sextante|Bússola polar|Log Pose triplo|Vela de seda|Leme de carvalho",480);
 lote("tecnologicos","Visor de vigia|Comunicador de bolso|Braço mecânico|Escudo de pressão|Propulsor de pulso",520);
 lote("ferramentas","Estojo de cartas|Compasso de leme|Astrolábio|Maleta de cirurgia|Facas de chef|Martelo de forja|Kit de costura|Bandolim de bordo|Pincel de escavação|Lupa de campo|Plaina naval|Microscópio|Prensa botânica|Livro-caixa|Gravador de depoimentos|Máscara de carcereiro|Caderno cifrado|Mesa de estratégia|Enciclopédia|Lente de disfarce|Mira balística|Picareta de campo|Balança mercante",420);
 const f=$('categoria'),g=$('mercadorias'),busca=$('buscar');
 f.add(new Option('Todas as categorias',''));
 for(const [id,nome] of Object.entries(cat))f.add(new Option(nome,id));
 const normal=s=>s.normalize("NFD").replace(/[\u0300-\u036f]/g,'').toLowerCase();
 function listar(){
    const itens=todos.filter(i=>(!f.value||i.tipo===f.value)&&normal(i.nome+' '+i.descricao).includes(normal(busca.value)));
    $('quantos').textContent=itens.length+' de '+todos.length+' itens';
    g.innerHTML=itens.map(i=>`<article>${Bordo.icone(i)}<div><small>${i.raridade}</small><h3>${i.nome}</h3><span>${i.descricao}</span></div>${Relicario.classe(i)?'<button data-ver="'+todos.indexOf(i)+'" aria-label="Inspecionar '+i.nome+' em 3D">3D ↻</button>':''}<button data-venda="${todos.indexOf(i)}">Comprar · ${i.preco.toLocaleString('pt-BR')} B</button></article>`).join('')||'<p>Nenhum produto encontrado.</p>';
 }
 f.onchange=busca.oninput=listar;listar();
 g.onclick=e=>{
   if(e.target.hasAttribute("data-ver"))return Relicario.abrir(todos[e.target.dataset.ver]);
   const i=todos[e.target.dataset.venda];if(!i)return;
   const p=progresso();
   if(p.berris<i.preco)return RpgFeedback.aviso('Berris insuficientes',[i.nome]);
   if(!Bordo.ganhar(i))return RpgFeedback.aviso('Mochila cheia',[]);
   Contratos.registrar('comprar');p.berris-=i.preco;RpgSistemas.salvarProgresso(personagem,p);
   renderizar();RpgFeedback.aviso('Compra realizada',[i.nome,'−'+i.preco+' Berris']);
 };
})();
