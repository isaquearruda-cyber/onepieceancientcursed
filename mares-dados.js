window.RpgMaresDados = (function () {
	function ilha(id, nome, tipo, locais, ordem) {
		return {
			id: id,
			nome: nome,
			tipo: tipo,
			locais: locais,
			ordem: ordem
		};
	}

	return [
		{ id: "east", pagina: "mar-east.html", nome: "East Blue", cor: "#36e0ff", aberto: true, desc: "Mar inicial clássico, com vilas pequenas, piratas locais e rotas curtas.", ilhas: [
			ilha("foosha", "Vila Foosha", "Reino de Goa", ["Porto da vila", "Bar da Makino", "Monte Colubo", "Costa dos bandidos"], 1),
			ilha("shells", "Shells Town", "Base da Marinha", ["Quartel 153", "Praça de execução", "Docas militares"], 2),
			ilha("orange", "Orange Town", "Cidade costeira", ["Rua principal", "Pet Shop", "Porto quebrado"], 3),
			ilha("syrup", "Vila Syrup", "Ilha agrícola", ["Mansão Kaya", "Ladeira da vila", "Costa norte"], 4),
			ilha("baratie", "Baratie", "Restaurante marítimo", ["Convés", "Cozinha", "Doca de clientes"], 5),
			ilha("arlong", "Arlong Park", "Base de piratas", ["Parque", "Vila Cocoyasi", "Sala dos mapas"], 6),
			ilha("loguetown", "Loguetown", "Cidade do começo e do fim", ["Praça da execução", "Rua comercial", "Porto final"], 7)
		]},
		{ id: "north", pagina: "mar-north.html", nome: "North Blue", cor: "#8fb7ff", aberto: true, desc: "Mar de reinos frios, tecnologia militar e linhagens perigosas.", ilhas: [
			ilha("flevance", "Flevance", "Ruínas da Cidade Branca", ["Hospital abandonado", "Minas de chumbo âmbar", "Ruínas da fronteira"], 2),
			ilha("lvneel", "Lvneel", "Reino explorador", ["Castelo", "Porto real", "Guilda de exploradores"], 3),
			ilha("spider", "Spider Miles", "Distrito industrial", ["Fábricas", "Mercado negro", "Docas enferrujadas"], 4),
			ilha("minion", "Minion Island", "Ilha criminosa", ["Leilão secreto", "Penhascos", "Baía escondida"], 5)
		]},
		{ id: "south", pagina: "mar-south.html", nome: "South Blue", cor: "#64d6a4", aberto: true, desc: "Mar de ilhas quentes, caçadores, comércio e rotas de contrabando.", ilhas: [
			ilha("baterilla", "Baterilla", "Ilha residencial", ["Vila costeira", "Casa isolada", "Praia oeste"], 2),
			ilha("karate", "Ilha Karate", "Centro marcial", ["Dojo principal", "Arena pública", "Porto dos lutadores"], 3),
			ilha("torino", "Reino Torino", "Ilha medicinal", ["Árvore gigante", "Vila das aves", "Laboratório natural"], 4),
			ilha("briss", "Briss Kingdom", "Reino marítimo", ["Porto real", "Mercado de mapas", "Farol sul"], 5)
		]},
		{ id: "west", pagina: "mar-west.html", nome: "West Blue", cor: "#b989ff", aberto: true, desc: "Mar de máfias, famílias poderosas e ilhas de clima misterioso.", ilhas: [
			ilha("ohara", "Ohara", "Ruínas de Ohara", ["Restos da Árvore da Onisciência", "Costa arqueológica", "Ruínas da biblioteca"], 3),
			ilha("ilusia", "Reino Ilusia", "Reino político", ["Palácio", "Praça central", "Porto diplomático"], 4),
			ilha("thriller", "Antigo ancoradouro", "Vestígios de Thriller Bark", ["Doca vazia", "Correntes partidas", "Trilha do West Blue"], 6),
			ilha("kano", "País Kano", "Reino de guerreiros", ["Portão real", "Arena", "Docas dos Happo"], 5)
		]},
		{ id: "reverse", pagina: "mar-reverse.html", nome: "Reverse Mountain", cor: "#ffcf5a", aberto: true, desc: "Rota especial onde as correntes dos quatro Blues sobem a montanha e abrem caminho para a Grand Line.", ilhas: [
			ilha("canal-east", "Canal do East Blue", "Entrada de corrente", ["Farol de aproximação", "Corrente ascendente", "Recifes de impacto"], 1),
			ilha("canal-north", "Canal do North Blue", "Entrada de corrente", ["Portão norte", "Parede vermelha", "Zona de neblina"], 2),
			ilha("canal-south", "Canal do South Blue", "Entrada de corrente", ["Portão sul", "Corrente de subida", "Doca de reparo"], 3),
			ilha("canal-west", "Canal do West Blue", "Entrada de corrente", ["Portão oeste", "Túnel de espuma", "Rochas de navegação"], 4),
			ilha("reverse-mountain", "Reverse Mountain", "Cruzamento mundial", ["Topo das correntes", "Canal central", "Queda para a Grand Line"], 5),
			ilha("twin-cape", "Twin Cape", "Entrada da Grand Line", ["Farol do Crocus", "Ponto de registro", "Rumo ao Paraíso"], 6)
		]},
		{ id: "calm", pagina: "mar-calm.html", nome: "Calm Belt", cor: "#a9b0ad", aberto: true, desc: "Faixa sem ventos, rota extrema com Reis dos Mares e travessias de alto risco.", ilhas: [
			ilha("amazon-lily", "Amazon Lily", "Ilha das Kuja", ["Portão Kuja", "Arena da tribo", "Floresta de cobras"], 1),
			ilha("rusukaina", "Rusukaina", "Ilha selvagem", ["Costa das feras", "Selva central", "Campo de treinamento"], 2),
			ilha("ninho-reis", "Ninho dos Reis dos Mares", "Zona proibida", ["Corrente parada", "Ossada colossal", "Fenda profunda"], 3)
		] },
		{ id: "paraiso", pagina: "mar-paraiso.html", nome: "Grand Line: Paraíso", cor: "#ffcf5a", aberto: true, desc: "Primeira metade da Grand Line, cheia de ilhas estranhas, clima instável e rotas de Log Pose.", ilhas: [
			ilha("whisky-peak", "Whisky Peak", "Cidade de caçadores", ["Entrada festiva", "Cemitério de espadas", "Bar da fronteira"], 1),
			ilha("little-garden", "Little Garden", "Selva pré-histórica", ["Trilha dos brontossauros", "Vulcão ativo", "Campo dos gigantes"], 2),
			ilha("drum", "Drum Island", "Reino de neve", ["Castelo de Drum", "Vila médica", "Montanha nevada"], 3),
			ilha("alabasta", "Alabasta", "Reino desértico", ["Alubarna", "Yuba", "Rainbase"], 4),
			ilha("jaya", "Jaya", "Ilha de piratas", ["Mock Town", "Floresta sul", "Costa do Knock Up Stream"], 5),
			ilha("water-seven", "Water 7", "Cidade das águas", ["Galley-La", "Blue Station", "Docas de reparo"], 6),
			ilha("enies-lobby", "Enies Lobby", "Ilha judicial", ["Portão principal", "Torre da justiça", "Ponte da hesitação"], 7),
			ilha("thriller-bark-grand", "Thriller Bark", "Triângulo Florian · Navio-ilha", ["Mansão", "Cemitério", "Floresta escura"], 8),
			ilha("sabaody", "Arquipélago Sabaody", "Manguezais gigantes", ["Grove 1", "Casa de leilão", "Oficina de revestimento"], 9)
		] },
		{ id: "skypiea", pagina: "mar-skypiea.html", nome: "Mar do Céu", cor: "#f4f0c8", aberto: true, desc: "Rotas aéreas sobre nuvens, ilhas celestes e correntes verticais.", ilhas: [
			ilha("angel-island", "Angel Island", "Cidade celeste", ["Portão do Céu", "Lovely Street", "Costa das nuvens"], 1),
			ilha("upper-yard", "Upper Yard", "Terra sagrada", ["Floresta de Vearth", "Ruínas de Shandora", "Altar gigante"], 2),
			ilha("weatheria", "Weatheria", "Ilha meteorológica", ["Laboratório climático", "Doca de balões", "Praça dos sábios"], 3),
			ilha("birka", "Birka", "Ruínas celestes", ["Templo quebrado", "Arquivo antigo", "Campo elétrico"], 4)
		] },
		{ id: "novo", pagina: "mar-novo.html", nome: "Novo Mundo", cor: "#ff7b7b", aberto: true, desc: "Segunda metade da Grand Line, território de Yonkou, alianças e guerras gigantes.", ilhas: [
			ilha("fishman-island", "Ilha dos Homens-Peixe", "Sob a Red Line · 10.000 m de profundidade", ["Palácio Ryugu", "Distrito dos tritões", "Noah"], 1),
			ilha("punk-hazard", "Punk Hazard", "Ilha experimental", ["Lado fogo", "Lado gelo", "Laboratório central"], 2),
			ilha("dressrosa", "Dressrosa", "Reino coliseu", ["Coliseu Corrida", "Palácio real", "Porto subterrâneo"], 3),
			ilha("zou", "Zou", "Nas costas de Zunesha", ["Floresta da Baleia", "Ducado de Mokomo", "Escalada pela perna do elefante"], 4),
			ilha("whole-cake", "Whole Cake Island", "Território doce", ["Chateau", "Floresta sedutora", "Porto das tortas"], 5),
			ilha("wano", "Wano", "País fechado", ["Capital das Flores", "Onigashima", "Udon"], 6),
			ilha("egghead", "Egghead", "Ilha do futuro", ["Labophase", "Fabriophase", "Doca dos Pacifistas"], 7),
			ilha("elbaf", "Elbaf", "Terra dos gigantes", ["Vila guerreira", "Árvore colossal", "Costa dos gigantes"], 8)
		] },
		{ id: "red", pagina: "mar-red.html", nome: "Red Line", cor: "#e24b4b", aberto: true, desc: "Cordilheira mundial, pontos sagrados e rotas de travessia entre oceanos.", ilhas: [
			ilha("mariejois", "Mary Geoise", "Terra sagrada", ["Portão dos dragões", "Pátio sagrado", "Elevador da Red Line"], 1),
			ilha("reverse-red", "Cume da Reverse Mountain", "Travessia mundial", ["Corrente central", "Penhascos vermelhos", "Farol alto"], 2),
			ilha("red-port", "Red Port", "Porto da Red Line", ["Bondola", "Praça dos viajantes", "Docas oficiais"], 3)
		] }
	];
})();

