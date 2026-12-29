// Ordem das trilhas, escala dos marcos e ruínas exploráveis são adaptações para o RPG.
window.Regioes=(()=>{
 const dados={
  foosha:['moinho','Campo dos moinhos','Encosta do Colubo','Gruta dos contrabandistas','Faroleiro da Névoa'],
  shells:['forte','Restaurante do porto','Pátio da execução','Quartel da 153ª divisão','Carcereiro de Bronze'],
  orange:['vila','Loja de animais','Praça do prefeito','Depósito do cais','Saqueador das Telhas'],
  syrup:['mansao','Rampa sul','Rampa norte','Mansão na colina','Predador da Encosta'],
  baratie:['barco','Doca flutuante','Convés do restaurante','Despensa da cozinha','Quebra-Cascos'],
  arlong:['pomar','Laranjal de Cocoyasi','Tanque do parque','Sala dos mapas','Vigia dos Recifes'],
  loguetown:['forte','Rua das espadas','Praça do cadafalso','Arsenal da Marinha','Sentinela da Praça'],
  flevance:['branca','Hospital em ruínas','Veio de chumbo âmbar','Galeria da Cidade Branca','Espectro de Marfim'],
  lvneel:['mansao','Porto dos exploradores','Praça do reino','Arquivo do castelo','Guardião do Atlas'],
  spider:['fabrica','Cais industrial','Ferro-velho','Fornalha abandonada','Mastim de Ferro'],
  minion:['neve','Baía gelada','Vila fantasma','Refúgio na colina','Fera do Silêncio'],
  baterilla:['pomar','Praia das palmeiras','Cabanas costeiras','Porão da casa isolada','Ladrão da Enseada'],
  karate:['pagode','Pátio de treino','Arena dos mestres','Dojo da montanha','Presa de Jade'],
  torino:['arvore','Raízes da árvore gigante','Ninho das aves','Biblioteca de plantas','Rapina Ancestral'],
  briss:['barco','Porto do reino','Estaleiro de exploração','Arquivo dos navegantes','Vigia do Briss'],
  ohara:['arvore','Lago dos livros','Raízes carbonizadas','Acervo soterrado','Eco do Conhecimento'],
  ilusia:['mansao','Porto dos emissários','Praça real','Salão do palácio','Leão da Corte'],
  thriller:['tumulo','Amarras abandonadas','Correntes partidas','Doca esquecida do West Blue','Fera das Correntes'],
  kano:['pagode','Agulhas de pedra','Portão do reino','Pavilhão dos guerreiros','Punho da Cordilheira'],
  'canal-east':['canal','Farol leste','Primeira subida','Túnel dos recifes','Quebra-Leme'],
  'canal-north':['canal','Parede norte','Subida da neblina','Abrigo das vigias','Fera da Bruma'],
  'canal-south':['canal','Doca de reparos','Crista sul','Duto da corrente','Quebra-Quilha'],
  'canal-west':['canal','Rochedos do oeste','Subida da espuma','Caverna das ondas','Besta da Espuma'],
  'reverse-mountain':['canal','Encontro dos quatro mares','Canal de descida','Passagem da montanha','Predador das Alturas'],
  'twin-cape':['farol','Farol dos Cabos Gêmeos','Baía da baleia','Galeria do faroleiro','Vigia da Corrente'],
  'amazon-lily':['pagode','Muralha Kuja','Arena das guerreiras','Santuário das serpentes','Cobra da Muralha'],
  rusukaina:['arvore','Árvore de abrigo','Território das feras','Covil das estações','Senhor das 48 Estações'],
  'ninho-reis':['ossos','Mar sem vento','Ossada colossal','Fenda dos Reis','Devorador de Frotas'],
  'whisky-peak':['cacto','Canal de chegada','Colina das lápides','Adega dos caçadores','Presa do Cacto'],
  'little-garden':['ossos','Pegadas dos saurópodes','Ossadas dos Reis dos Mares','Gruta vulcânica','Tirano da Cratera'],
  drum:['neve','Bighorn','Picos de Drum','Dispensário do castelo','Fera da Geada'],
  alabasta:['deserto','Oásis de Yuba','Rainbase','Catacumbas de Alubarna','Escorpião de Areia'],
  jaya:['vila','Mock Town','Floresta do sul','Gruta do jato marítimo','Caçador das Copas'],
  'water-seven':['agua','Blue Station','Doca 1','Oficina da Galley-La','Demolidor dos Canais'],
  'enies-lobby':['forte','Portão principal','Ponte da Hesitação','Arquivo judicial','Carrasco da Torre'],
  'thriller-bark-grand':['tumulo','Cemitério','Floresta sombria','Mansão do nevoeiro','Capitão Sem-Lua'],
  sabaody:['mangue','Bosque 1','Parque dos bosques','Oficina de revestimento','Caçador de Resina'],
  'angel-island':['nuvem','Praia das nuvens','Lovely Street','Oficina de dials','Vigia do Mar Branco'],
  'upper-yard':['arvore','Floresta de Vearth','Altar do sacrifício','Ruínas de Shandora','Sentinela de Ouro'],
  weatheria:['balao','Doca aérea','Jardim das chuvas','Laboratório de meteorologia','Condutor dos Ventos'],
  birka:['nuvem','Borda da nuvem','Campo das ruínas','Arquivo dos céus','Faísca Antiga'],
  'fishman-island':['coral','Enseada das sereias','Floresta do Mar','Palácio Ryugu','Predador Abissal'],
  'punk-hazard':['dual','Lado em chamas','Lado congelado','Terceiro laboratório','Quimera Térmica'],
  dressrosa:['arena','Coliseu Corrida','Planalto real','Porto subterrâneo','Campeão do Coliseu'],
  zou:['baleia','Trilha de subida','Mokomo','Floresta da Baleia','Presa de Ametista'],
  'whole-cake':['doce','Floresta sedutora','Capital dos doces','Adega do castelo','Bisca de Açúcar'],
  wano:['pagode','Capital das Flores','Pedreira de Udon','Fortaleza de Onigashima','Presa de Ônix'],
  egghead:['fabrica','Fabriophase','Nuvens industriais','Labophase','Protótipo Zero'],
  elbaf:['arvore','Vila dos guerreiros','Escola dos gigantes','Galerias de Adam','Gigante das Raízes'],
  mariejois:['mansao','Bondola','Praça sagrada','Salão de Pangea','Guardião do Mármore'],
  'reverse-red':['canal','Rocha de subida','Cume da Red Line','Posto de observação','Eco Escarlate'],
  'red-port':['forte','Cais oficial','Praça dos viajantes','Estação da Bondola','Vigia da Fronteira']
 };
 // Os moradores são personagens originais do RPG. As equipes temporárias evitam
 // transformar ilhas desertas, ruínas e trechos de travessia em cidades habitadas.
 const oficios={
   foosha:'Moleiro|Pescadora|Pastor',shells:'Recruta|Cozinheira|Sentinela',orange:'Tratadora|Feirante|Pedreiro',
   syrup:'Jardineira|Mordomo|Carpinteiro',baratie:'Chef|Garçom|Padeira',arlong:'Citricultora|Irrigador|Mergulhadora',
   loguetown:'Espadeiro|Oficial|Leiloeira',flevance:'Pesquisador|Perita|Prospector',lvneel:'Expedicionária|Cronista|Arauto',
   spider:'Soldadora|Sucateiro|Fundidor',minion:'Batedor|Socorrista|Alpinista',baterilla:'Trançadora|Pescador|Parteira',
   karate:'Instrutora|Aprendiz|Árbitro',torino:'Botânica|Observador|Coletora',briss:'Construtor|Veleira|Explorador',
   ohara:'Arquivista|Arqueóloga|Restaurador',ilusia:'Emissária|Escriba|Guarda real',thriller:'Vigia|Mergulhador|Perita',
   kano:'Escultor|Arqueira|Mestre de armas','twin-cape':'Faroleira|Vigia|Socorrista','amazon-lily':'Arqueira|Guerreira|Sentinela',
   rusukaina:'Rastreador|Batedora|Naturalista','ninho-reis':'Vigia|Observadora|Arpoeiro','whisky-peak':'Caçadora|Coveiro|Destilador',
   'little-garden':'Paleontóloga|Batedor|Vulcanóloga',drum:'Cirurgiã|Alpinista|Enfermeiro',alabasta:'Caravaneiro|Tecelã|Guarda do deserto',
   jaya:'Garimpeira|Lenhador|Mergulhadora','water-seven':'Calafate|Maquinista|Engenheira naval','enies-lobby':'Escrivã|Carcereiro|Agente',
   'thriller-bark-grand':'Coveiro|Vigia|Pesquisadora',sabaody:'Revestidor|Guia do parque|Coletora de resina',
   'angel-island':'Artesã de dials|Mensageiro|Vendedora','upper-yard':'Batedora|Guardião|Arqueóloga',weatheria:'Climatologista|Balonista|Meteorologista',
   birka:'Observadora|Explorador|Cronista','fishman-island':'Coraleira|Batedor|Guarda do palácio','punk-hazard':'Vulcanólogo|Perita|Técnico',
   dressrosa:'Gladiadora|Florista|Anão artesão',zou:'Mosqueteira|Guardião|Herborista','whole-cake':'Confeiteira|Chocolatier|Padeiro',
   wano:'Samurai|Artesã|Ferreiro',egghead:'Mecânica|Inventor|Roboticista',elbaf:'Guerreira|Professor|Lenhador',
   mariejois:'Diplomata|Escrivã|Guarda real','red-port':'Operador|Despachante|Fiscal'
 };
 const povos={
    'fishman-island':['Sereianos','Homem Peixe','Wotan'],zou:['Minks'],elbaf:['Gigante'],'amazon-lily':['Kujas'],
    'angel-island':['Skypeans'],'upper-yard':['Shandians'],birka:['Birka'],dressrosa:['Humano','Humano','Tontattas'],
    'water-seven':['Humano','Humano','Ciborgues'],egghead:['Ciborgues','Humano'],arlong:['Humano','Humano','Homem Peixe']
 };
 const fachadas={
   barco:['Salão do restaurante','Despensa','Camarote','Oficina de bordo','Mastro principal'],
   forte:['Cantina do quartel','Armazém','Dormitório','Arsenal','Torre de vigia'],
   agua:['Taverna dos canais','Mercado da doca','Pensão da ponte','Estaleiro','Torre das marés'],
   neve:['Chalé da serra','Mercado de inverno','Refúgio','Oficina aquecida','Torre do vale'],
   pagode:['Casa de chá','Feira de seda','Hospedaria','Forja de lâminas','Torre do sino'],
   coral:['Salão das pérolas','Feira de corais','Pousada das conchas','Oficina da enseada','Torre de coral'],
   baleia:['Cozinha de Mokomo','Feira dos Minks','Abrigo da copa','Oficina das raízes','Vigia de Mokomo'],
   doce:['Confeitaria','Mercado de doces','Casa de biscoito','Oficina de açúcar','Torre de glacê'],
   fabrica:['Refeitório','Almoxarifado','Alojamento','Laboratório','Chaminé'],
   deserto:['Casa de especiarias','Bazar','Pensão do oásis','Ourivesaria','Torre do deserto']
 };
 function cotidiano(id){
   const estilo=dados[id][0],racas=povos[id]||['Humano'];
   const campo=estilo==='canal'||['flevance','minion','ohara','thriller','upper-yard','birka','punk-hazard','rusukaina','little-garden','ninho-reis'].includes(id);
   const portas=campo?['Cozinha da expedição','Posto de trocas','Abrigo','Oficina de campo',estilo==='canal'?'Posto da corrente':'Observatório de campo']:
      fachadas[estilo]||['Taverna da Enseada','Mercado','Alojamento','Oficina',id==='foosha'?'Moinho':'Torre de vigia'];
   return {portas,campo,raca:i=>racas[i%racas.length],oficios:(oficios[id]||'Piloto do canal|Vigia da corrente|Cartógrafa').split('|')}
 }

 function ler(id){
   const [estilo,...resto]=dados[id],chefe=resto.pop();
   return {estilo,locais:resto,chefe}
 }
 function construir({ref,fixo,bloco,poste,nivel,obst,ocupado,seed}){
   const {estilo,locais}=ler(Portos[ref].id),pontos=[];
   const areia=0xe8c58b,madeira=0x73412e,ouro=0xffc751,pedra=0x9a9197,verde=0x248763,mar=0x19acba;
   // Procura terreno firme e um corredor de aproximação amplo antes de erguer a fachada.
   const livre=(x,z)=>nivel(x,z)>1.3&&!ocupado(x,z,2.2)&&obst.every(a=>a.w?Math.abs(a.x-x)>a.w+2.4||Math.abs(a.z-z)>a.d+2.4:Math.hypot(a.x-x,a.z-z)>a.r+2.4);
   for(const [i,[u,v]] of [[-22,29],[26,-27],[-40,-4]].entries()){
     let x,z;
     for(let j=0;j<400;j++){
       const t=seed%50+j*2.4,r=Math.sqrt(j)*1.37;
       x=u+Math.cos(t)*r;z=v+Math.sin(t)*r;
       if(livre(x,z)&&livre(x,z-3.5)&&livre(x,z+2))break;
     }
     assentar(i,x,z);
   }
   function assentar(i,x,entrada){
     const z=entrada-3.5,y=nivel(x,z);
     erguer(i,x,y,z);obst.push({x,z,w:2.8,d:1.36});
     pontos.push({x,z:entrada,nome:locais[i]})
   }
   function erguer(i,x,y,z){
     const caixa=(c,u,h,v,w,a,p,g=0)=>bloco(c,x+u,y+h,z+v,w,a,p,0,0,g);
     const torre=(c,u,h,v,r,l)=>poste(c,x+u,y+h,z+v,r,l);
     const esfera=(c,u,h,v,w,a,p)=>fixo('bola',c,x+u,y+h,z+v,w,a,p);
     const cor=/forte|agua|neve|branca/.test(estilo)?0xddecfc:estilo==='tumulo'?0x50495f:estilo==='deserto'?areia:estilo==='doce'?0xf485aa:0xd57744;
     caixa(0x5c5053,0,.06,0,5.8,1.04,2.9);
     for(const k of [-1,1]){
       torre(madeira,k*2,1.18,1,.15,2.1);esfera(ouro,k*2,2.4,1,.23,.35,.23)
     }
     const id=Portos[ref].id;
     if(i===0&&id==='foosha'){
       for(let j=0;j<7;j++)torre(j%2?0xe7cb9d:0xf1ddb4,0,.9+j,0,2-j*.126,1.02);
       fixo('pico',0xb14232,x,y+8.15,z,1.81,2.2,1.81);
       for(let j=0;j<4;j++){
          const a=j*Math.PI/2+.46,dx=Math.sin(a),dy=Math.cos(a);
          caixa(madeira,dx*2,6+dy*2,1.95,.17,4.2,.23,-a);
          caixa(0xffeac1,dx*2.8,6+dy*2.8,1.8,.91,2.5,.13,-a)
       }
       esfera(ouro,0,6,2.2,.46,.46,.32)
     }else if(i===0&&id==='little-garden'){
       for(let j=0;j<5;j++){
          const x=(j-2)*1.1,h=1.46+(j%2)*.74;
          esfera(0x6c5441,x,h,-.1,.76,h,.81);
          esfera(verde,x,2*h-.07,-.06,.82,.24,.87)
       }
       for(const k of [-1,1]){
          esfera(0x31252c,k*1.24,.64,1.02,.37,.06,.48);
          for(let j=-1;j<=1;j++)esfera(0x31252c,k*1.24+j*.29,.64,1.5-.14*Math.abs(j),.137,.063,.22)
       }
     }else if(i===0&&id==='alabasta'){
       esfera(0x1acbc9,0,.61,.01,2.84,.28,1.42);
       for(const k of [-1,1]){
          const a=k*2.21;
          torre(madeira,a,2.85,0,.24,5.51);
          for(let j=0;j<7;j++)fixo('bola',verde,x+a+Math.sin(j)*.69,y+5.36,z+Math.cos(j)*.72,.52,.4,1.6,.27,j)
       }
     }else if(i===1&&/agua|barco|canal/.test(estilo)){
       for(let j=0;j<8;j++)caixa(madeira,0,.74,j*.32-1.16,5.8,.35,.29);
       torre(0x38506d,-1.83,4,0,.38,7.32);
       caixa(0x38506d,0,7.35,0,5.8,.52,.66);
       caixa(ouro,-.3,6.01,0,4,.28,.31,.79);
       torre(0x352b2e,2.14,5,0,.06,4.6);
       for(let j=0;j<3;j++)caixa(j%2?0x864a31:0xcd8a42,2.14,1.39+j*.53,0,1.37,.52,1.33);
       caixa(0x2b5964,-1.8,4.1,0,1.76,1.86,1.84);
       caixa(0xadf4fa,-1.8,4.42,.96,1.29,.84,.12)
     }else if(i===1&&/forte|arena|vila|mansao/.test(estilo)){
       for(let j=0;j<4;j++)caixa(pedra,0,.67+j*.23,.02,5.2-j*.47,.26,2.5-.35*j);
       for(const k of [-1,1]){
          torre(madeira,k*1.88,3.25,0,.18,5.42);
          caixa(k<0?0x91374a:0x195974,k*1.88,4.43,.2,1.12,2.68,.12);
          caixa(ouro,k*1.88,4.37,.29,.52,.52,.1,.785)
       }
       caixa(madeira,0,5.69,0,4.89,.34,.45);
       torre(ouro,0,4.97,0,.66,.88);torre(ouro,0,4.53,0,.81,.22);esfera(pedra,0,4.32,0,.21,.21,.21)
     }else if(i===2&&/ossos|moinho|neve|deserto|cacto|tumulo/.test(estilo)){
       for(const k of [-1,1])for(let j=0;j<3;j++){
          const cor=estilo==='neve'?0x9bbdde:estilo==='deserto'?0xc18c56:0x635669;
          fixo('rocha',cor,x+k*(2-j*.47),y+1.3+j*1.37,z,1.68,2.18,1.65,.2,j,k*.2);
          fixo('pico',estilo==='ossos'?0xff8f38:0x46b9bb,x+k*(2+.48*j),y+1.21,z+1.47,.34,2.3-.34*j,.26,0,0,-k*.23*j)
       }
       fixo('rocha',pedra,x,y+5.24,z,2.81,1.57,1.83)
     }else if(/arvore|baleia|mangue|pomar|cacto|coral/.test(estilo)){
       const alto=estilo==='pomar'?4:estilo==='cacto'?6:10;
       torre(madeira,0,alto*.5,0,.94,alto);
       for(let j=0;j<8;j++){
         const a=j*Math.PI/4,dx=Math.sin(a),dz=Math.cos(a),h=alto+j%3;
         esfera(estilo==='coral'?0xfc776e:estilo==='mangue'?0x419881:verde,dx*2,h,dz*2,estilo==='cacto'?1.1:2.7,estilo==='cacto'?3.3:2,2.45);
         if(estilo==='pomar')esfera(0xff912b,dx*2.5,h-1.76,dz*2.5,.48,.5,.48);
         if(estilo==='mangue')esfera(0x7bf8ed,dx*2.6,3+j*.61,dz*2,.37,.37,.37)
       }
       if(estilo==='baleia'&&i===2){
         esfera(verde,0,14,0,8,4,3.5);
         for(const k of [-1,1])fixo('bola',verde,x+8,y+15+k*1.7,z,3,1.7,2,0,0,k*.56);
         esfera(0x17233a,-4,14,3,.54,.54,.54);
       }
     }else if(/ossos|tumulo/.test(estilo)){
       esfera(areia,0,3,0,2.9,2.76,1.6);
       for(const k of [-1,1]){
         esfera(0x403848,k*1.1,3.4,1.24,.68,.76,.27);
         fixo('pico',areia,x+k*2,y+5,z,.62,3,.62,0,0,-k*.46);
         for(let j=0;j<3;j++)caixa(areia,k*(.28+.61*j),1.35,1.29,.49,1,.46)
       }
     }else if(/fabrica|dual|balao/.test(estilo)){
       for(let j=-1;j<=1;j++){
         const h=5+(j?0:3);
         torre(0x526983,j*1.6,h/2,0,.72,h);
         for(let a=0;a<4;a++)torre(estilo==='dual'&&!i?0xff682a:0x33e7f1,j*1.6,h-1-a*.72,0,.78,.3);
         if(estilo==='balao')esfera(j?0xffb652:mar,j*2,h+2,0,1.8,2.4,1.8);
       }
     }else if(/canal|farol|moinho/.test(estilo)){
       for(let j=0;j<7;j++)torre(j%2?0xc34430:0xffe4bc,0,.58+j*1.25,0,2.1-j*.17,1.26);
       torre(ouro,0,9,0,1.1,1.28);fixo('pico',0x354961,x,y+10.34,z,1.62,1.7,1.62);
       if(estilo==='canal')for(const k of [-1,1])caixa(mar,k*3,4,-.7,1.26,11,1.2,k*.39)
     }else if(/barco|agua/.test(estilo)){
       caixa(madeira,0,1,0,5.8,1.8,2.6);torre(madeira,0,4,0,.16,8);
       for(let j=0;j<9;j++)caixa(j%2?0xffebbd:mar,0,3.2+j*.45,.4+Math.sin(j*.38)*.65,5-j*.21,.5,.18)
     }else{
       for(const k of [-1,1]){
         torre(cor,k*2,2.88,0,.71,5.6);
         torre(ouro,k*2,5.6,0,.82,.44);
         if(estilo==='forte'||estilo==='neve')fixo('pico',0x324c73,x+k*2,y+7,z,1.17,2.64,1.17);
         if(estilo==='doce'||estilo==='nuvem')esfera(0xfff0ea,k*2,6,0,1.2,1.4,1.2)
       }
       caixa(cor,0,4.69,0,4.2,1.14,1.46);
       if(estilo==='arena')for(let j=0;j<5;j++)torre(areia,Math.cos(j*.78)*3,2,-Math.sin(j*.78),.54,4);
       if(estilo==='pagode'||estilo==='mansao')for(let j=0;j<3;j++)fixo('piramide',0x2b4755,x,y+6+j*1.36,z,5-j,2.54,5-j,0,.785);
     }
     if(i===2){
       caixa(0x271c31,0,1.83,1.39,2.42,3.27,.36);
       for(const k of [-1,1])caixa(ouro,k*1.23,1.83,1.62,.16,3.35,.25);
       caixa(ouro,0,3.5,1.61,2.64,.16,.24)
     }
   }
   return pontos
 }
 // Posições repetíveis em cada porto. A faixa de passeio inteira precisa estar
 // livre para os maiores corpos e ficar fora das portas e pontos de coleta.
 function moradores(id,portas,marcos,livre,ocupado){
   const {campo,raca,oficios}=cotidiano(id),lista=[];
   const base=portas.slice(0,4).concat([{x:36,z:22},{x:46,z:22}],marcos);
   const convites=[
     [0,oficios[0],'rota0','Leve alguns mantimentos para a primeira trilha.'],
     [1,oficios[1],'rota1','O segundo marco rende pistas para a expedição.'],
     [4,oficios[2],'rota2','Para abrir a câmara, visite os três marcos.'],
     [2,'Mensageiro','correio','Ivo precisa de ajuda com as entregas no cais.'],
     [3,'Aprendiz','forja','Leve minério à oficina para fundir lingotes.'],
     [5,'Marisqueira','pesca','No fim do cais há um ponto de pesca.'],
     [6,'Cartógrafa','rota1','Já registrou este marco? Posso apontar o próximo.'],
     [7,'Batedor','rota2','A última descoberta dá acesso à câmara.'],
     [8,'Socorrista','medica','Procure a Mina se estiver ferido.']
   ];
   for(const [i,[ancora,oficio,destino,dica]] of convites.entries()){
     if(campo&&i>2)break;
     const a=base[ancora],lado=i%2?-1:1;
     for(let j=0;j<110;j++){
       const ang=j?j*2.4:.72*lado,raio=3.14+.042*j;
       const x=a.x+raio*Math.sin(ang),z=a.z+raio*Math.cos(ang),dx=lado*.82,dz=.47;
       if(![-1,0,1].every(k=>livre(x+k*dx,z+k*dz,.75)&&!ocupado(x+k*dx,z+k*dz)))continue;
       if(lista.some(v=>Math.hypot(v.x-x,v.z-z)<3.55))continue;
       lista.push({x,z,dx,dz,i,raca:raca(i),oficio,dica,destino});break
     }
   }
   return lista
 }

 return {ler,construir,cotidiano,moradores}
})();
