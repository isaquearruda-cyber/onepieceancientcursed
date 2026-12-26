(()=>{
 const $=id=>document.getElementById(id),B=Bordo,E=Era.escapar;
 const extra=new URLSearchParams(location.search).get('extra');
 const segredo=[...(B.estado().ilhas||[]),...(B.estado().atol?[{nome:'Atol de Vidro',id:0,descricao:'Os recifes refletem a luz de um farol submerso.'}]:[])].find(i=>String(i.id)===extra);
 const ref=segredo?'extra-'+segredo.id:Era.diario().ultima||'east-foosha';
 const ilha=segredo?{...segredo,ordem:1,mar:'Ilha descoberta',tipo:'Expedição especial'}:Portos[ref]||Portos['east-foosha'];
 const selva=ref==='paraiso-little-garden',zou=ref==='novo-zou';
 const lugares=segredo?['Cova de cristal','Palmeiral','Farol','Recife']:selva?['Cratera do vulcão','Mata dos brontossauros','Desfiladeiro','Campo dos gigantes']:zou?['Raízes da Baleia','Floresta da Baleia','Perna de Zunesha','Mokomo']:['Caverna','Floresta','Prisão','Fortaleza'];
 const enigmas=[['Tenho dentes, mas não mordo. Abro o caminho do prisioneiro.','chave'],['Aponto o norte sem ter olhos.','bússola'],['Cresço quando o céu escurece e ilumino o mar.','lua']];
 const frutas=Poderes.dados.map(o=>o.nome);
 const rivais=['tritao','wotan','sereiano','rei'],titulos=['Homem-peixe','Wotan','Sereiano','Rei dos Mares'];
 const msg=t=>{$('recado').textContent=t;clearTimeout(msg.t);msg.t=setTimeout(()=>$('recado').textContent='',3800)};
 const btn=(k,t)=>`<button data-op="${k}">${t}</button>`,batalha=(i,t)=>`<a href="batalha.html?origem=cidade&chefe=${rivais[i]}&rank=${i===3?'A':'C'}">${t} ›</a>`;
 const norm=s=>s.trim().normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
 const chave=(tipo)=>ref+'-'+tipo;
 let local=Number(new URLSearchParams(location.search).get('local')||0);
 if(!Number.isInteger(local)||!lugares[local])local=0;
 $('terra').textContent=ilha.nome;$('bioma').textContent=ilha.mar+' · '+ilha.tipo;
 const posto=['Recruta','Sargento','Tenente','Capitão','Comodoro','Vice-almirante','Almirante'];
 function desenhar(){
   const s=B.estado(),pontos=s.vitorias+Math.floor((s.passos||0)/3)-(s.gastos||0),preso=s.prisao>Date.now();
   const cod=chave(local),foi=s.dominadas.includes(cod);
   const cenas=selva?['Uma erupção expôs veios de ferro.','Uma manada atravessa a trilha.','Pegadas enormes convergem na garganta.','As armas dos gigantes fizeram o chão tremer.']:zou?['Uma inscrição brilha entre as raízes.','Um mink aponta o caminho por entre as folhas.','O passo do elefante sacode a corda.','Os guardiões abrem os portões do ducado.']:['Veios de minério brilham atrás da cascata.','Uma trilha desaparece entre as árvores.','Uma chave balança perto da cela.','A bandeira de um invasor surge nas ameias.'];
   const invasao=(Era.ciclo()+ilha.ordem)%4===local;
   const enigma=s.mapa!==undefined?enigmas[s.mapa]:null;
   $('trilha').dataset.local=local;
   $('trilha').innerHTML=`<div class="paisagem"><small>${foi?'Local investigado':'Área inexplorada'}</small><h2>${lugares[local]}</h2><p>${E(segredo?.descricao||cenas[local])}</p></div>
    <div><nav>${lugares.map((l,i)=>btn('ir'+i,l)).join('')}</nav>
    ${preso?'<p>Você foi capturado por um chefe. A cela abre em '+Math.ceil((s.prisao-Date.now())/1000)+' s. Escolha a fechadura correta.</p>'+[1,2,3].map(i=>btn('fuga'+i,'Chave '+i)).join(''):
    `<p>HP ${B.vital().hp}/${B.vital().max} · ${s.dominadas.length} locais explorados</p>${btn('buscar',foi?'Procurar vestígios':'Investigar · +1 lingote')}${batalha(invasao?1:local,(invasao?'Invasão · ':'Caçar · ')+titulos[invasao?1:local])}
    ${local===1?`<a href="batalha.html?chefe=${selva?'dinossauro':'tigre'}&origem=cidade&rank=B">Enfrentar ${selva?'o tirano da cratera':'o tigre de presas douradas'} ›</a>`:''}
    ${local===0&&foi?'<a href="batalha.html?chefe=guardiao&origem=cidade&rank=A">Descer às ruínas · Guardião de ametista ›</a>':''}
    ${s.achado?btn('pegar' ,'✦ Recolher fruta · '+E(s.achado)):''}
    ${enigma?`<p>Mapa do tesouro · ${enigma[0]}</p><input id="palpite" placeholder="Resposta">${btn('resolver','Decifrar')}`:''}
    ${s.secreta?btn("secreta","Explorar o Atol de Vidro"):''}`}</div>`;
   const quadro=zou?0:selva?1:ref.startsWith('red-')?2:ref.startsWith('calm-')?3:null;
   if(quadro!==null)document.querySelector('.paisagem').dataset.terra=quadro;
   $('person').innerHTML=`<small>Seu aventureiro</small><div class="linha-mar">${B.avatar()}<div><h2>${E(Era.nome)}</h2><p>${E(Era.p.raca||Era.p.raça||'Humano')} · Evolução ${s.raca||0}/5</p>${btn('raca','Evoluir · +15 HP')}</div></div>
   <label>Cabelo <input type="color" id="cabelo" value="${E(s.cabelo||'#4e2926')}"></label><label>Casaco <input type="color" id="roupa" value="${E(s.roupa||'#1d93a7')}"></label>${btn("adereco","Acessório ↻")}
   <h3>${s.vitorias} vitórias · ${Era.recompensa().toLocaleString('pt-BR')} B</h3>
   <p>${(/marinha/i.test(Era.org)?'Marinha · '+posto[Math.min(6,Math.floor(s.vitorias/3))]:'Caçador · '+(s.procurados||[]).length+' alvos vencidos')}</p><a href="batalha.html?chefe=${rivais[Era.ciclo()%4]}&rank=B&contrato=${Era.ciclo()}">Procurado · ${titulos[Era.ciclo()%4]} · ${s.contrato===Era.ciclo()?'Recebido':'2.000 B'}</a>`;
   $('talentos').innerHTML=`<small>${pontos} pontos livres</small><h2>Disciplina e Haki</h2><p>Ganhe 1 ponto por vitória ou por três descobertas. Cada evolução custa 1 ponto.</p>
   ${['Equilíbrio','Lâmina · +14% ataque','Muralha · −14% dano'].map((t,i)=>btn('estilo'+i,(s.estilo===i?'✓ ':'')+t)).join('')}
   <p>Combine dois ataques e uma habilidade para liberar seu golpe supremo.</p>
   ${['Armamento · ataque','Observação · defesa','Rei · supremo'].map((t,i)=>btn('haki'+i,t+' '+s.haki[i]+'/5')).join('')}`;
   $('biblioteca').innerHTML=`<small>Enciclopédia · Akuma no Mi</small><h2>${E(s.fruta||'Sem poder')}</h2>${Poderes.catalogo(s)}
   ${s.fruta&&s.maestria>=1?['Impacto · +20%','Cura · +30 HP','Escudo · defesa'].map((t,i)=>btn('poder'+i,(i===s.ramo?'✓ ':'')+t)).join(''):s.fruta?'Vença com uma fruta para escolher um ramo.':''}
   ${s.fruta?btn('despertar',s.desperta?'Poder desperto':'Despertar com 10 vitórias'):'<p>Investigue a ilha e coma uma fruta no inventário.</p>'}
   <a href="inventario.html">Inventário ›</a>
   <h3>Forja · ${s.materia} lingotes</h3><p>Encante um item equipado com 2 lingotes.</p>
   ${Era.inventario().filter(i=>i.equipado).map(i=>btn('forjar'+E(i.id),E(i.nome)+' +'+(i.encanto||0))).join('')}`;
   if(Linhagens.atual().id==='lunar'){$('cabelo').value='#f4e9d0';$('cabelo').disabled=true}
   ['cabelo','roupa'].forEach(x=>$(x).onchange=e=>{B.mudar({[x]:e.target.value});desenhar()});
 }
 $('aventuras').onclick=e=>{
    const op=e.target.closest('[data-op]')?.dataset.op;if(!op)return;
    const s=B.estado(),n=Number(op.slice(-1)),cod=chave(local),pontos=s.vitorias+Math.floor((s.passos||0)/3)-(s.gastos||0);
    if(op.startsWith('ir'))local=n;
    else if(op.startsWith('fuga')){
       if(n!==s.prisao%3+1)return msg('A chave quebrou. Tente outra.');
       B.mudar({prisao:0});msg("Você escapou!");
    }else if(op==='buscar'){
       const novo=!s.dominadas.includes(cod);
       if(s.busca>Date.now())return msg("Aguarde alguns segundos para investigar de novo.");
       const raro=Math.random()<.015;
       const sorte=Math.random();
       B.mudar({busca:Date.now()+5000,materia:s.materia+Number(novo)+(raro?4:0),passos:(s.passos||0)+Number(novo),
         dominadas:[...new Set([...s.dominadas,cod])],mapa:s.mapa??Math.floor(Math.random()*3),
         achado:s.achado||(!s.passos||sorte<.14?frutas[Math.floor(Math.random()*frutas.length)]:null)});
       Contratos.registrar("buscar");if(raro)B.cena('Fenômeno raro','Chuva de estrelas','Quatro lingotes caíram na costa.');
       else msg(novo?'Você encontrou um mapa e um lingote.':'Você vasculhou a região.');
    }else if(op==='pegar'){
       if(!s.achado||!B.ganhar({nome:'Fruta de '+s.achado,fruta:s.achado,raridade:'Lendário',tipo:'especiais'}))return msg('Verifique o espaço na mochila.');
       B.mudar({frutas:[...new Set([...s.frutas,s.achado])],achado:null});msg("Fruta guardada no inventário.");
    }else if(op==='resolver'){
       if(norm($('palpite').value)!==norm(enigmas[s.mapa][1]))return msg('A fechadura continua presa.');
       B.mudar({mapa:undefined,secreta:true,atol:true});Contratos.registrar('inscricao');msg("Uma ilha secreta surgiu no mapa.");
    }else if(op==='secreta'){
       if(!B.ganhar({nome:'Baú do Atol de Vidro',tipo:'tesouros',raridade:'Épico'}))return msg("Mochila cheia");
       B.mudar({secreta:false});location.href='aventuras.html?extra=0';return;
    }else if(op==='adereco')B.mudar({adereco:((s.adereco||0)+1)%3});
    else if(op.startsWith('poder')&&s.maestria>=1)B.mudar({ramo:n});
    else if(op.startsWith('estilo'))B.mudar({estilo:n});
    else if(op.startsWith('haki')||op==='raca'){
       if(pontos<1)return msg("Conquiste mais um ponto.");
       if((op==='raca'?s.raca:s.haki[n])>=5)return msg("Nível máximo.");
       if(op==='raca')s.raca=(s.raca||0)+1;else s.haki[n]++;
       B.mudar({haki:s.haki,raca:s.raca,gastos:(s.gastos||0)+1});
    }else if(op==='despertar'){
       if(!s.desperta&&s.prova!==s.fruta)return msg('Conclua a prova do seu poder.');
       if(!(s.maestria>=10)||s.desperta)return msg("Conquiste 10 vitórias com seu poder.");
       B.mudar({desperta:true});B.cena("Despertar",s.fruta,"Sua técnica ganhou um novo poder.");
    }else if(op.startsWith('forjar')){
       const inv=Era.inventario(),item=inv.find(i=>String(i.id)===op.slice(6)&&i.equipado);
       if(!item||s.materia<2||item.encanto>=5)return msg('Confira os lingotes e o limite de 5 encantamentos.');
       item.encanto=(item.encanto||0)+1;B.guardar(inv);B.mudar({materia:s.materia-2});msg("Encantamento aplicado · +3");
    }
    Era.som('equipar');desenhar();
 };
 desenhar();
 if(segredo)B.cena("Ilha secreta",ilha.nome,ilha.descricao);
 const ate=B.estado().prisao;
 if(ate>Date.now())setTimeout(desenhar,ate-Date.now()+50);
})();