// Índices das miniaturas na carta e no mundo jogável.
window.arteDaIlha = function (mar, id) {
    const ilhas = {
        shells: 9, orange: 10, syrup: 5, baratie: 10, arlong: 9, loguetown: 10,
        lvneel: 9, spider: 10, minion: 3, karate: 8, torino: 5, briss: 4,
        ohara: 5, ilusia: 9, kano: 8, "twin-cape": 10, "amazon-lily": 8, "ninho-reis": 3,
        "whisky-peak": 2, "little-garden": 5, drum: 1, alabasta: 4, "water-seven": 10,
        "enies-lobby": 9, "thriller-bark-grand": 3, sabaody: 5, "upper-yard": 5,
        "fishman-island": 6, "punk-hazard": 7, dressrosa: 4, zou: 5, "whole-cake": 6,
        wano: 8, egghead: 9, elbaf: 5, mariejois: 9, "red-port": 10
    };
    return ilhas[id] ?? ({east:0,north:1,south:0,west:3,reverse:2,calm:5,paraiso:0,skypiea:6,novo:7,red:2})[mar];
};

// Travessias de fronteira. As distâncias são unidades do jogo, sem escala geográfica.
window.Travessias=[
 ...["east","north","south","west"].map((m,i)=>[[ "east-loguetown","north-minion","south-briss","west-kano"][i],"reverse-canal-"+m,2]),
 ["reverse-twin-cape","paraiso-whisky-peak",1],["paraiso-jaya","skypiea-angel-island",2],
 ["paraiso-sabaody","novo-fishman-island",2],["paraiso-sabaody","red-red-port",1],
 ["red-red-port","novo-punk-hazard",3],["red-reverse-red","reverse-reverse-mountain",1],
 ["east-loguetown","calm-ninho-reis",4],["south-baterilla","calm-amazon-lily",3],
 ["paraiso-sabaody","calm-amazon-lily",2],["west-kano","calm-ninho-reis",5],
 ["north-minion","calm-ninho-reis",5],["calm-ninho-reis","novo-egghead",5]
];
window.Portos=Object.fromEntries(window.RpgMaresDados.flatMap(m=>m.ilhas.map(i=>[m.id+"-"+i.id,{...i,regiao:m.id,mar:m.nome}])));


