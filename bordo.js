// Dados da aventura separados por personagem. Só o servidor libera uma viagem compartilhada.
window.Bordo=(()=>{
 const nome=Era.nome, chave='embarque_'+nome, local='ancora_'+nome;
 const navio=location.pathname.endsWith('/navio.html');
 const ler=()=>Era.ler(chave,null), salvar=v=>{
    if(v)localStorage.setItem(chave,JSON.stringify(v));else localStorage.removeItem(chave);
 };
 const estado=()=>({...{nivel:0,cor:'#13778c',simbolo:'✦',estilo:0,vitorias:0,dominadas:[],haki:[0,0,0],frutas:[],materia:0},...Era.ler('aventura_'+nome,{})});
 const mudar=campos=>localStorage.setItem('aventura_'+nome,JSON.stringify({...estado(),...campos}));
 function proteger(){
    if(!nome||navio||!ler())return;
    document.documentElement.inert=true;
    document.documentElement.style.visibility='hidden';
    location.replace('navio.html');
 }
 proteger();
 addEventListener('pageshow',proteger);
 addEventListener('storage',e=>{if(e.key===chave)proteger()});
 function vital(){
   const p=Era.ler("ultimoPersonagem",{}),a=p.atributosDistribuidos||p.atributos||{};
   const nivel=Number(p.progressoRpg?.nivel||1);
   const max=Math.round(260+(Number(a.forcaVital||a.vitalidade||a.hp||80)+Era.bonus('acessorio'))*2.1+nivel*16)+15*(estado().raca||0);
   const hp=Math.min(max,Math.max(0,Number(Era.ler('vida_'+nome,max))));
   return {max,hp};
 }
 function vida(v){
   const {max}=vital(),hp=Math.max(0,Math.min(max,Math.round(v)));
   if(nome)localStorage.setItem('vida_'+nome,hp);
   document.body?.classList.toggle('ferido',hp<=max*.25);
   document.querySelectorAll('[data-saude]').forEach(el=>el.textContent='HP '+hp+' / '+max);
   return hp;
 }
 const cura=i=>['alimentacao','medicinais','consumiveis'].includes(i?.tipo)&&!i.fruta ? Number(i.cura)||(i.tipo==='medicinais'?160:90):0;
 const guardar=inv=>localStorage.setItem('inventario_'+nome,JSON.stringify(inv));
 function ganhar(item){
   const inv=Era.inventario(),pilha=inv.find(i=>cura(i)&&i.nome===item.nome&&cura(i)===cura(item));
   if(pilha)pilha.quantidade=Number(pilha.quantidade||1)+1;
   else if(inv.length>=120)return false;
   else inv.unshift({id:crypto.randomUUID(),quantidade:1,raridade:'Comum',origem:'Expedição',...item});
   guardar(inv);return true;
 }
 function consumir(id){
   const inv=Era.inventario(),idx=inv.findIndex(i=>String(i.id)===String(id)),item=inv[idx],{hp,max}=vital();
   if(!item||item.quantidade<=0) return 'Item indisponível.';
   let msg;
   if(item.fruta){
     const s=estado();
     if(s.fruta)return 'Você já tem um poder.';
     mudar({fruta:item.fruta,maestria:0,frutas:[...new Set([...s.frutas,item.fruta])]});
     msg='Poder adquirido · '+item.nome;
     cena('Akuma no Mi',item.nome,'O mar reconheceu seu novo poder.');
     document.body.classList.add("desperto");
   }else{
     if(!cura(item))return 'Item não consumível.';
     if(hp>=max&&(item.tipo!=='alimentacao'||(estado().comida??100)>=100))return 'Seu HP já está cheio.';
     if(item.tipo==='alimentacao')mudar({comida:Math.min(100,(estado().comida??100)+35)});
     msg=hp>=max?item.nome+' · Saciedade '+estado().comida+'%':item.nome+' · +'+(vida(hp+cura(item))-hp)+' HP';
   }
   if((item.quantidade=Number(item.quantidade||1)-1)<1)inv.splice(idx,1);
   guardar(inv);Era.som('premio');return msg;
 }
 function cena(tag,titulo,frase,quadro){
    const el=document.createElement('button');
    el.className="cena-mar";
    if(quadro!==undefined)el.dataset.terra=quadro;
    el.innerHTML='<small></small><b></b><span></span><em>Toque para continuar</em>';
    [tag,titulo,frase].forEach((t,i)=>el.children[i].textContent=t);
    el.onclick=()=>el.remove();
    document.body.append(el);setTimeout(()=>el.remove(),Era.mov?4200:1800);
 }
 function receber(r){
   const v=r.viagem;
   salvar(v?{...v,eu:r.eu,relogio:r.agora-Date.now(),rede:true}:null);
   proteger();
 }
 const baixar=async(acao,args)=>{const r=await Frota.enviar(acao,args);receber(r);return r.viagem};
 function chegar(alvo){
    const v=ler();
    if(v) localStorage.setItem("rpg_viagem_atual_"+nome,JSON.stringify({alvo,mar:Portos[alvo].mar,origem:Portos[v.origem].nome,destino:Portos[alvo].nome,quando:new Date().toISOString()}));
    localStorage.setItem(local,alvo);salvar(null);
    const d=Era.diario();d.ultima=alvo;Era.gravar(d);
    location.replace("cidade.html?ilha="+encodeURIComponent(alvo));
 }
 function somRegional(id){
   const el=document.getElementById('musica-fundo');
   if(!el||!['east','north','south','west','calm','red','skypiea','reverse','paraiso','novo'].includes(id))return;
   const url="assets/audio/mares/"+id+".mp3";
   if(!el.src.endsWith(url)){
     const tocando=!el.paused;
     el.src=url;
     if(tocando)el.play().catch(()=>{});
   }
 }
 addEventListener('DOMContentLoaded',()=>{
   if(!nome)return;
   const s=estado(),{hp,max}=vital();
   document.body.classList.toggle('ferido',hp<=max*.25);
   document.body.classList.toggle('desperto',!!s.desperta);
   somRegional(document.body.dataset.mar||new URLSearchParams(location.search).get('ilha')?.split('-')[0]||ler()?.alvo?.split('-')[0]||Era.diario().ultima?.split('-')[0]||'east');
   if(!navio&&!ler()&&s.prisao>Date.now()&&document.body.dataset.tela==='batalha'){location.replace('aventuras.html');return}
   if(!ler()&&Frota.inscrito())Frota.enviar('estado').then(r=>{
      if(r.viagem&&!ler()){receber(r);if(navio)location.replace('navio.html')}
   }).catch(()=>{});
   if(document.body.id==='porto'&&!s.intro&&s.tutorial===true){
     mudar({intro:true});
     cena('Prólogo · '+Era.org,nome,'O farol se apaga. Do outro lado do recife, uma vela sem bandeira se aproxima.');
   }
 });
 return {estado,mudar,vital,vida,cura,ganhar,consumir,guardar,ler,salvar,baixar,chegar,local,cena,somRegional};
})();

