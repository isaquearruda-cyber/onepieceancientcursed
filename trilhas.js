// Caderno de campo. O progresso é persistido com os demais dados da campanha do capitão.
window.Trilhas=(()=>{
 const B=Bordo,E=Era.escapar;
 const capitulos=[
 ['O sino sem badalo','guia','Nara encontra uma chave no sino do porto. A marca na ponta pertence à oficina.'],
 ['Ferro vindo do fundo','forja','Um ferreiro reconhece a liga. A chave abre um cofre levado pela maré.'],
 ['O peixe mensageiro','pesca','Uma linha fina presa na chave leva a um frasco. Dentro, alguém pede socorro.'],
 ['Dois pedidos','correio','O mensageiro traz duas cartas. A tempestade só permite levar uma delas.','Salvar as famílias','Avisar a guarda'],
 ['A mesa vazia','taverna','Uma viajante espera há três dias com duas canecas de chá. O irmão foi seguir a corrente.'],
 ['Luzes na mata','trilha0','A viajante reconhece o lenço do irmão em uma árvore. Há sinais de luta entre os galhos.'],
 ['Uma trilha de sangue','fera','As pegadas levam a uma matilha. Vença uma fera para abrir passagem.'],
 ['A agulha de Mina','medica','O sobrevivente acorda segurando uma bússola quebrada. Mina encontra uma mensagem dentro da agulha.'],
 ['Mercadores da chuva','loja','O símbolo da bússola aparece em uma caixa de pólvora. A mercadora implora por silêncio.','Esconder o carregamento','Denunciar o contrabando'],
 ['A embarcação vazia','porto','Um navio sem tripulantes atraca sozinho. O livro de bordo contém coordenadas em tinta invisível.'],
 ['O calor revela','forja','Uma folha perto da fornalha revela a primeira parte de um mapa.'],
 ['Fora da carta','trilha1','Você encontra um marco de navegação apagado das cartas oficiais. Uma vigia observa a trilha.'],
 ['A vigia','torre','A vigia mostra as luzes de um farol distante. Elas piscam em código.'],
 ['O cofre de sal','ruina','Um contrabandista oferece a última chave em troca da liberdade.','Poupar o prisioneiro','Prendê-lo no porto'],
 ['Entre os dentes','chefe','A sentinela antiga acorda. Derrube o guardião da ilha para recuperar a lente do farol.'],
 ['A cor da noite','lar','Na parede do alojamento, a lente projeta os nomes de quem apagou os faróis.'],
 ['O juramento','guia','Nara reconhece na lista o mestre que lhe ensinou a navegar.'],
 ['O depósito','trilha2','Para entrar sem chamar atenção, aproxime-se do cristal sem correr.','Queimar os livros de dívidas','Guardar os livros como prova'],
 ['Passos atrás de nós','fera','Alguém soltou as feras no caminho de volta. Proteja a testemunha.'],
 ['Caminho de volta','correio','Ivo confirma a autenticidade dos documentos. A vila está dividida.'],
 ['A última travessia','porto','Embaixo do cais repousa uma caixa que só pode ser aberta ao amanhecer de uma nova era.'],
 ['Um nome na pedra','ruina','As três peças do mapa revelam o último esconderijo.','Partilhar as coordenadas','Entregar a carta à guarda'],
 ['O último vigia','chefe','O guardião voltou para proteger a carta original. Vença-o uma última vez.'],
 ['O pacto da aurora','guia','A cartógrafa pousa as duas mãos sobre o mapa. Quem vai decidir o futuro das rotas?']
 ];
 const estado=()=>({etapa:0,amigos:0,ordem:0,marcas:[],pistas:[],...B.estado().trilhas});
 const salvar=campos=>B.mudar({trilhas:{...estado(),...campos}});
 function iniciar({abrir,acao,fechar,link,dizer,marcar,sitio,ref,local,efeito,perto}){
    const f=k=>acao('trilha/'+k[0],k[1],k[2]);
    function diario(){
       const s=estado(),c=capitulos[s.etapa];
       const alvo=c?.[1],dest=alvo==='fera'?'chefe':alvo;
       const titulo=c?c[0]:s.amigos>s.ordem?'Aliança das vilas':'Guardiões do estreito';
       const tarefa=alvo==='chefe'?'Derrote o guardião da ilha.':alvo==='fera'?'Vença uma fera.':sitio(dest)?.nome;
       abrir('Crônica · '+Math.min(s.etapa+1,24)+'/24',titulo,
          '<p>'+E(c?.[2]||(s.amigos>s.ordem?'As vilas erguem faróis livres. A coletividade entrega a você o estandarte das marés.':'A guarda abriu a rota aos comboios e lhe entregou o comando do farol.'))+'</p>'+
          (c?'<p>Objetivo · '+E(tarefa||'Investigue a ilha')+'</p>'+(!s.ativa?f(['iniciar','Começar a crônica','destaque']):s.pronto?f(['p0',c[3]||'Recolher recompensa','destaque'])+(c[4]?f(['p1',c[4]]):''):f(['seguir','Mostrar caminho','destaque'])):'')+
          '<p>Vilas '+s.amigos+' · Guarda '+s.ordem+' · Fragmentos '+s.pistas.length+'/3 · '+s.marcas.length+' descobertas</p>'+
          f(['grupo','Companheiros'])+f(['talentos','Poderes e Haki'])+f(['mapa','Tesouro secreto'])+link('governo.html','Política mundial'))
    }
    function avancar(alvo,correndo=false){
       const s=estado(),c=capitulos[s.etapa];if(!c||!s.ativa||s.pronto||c[1]!==alvo)return;
       if(s.etapa===17&&correndo){dizer('Aproxime-se sem correr.');return}
       salvar({pronto:true});
       if(alvo==='chefe'||alvo==='fera'){efeito();dizer('Crônica concluída · Abra o diário',4000)}
       else{diario();return true}
    }
    function grupo(){
       const s=estado();
       abrir('Tripulação · '+local.nome,'Companheiros',
         '<p>Escolha um aliado para seguir você em terra. Recrute Nara no capítulo 2, Ivo no 5 e Mina no 9.</p>'+
         ['Gaivota','Nara','Ivo','Mina'].map((n,i)=>s.etapa>=[0,1,4,8][i]?f(['aliado'+i,n+(s.aliado===i?' ✓':'')]):'').join('')+
         '<p>Nara destaca recursos no minimapa, Ivo dá fôlego e Mina trata ferimentos fora de combate.</p>'+
         f(['sem','Dispensar'])+(s.marcas.length>=2?f(['montar',s.montado?'Desmontar':'Montar no javali','destaque']):'<p>Investigue dois marcos da região para domar um javali.</p>')+f(['diario','Voltar']))
    }
    function arvore(){
       const s=B.estado(),t=estado(),fruta=Poderes.ler(s.fruta);
       abrir('Treino · '+(s.maestria||0)+' de maestria',fruta?.nome||'Disciplina de Haki',
         '<p>'+E(fruta?.descricao||'Procure a fruta luminosa no limite do bosque ou treine nas batalhas.')+'</p><p>Haki de observação, armamento e do rei. Use H para ativar. Cada especialização custa três vitórias com fruta. Limite de três níveis por ramo.</p>'+
         [['forca','Potência · +4 de dano'],['controle','Domínio · +1 m de alcance'],['cura','Vigor · +15 HP ao liberar']].map(([k,n])=>f([k,n+' · '+(t[k]||0)+'/3'])).join('')+link('aventuras.html#biblioteca','Biblioteca e despertar')+f(['diario','Voltar']))
    }
    function tesouro(){
       const s=estado();
       abrir('Arqueologia · '+s.pistas.length+'/3','A ilha do espelho',
         '<p>Junte as três gravações escondidas nos marcos desta costa. A última indica um tesouro na colina atrás da vila.</p>'+
         [0,1,2].map(i=>acao('marcar/trilha'+i,sitio('trilha'+i).nome+(s.pistas.includes(i)?' ✓':''))).join('')+
         (s.pistas.length>=3?acao('marcar/cofre','Marcar tesouro','destaque'):'')+(s.tesouro?link('aventuras.html?extra=0','Partir para o Atol de Vidro'):'')+f(['diario','Voltar']))
    }
    function visitar(i){
       const s=estado(),id=ref+'-'+i;
       if(!s.marcas.includes(id)){
          salvar({marcas:[...s.marcas,id],pistas:[...new Set([...s.pistas,i])]});
          efeito();
       }
       const confidencia=(Linhagens.atual().escala>1.4?'Do alto, você enxerga pegadas entre as pedras.':Era.p.profissao==='Arqueologo'?'Um trecho em dialeto antigo revela a posição do próximo marco.':'Um desenho na pedra indica o caminho entre duas enseadas.');
       abrir(local.nome,sitio('trilha'+i).nome,'<p>'+E([confidencia,'Alguém gravou na madeira uma carta da região de '+local.mar+'.','O símbolo de um farol partido confirma a última coordenada.'][i])+'</p>'+(i===2&&Expedicao.registro(ref).visitados.length===3?acao('camara','Entrar na câmara','destaque'):acao('rumo','Seguir trilha','destaque'))+(i===2&&Frota.inscrito()?acao('frotaBusca','Rastrear fruta online'):'')+f(['mapa','Abrir fragmentos'])+f(['grupo','Companheiros'])+f(['diario','Crônica']))
    }
    function agir(k){
       const s=estado(),b=B.estado(),c=capitulos[s.etapa];
       const msg=t=>{fechar();dizer(t);Era.som('premio')};
       if(k==='diario')return diario();
       if(k==='grupo')return grupo();
       if(k==='mapa')return tesouro();
       if(k==='iniciar'&&c){salvar({ativa:true});k='seguir'}
       if(k==='seguir'&&c){marcar(c[1]==='fera'?'chefe':c[1]);return msg('Crônica · '+c[0])}
       if((k==='p0'||k==='p1')&&s.pronto&&c){
          const qual=k==='p0';
          if(!qual&&!c[4])return;
          const proxima=s.etapa+1,campos={etapa:proxima,pronto:false};
          if(c[4])campos[qual?'amigos':'ordem']=1+(qual?s.amigos:s.ordem);
          if(proxima===24&&!B.ganhar({nome:s.amigos>s.ordem?'Manto das marés livres':'Sabre da guarda da aurora',raridade:'Lendário',tipo:s.amigos>s.ordem?'vestimentas':'armamentos',conjunto:'Aurora',descricao:'Estandarte de quem reacendeu o farol.'}))return msg('Libere espaço na mochila.');
          salvar(campos);B.mudar({materia:b.materia+1,guiaIlha:null});
          const proximo=capitulos[proxima]?.[1];
          marcar(proximo==='fera'?'chefe':proximo||'');Era.noticia('Crônica · '+c[0]+(c[4]?' · '+c[qual?3:4]:''),500);
          efeito();Era.som('premio');return diario()
       }
       if(k==='cofre'&&!s.tesouro&&s.pistas.length===3&&perto('cofre')){
           if(!B.ganhar({nome:'Sabre do espelho',raridade:'Lendário',tipo:'armamentos',conjunto:'Aurora',descricao:'Forjado na ilha que aparece no reflexo do mar.'}))return msg('Mochila cheia.');
           salvar({tesouro:true});B.mudar({atol:true});efeito();return msg('Sabre do espelho · Atol de Vidro revelado')
       }
       if(k==='fruta'&&!b.fruta&&!s.fruta&&perto('fruto')){
           const nome=Poderes.dados[(local.ordem+ref.length)%Poderes.dados.length].nome;
           if(!B.ganhar({nome:'Fruta de '+nome,raridade:'Lendário',tipo:'especiais',fruta:nome}))return msg('Mochila cheia.');
           salvar({fruta:true});efeito();return msg('Fruta de '+nome+' · confira o inventário')
       }
       if(k==='talentos')return arvore();
       if(['forca','controle','cura'].includes(k)){
          if(!b.fruta||!(b.maestria>=3)||(s[k]||0)>=3)return msg('Confira a fruta, o limite e a maestria.');
          B.mudar({maestria:b.maestria-3});salvar({[k]:(s[k]||0)+1});return arvore()
       }
       if(k==='sem'){salvar({aliado:null});return msg('Companheiro dispensado')}
       if(k==='montar'&&s.marcas.length>=2){salvar({montado:!s.montado});return msg(s.montado?'A pé':'Javali das colinas · corrida acelerada')}
       if(k.startsWith('aliado')){
          const i=+k.at(-1);
          if(s.etapa>=[0,1,4,8][i]){salvar({aliado:i});return msg('Companheiro recrutado.')}
       }
       return msg('Ação indisponível aqui.')
    }
    return {agir,avancar,visitar,estado}
 }
 return {iniciar,capitulos}
})();