// Cada etapa corresponde a uma viagem existente. Travessias de fronteira têm distância própria.
window.Rumos=(()=>{
 const atual=()=>Object.hasOwn(Portos,Era.diario().ultima)?Era.diario().ultima:'east-foosha';
 const ligacoes=new Map(Travessias.flatMap(([a,b,n])=>[[a+'|'+b,n],[b+'|'+a,n]]));
 function distancia(i,j){
   const a=Portos[i],b=Portos[j];
   if(!a||!b||i===j)return 0;
   return a.regiao===b.regiao?Math.abs(a.ordem-b.ordem)||1:ligacoes.get(i+'|'+j)||0;
 }
 function trace(inicio,fim){
    if(!Object.hasOwn(Portos,inicio)||!Object.hasOwn(Portos,fim))return [];
    const fila=new Set(Object.keys(Portos)),dist=new Map([[inicio,0]]),antes=new Map();
    while(fila.size){
      let p=null;
      for(const i of fila)if(dist.has(i)&&(!p||dist.get(i)<dist.get(p)))p=i;
      if(!p)return [];
      if(p===fim){
         const t=[fim];while(antes.has(p)){p=antes.get(p);t.unshift(p)}return t
      }
      fila.delete(p);
      for(const i of fila){
        const n=distancia(p,i),custo=dist.get(p)+n+.01;
        if(n&&custo<(dist.get(i)??Infinity)){dist.set(i,custo);antes.set(i,p)}
      }
    }
    return []
 }
 return {atual,trace,distancia}
})();