// Boneco articulado com passos alternados. O retrato da ficha continua disponível no perfil.
Bordo.avatar=()=>{
 const s={...Bordo.estado()},m=s.modelo||Era.p.modelo||{};s.roupa=s.roupa||m.roupa;s.cabelo=s.cabelo||m.cabelo;const cor=(s,def)=>/^#[a-f\d]{6}$/i.test(s)?s:def;
 return `<svg class="marujo ${s.desperta?'ascenso':''}" viewBox="0 0 80 108" aria-label="Avatar" style="--casaca:${cor(s.roupa,'#1d93a7')};--cabelo:${cor(s.cabelo,'#4e2926')};--aura:${s.desperta?'#ae73ff':s.vitorias>4?'#ffd852':'#39dbf2'}">
 <ellipse cx="40" cy="100" rx="24" ry="5" fill="#00112380"/>
 <g stroke="#211939" stroke-width="3" stroke-linejoin="round">
 <path class="passo" fill="#432739" d="M25 71h14v25H19v-8l5-2Z"/>
 <path class="passo outro" fill="#432739" d="M41 71h14l1 15 5 2v8H41Z"/>
 <g class="peito"><path d="M24 52h32l5 26H18Z" fill="var(--casaca)"/>
 <path d="M34 54h12l-2 19h-8Z" fill="#fff6df"/>
 <path d="M21 69h38v7H21Z" fill="#b13d41"/><path d="M35 68h10v9H35Z" fill="gold"/>
 <g fill="${cor(m.pele,'#e89d70')}"><path class="braco" d="M22 55Q11 55 10 72q5 8 12 1l5-17Z"/><path class="braco outro" d="M58 55Q69 55 70 72q-5 8-12 1l-5-17Z"/>
 <rect x="15" y="12" width="50" height="44" rx="21"/></g>
 <path fill="var(--cabelo)" d="M14 38 7 23l10 1L13 9l13 2L39 2l10 6 14-2-2 8 11 5-7 19-8-13-22-6-13 13-1-7Z"/>
 <path d="M28 31v8m22-8v8m-15 6q5 5 11 0" fill="none" stroke-linecap="round"/>
 ${s.adereco===1?'<path d="M14 26q26-10 52 0l-1-8q-23-10-52 0Z" fill="#de3034"/>':s.adereco===2?'<path d="M16 24l46 13M43 32h15q1 15-15 9Z" fill="#262136"/>':''}
 </g></g></svg>`
};
Bordo.artes=new Map(Object.entries({
 "Kit de Reparo Naval": [4, 0],
 "Mapa Riscado dos Blues": [4, 1],
 "Ração de Convés": [4, 2],
 "Lanterna de Vigia": [4, 3],
 "Bússola de Corrente": [4, 4],
 "Capa de Marinheiro Antiga": [4, 5],
 "Selo de Contrato Mercante": [4, 6],
 "Caixa de Sinalizadores": [4, 7],
 "Tangerina": [0, 0],
 "Bolinho de arroz": [0, 1],
 "Pão de alho": [0, 2],
 "Sopa de algas": [0, 3],
 "Atum grelhado": [0, 4],
 "Espeto de javali": [0, 5],
 "Lámen do cais": [0, 6],
 "Pernil assado": [0, 7],
 "Moqueca da enseada": [0, 8],
 "Banquete dos gigantes": [0, 9],
 "Bandagem": [0, 10],
 "Pomada de ervas": [0, 11],
 "Tônico restaurador": [0, 12],
 "Kit médico": [0, 13],
 "Soro de coral": [0, 14],
 "Elixir do cirurgião": [2, 20],
 "Adaga de convés": [1, 0],
 "Sabre curvo": [1, 1],
 "Rapieira": [1, 2],
 "Katana da aurora": [1, 3],
 "Montante negro": [1, 4],
 "Porrete": [1, 5],
 "Machado de abordagem": [1, 6],
 "Martelo de guerra": [1, 7],
 "Maça do vulcão": [1, 8],
 "Guandao do trovão": [1, 9],
 "Lança": [1, 10],
 "Arpão farpado": [1, 11],
 "Tridente": [1, 12],
 "Foice de corrente": [1, 13],
 "Naginata lunar": [1, 14],
 "Estilingue": [1, 15],
 "Arco longo": [1, 16],
 "Besta de repetição": [1, 17],
 "Pistola dupla": [1, 18],
 "Rifle de precisão": [1, 19],
 "Soqueira": [1, 20],
 "Tonfa": [1, 21],
 "Bastão de aço": [1, 22],
 "Manoplas de impacto": [1, 23],
 "Canhão portátil": [1, 24],
 "Jaqueta de couro": [2, 0],
 "Peitoral de escamas": [2, 1],
 "Armadura de placas": [2, 2],
 "Manto da névoa": [2, 3],
 "Armadura do leviatã": [2, 4],
 "Luvas náuticas": [2, 5],
 "Botas de ferro": [2, 6],
 "Colar de jade": [2, 7],
 "Anel de obsidiana": [2, 8],
 "Diadema solar": [2, 9],
 "Sextante": [2, 10],
 "Bússola polar": [2, 11],
 "Log Pose triplo": [2, 12],
 "Vela de seda": [2, 13],
 "Leme de carvalho": [2, 14],
 "Visor de vigia": [2, 15],
 "Comunicador de bolso": [2, 16],
 "Braço mecânico": [2, 17],
 "Escudo de pressão": [2, 18],
 "Propulsor de pulso": [2, 19],
 "Estojo de cartas": [3, 0],
 "Compasso de leme": [3, 1],
 "Astrolábio": [3, 2],
 "Maleta de cirurgia": [3, 3],
 "Facas de chef": [3, 4],
 "Martelo de forja": [3, 5],
 "Kit de costura": [3, 6],
 "Bandolim de bordo": [3, 7],
 "Pincel de escavação": [3, 8],
 "Lupa de campo": [3, 9],
 "Plaina naval": [3, 10],
 "Microscópio": [3, 11],
 "Prensa botânica": [3, 12],
 "Livro-caixa": [3, 13],
 "Gravador de depoimentos": [3, 14],
 "Máscara de carcereiro": [3, 15],
 "Caderno cifrado": [3, 16],
 "Mesa de estratégia": [3, 17],
 "Enciclopédia": [3, 18],
 "Lente de disfarce": [3, 19],
 "Mira balística": [3, 20],
 "Picareta de campo": [3, 21],
 "Balança mercante": [3, 22],
 "Sabre do coral": [2, 21],
 "Manto do almirante": [2, 22],
 "Baú de âmbar": [2, 23],
 "Anel do redemoinho": [2, 24],
 "Insígnia de Vitória": [4, 8],
 "Troféu de Comandante": [4, 9],
 "Fruta de Maré": [4, 10],
 "Fruta de Cristal": [4, 11],
 "Fruta de Sol": [4, 12],
 "Baú do Atol de Vidro": [4, 13],
 "Baú de Jade": [4, 14],
 "Bote": [4, 15],
 "Veleiro": [4, 16],
 "Fragata": [4, 17],
 "Peixe-lanterna": [4, 18],
 "Água doce": [4, 19],
 "Ervas": [4, 20],
 "Trigo": [4, 21],
 "Minério": [4, 22],
 "Madeira": [4, 23],
 "Pérola": [4, 24],
 "Log Pose do explorador": [5, 24],
 "Caldo de bordo": [5, 14],
 "Lingote": [3, 23],
 "Cristal": [3, 24],
 "Coração das profundezas": [5, 12],
 "Fruta de Tempestade": [5, 0],
 "Fruta de Cinza": [5, 1],
 "Fruta de Âmbar": [5, 2],
 "Fruta de Plasma": [5, 3],
 "Fruta de Névoa": [5, 4],
 "Fruta de Granito": [5, 5],
 "Fruta de Som": [5, 6],
 "Fruta de Lótus": [5, 7],
 "Fruta de Vórtice": [5, 8],
 "Sabre do eclipse": [5, 9],
 "Manto da aurora": [5, 10],
 "Log Pose de âmbar": [5, 11],
 "Manopla da tormenta": [5, 13],
 "Kit de Navegador Beta": [5, 15],
 "Ração de Campanha Temperada": [5, 16],
 "Den Den de Diagnóstico": [5, 17],
 "Capa do Testador da Aurora": [5, 18],
 "Caixa de Materiais do Estaleiro": [5, 19],
 "Log Pose de Calibração Azul": [5, 20],
 "Núcleo de Vontade do Beta Tester": [5, 21],
 "Mapa do tesouro": [5, 22],
 "Carne": [5, 23],
 "Yoru": [6, 0],
 "Ace": [6, 1],
 "Murakumogiri": [6, 2],
 "Shodai Kitetsu": [6, 3],
 "Wado Ichimonji": [6, 4],
 "Enma": [6, 5],
 "Ame no Habakiri": [6, 6],
 "Nidai Kitetsu": [6, 7],
 "Shusui": [6, 8],
 "Yubashiri": [6, 9],
 "Sandai Kitetsu": [6, 10],
 "Kashu": [6, 11],
 "Yamaoroshi": [6, 12],
 "Raiu": [6, 13],
 "Durandal": [6, 14],
 "Hana Arashi": [6, 15],
 "Terry Sword": [6, 16],
 "Bruiser Axe": [6, 17],
 "Kikoku": [6, 18],
 "Soto Muso": [6, 19],
 "Oto": [6, 20],
 "Pretzel": [6, 21],
 "Napoleon": [6, 22],
 "Shirauo": [6, 23],
 "Hassaikai": [6, 24],
 "Takeru": [7, 0],
 "Sukesan": [7, 1],
 "Kakun": [7, 2],
 "Soto": [7, 3],
 "Tsujishibai": [7, 4],
 "Kogarashi": [7, 5],
 "Kiribachi": [7, 6],
 "Shigure": [7, 7],
 "Funkfreed": [7, 8],
 "Bambina": [7, 9],
 "Soul Solid": [7, 10],
 "Saber de Gryphon": [7, 11],
 "Kogatana": [7, 12],
 "Blue Ten": [7, 13],
 "Karakuri": [7, 14],
 "Punhos de lâmina de Kuro": [7, 15],
 "Espadas de Hannyabal": [7, 16],
 "Toge Toge": [7, 17],
 "Machado de Morgan": [7, 18],
 "Jitte de Smoker": [7, 19],
 "Bisento de Hody": [7, 20],
 "Punhais de Buggy": [7, 21],
 "Espadas de Cabaji": [7, 22],
 "Thousand Sunny": [8, 0],
 "Going Merry": [8, 1],
 "Red Force": [8, 2],
 "Oro Jackson": [8, 3],
 "Moby Dick": [8, 4],
 "Polar Tang": [8, 5],
 "Victoria Punk": [8, 6],
 "Nostra Castello": [8, 7],
 "Queen Mama Chanter": [8, 8],
 "Saber of Xebec": [8, 9],
 "Thriller Bark": [8, 10],
 "Noah": [8, 11],
 "Navio de Guerra da Marinha": [8, 12],
 "Encouraçado da Marinha": [8, 13],
 "Navio de Patrulha da Marinha": [8, 14],
 "Barco Simples": [8, 15],
 "Veleiro Leve": [8, 16],
 "Navio de guerra": [8, 17],
 "Navio lendário": [8, 18],
 "Navio reforçado": [8, 19]
}));
Bordo.nomeArte=n=>n.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
Bordo.alternativos=new Map(Array.from(Bordo.artes,([n,v])=>[Bordo.nomeArte(n),v]));
Bordo.generico=nome=>{
 const modelo=[
  [/escudo/,[8,20]],[/pocao|elixir/,[8,21]],[/berri|moedas|dinheiro/,[8,22]],[/atum|pescado/,[8,23]],[/ancora/,[8,24]],
  [/carta nautica|mapa/,[7,23]],[/perola/,[7,24]],[/espada|sabre/,[1,1]],[/katana/,[1,3]],[/pistola/,[1,18]],[/capa/,[2,3]],
  [/bussola/,[4,4]],[/bau|cofre/,[4,14]],[/perna assada/,[0,7]],[/contrato/,[4,6]],[/luneta/,[2,15]],[/ferro/,[4,22]],[/tonico/,[0,12]],[/cristal/,[3,24]]
 ];
 return modelo.find(([t])=>t.test(nome))?.[1];
};
Bordo.icone=i=>{
 const nome=String(i.nome||''),h=[...nome].reduce((v,x)=>(Math.imul(v,31)+x.codePointAt(0))>>>0,3);
 const tipo=i.categoria||i.tipo||'',chave=Bordo.nomeArte(nome);
 const cad=Bordo.artes.get(nome)||Bordo.alternativos.get(chave)||Bordo.generico(chave);
 const [folha,n]=cad||(
   i.fruta?[4,10+h%3]:/barco|navio/i.test(tipo)?[4,15+h%3]:
   /armamento|espada|katana|sabre|adaga|naginata|arma|lâmina/i.test(tipo)?[1,/katana|espada|sabre/i.test(tipo)?h%5:h%25]:
   /alimentacao/.test(tipo)?[0,h%10]:/medicinais|consumiveis/.test(tipo)?[0,10+h%5]:
   /tesouros/.test(tipo)?[4,13+h%2]:/equipamentos|vestimentas/.test(tipo)?[2,h%10]:
   /navegacao/.test(tipo)?[2,10+h%5]:/materiais|recursos/.test(tipo)?[4,20+h%5]:[3,h%25]);
 const atlas=folha?'onda/itens'+folha:'rumo/armazem';
 return `<i aria-hidden="true" class="saque produto${folha===5?' emblema':''}"  style="background-image:url(assets/img/${atlas}.webp);background-position:${n%5*25}% ${Math.floor(n/5)*25}%;${Bordo.alternativos.has(chave)?'':'filter:hue-rotate('+h%360+'deg) drop-shadow(0 3px 2px #00152680)'}"></i>`;
};
