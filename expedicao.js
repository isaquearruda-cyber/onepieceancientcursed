// Regras comuns do percurso em terra e dos trabalhos de bordo.
window.Expedicao=(()=>{
 const B=Bordo;
 const dia=()=>Math.floor((Date.now()-10800000)/86400000);
 const registro=ref=>B.estado().percursos?.[ref]||{visitados:[]};
 function salvar(ref,campos){
   const atual=B.estado().percursos||{};
   B.mudar({percursos:{...atual,[ref]:{...registro(ref),...campos}}})
 }
 // A fama do mapa marítimo é reconciliada com a caminhada ao voltar ao mar.
 // As chaves antigas são preservadas para que a atualização não duplique prêmios.
 function reconhecer(mundo){
   const locais=new Set(mundo.locais||[]),antes=locais.size;
   for(const [ref,r] of Object.entries(B.estado().percursos||{})){
     if(!Object.hasOwn(Portos,ref))continue;
     for(const i of r.visitados||[])if([0,1,2].includes(i))locais.add(ref+'-local-'+i)
   }
   mundo.locais=[...locais];mundo.fame=(mundo.fame||0)+2*(locais.size-antes);
   return locais.size-antes
 }
 function rota(ref,i){
   if(!Object.hasOwn(Portos,ref))return 'aventura.html';
   const marco=[0,1,2].includes(i)?'marco='+i:'';
   return ref===Rumos.atual()?'ilha.html?'+(marco||'explorar'):'navio.html?para='+encodeURIComponent(ref)+(marco?'&'+marco:'')
 }
 function descobrir(ref,i){
   const r=registro(ref);
   const novo=!r.visitados.includes(i);
   if(novo){
     salvar(ref,{visitados:[...r.visitados,i]});
     const s=B.estado(),id=ref+'-'+i;
     if(!s.dominadas.includes(id)){
        const fruta=!s.achado&&(!s.passos||Math.random()<.14)?Poderes.dados[Math.floor(Math.random()*Poderes.dados.length)].nome:s.achado;
        B.mudar({materia:s.materia+1,passos:(s.passos||0)+1,dominadas:[...s.dominadas,id],mapa:s.mapa??Math.floor(Math.random()*3),achado:fruta})
     }
   }
   if(i===0&&ref==='paraiso-little-garden')Contratos.registrar('cauda');
   if(i===2&&ref==='novo-zou')Contratos.registrar('baleia');
   Contratos.registrar('buscar');return novo
 }
 function esconderijo(a){
   const s=B.estado(),id='extra-'+a.extra+'-'+a.setor;
   if(s.dominadas.includes(id)&&!(a.extra===0&&s.secreta))return 'Este setor já foi explorado.';
   const nome=a.extra===0?'Baú do Atol de Vidro':'Baú de '+a.nome;
   if(!B.ganhar({nome,origem:a.nome,raridade:'Épico',tipo:'tesouros'}))return 'Abra espaço na mochila.';
   const novo=Number(!s.dominadas.includes(id));
   B.mudar({dominadas:[...new Set([...s.dominadas,id])],materia:s.materia+novo,passos:(s.passos||0)+novo,
      ...(a.extra===0?{secreta:false}:{})});
   Contratos.registrar('buscar');Era.som('premio');
   return nome+(novo?' · +1 lingote':'')
 }
 function tesouro(ref){
   const r=registro(ref);
   if(r.visitados.length!==3)return 'Explore os três marcos.';
   if(r.dia===dia())return 'Este cofre já foi aberto hoje.';
   const descobertos=Object.values(B.estado().percursos||{}).filter(p=>p.dia!=null).length;
   const lendario=r.dia==null&&[4,14,29,51].includes(descobertos);
   const nome=lendario?['Sabre das Marés','Tridente de Âmbar','Machado da Tempestade','Rifle do Horizonte'][[4,14,29,51].indexOf(descobertos)]:'Relíquia de '+Portos[ref].nome;
   if(!B.ganhar({tipo:lendario?'armamentos':'tesouros',nome,origem:Portos[ref].nome,raridade:lendario?'Lendário':'Épico',
     descricao:'Recuperado na câmara de '+Regioes.ler(Portos[ref].id).locais[2]+'. O selo guarda a rota de quem veio antes.'}))return 'Abra espaço na mochila.';
   salvar(ref,{dia:dia()});Contratos.registrar('inscricao');
   Era.noticia('Desvendou a câmara de '+Portos[ref].nome,1500);Era.som('premio');
   return 'Você encontrou '+nome+'!'
 }
 // O jogador precisa acertar a faixa móvel. Uma falha não gasta componentes.
 let prova=null,ultimoPad=0;
 function controle(){
   const botoes=Array.from(navigator.getGamepads?.()||[]).find(Boolean)?.buttons;
   const atual=botoes?.[1]?.pressed?2:botoes?.[0]?.pressed?1:0;
   if(atual&&!ultimoPad)prova?.querySelectorAll('button')[atual-1]?.click();
   ultimoPad=atual
 }
 function habilidade(titulo,vezes,concluir){
   if(prova)return;
   const el=document.createElement('dialog');
   el.className='pericia';el.innerHTML='<small>Teste de precisão</small><h2></h2><p></p><div><i></i><b></b></div><button>Acertar · E</button> <button>Cancelar</button>';
   document.body.append(el);el.querySelector('h2').textContent=titulo;
   const [golpe,sair]=el.querySelectorAll('button'),info=el.querySelector('p'),faixa=el.querySelector('i'),pino=el.querySelector('b');
   let acertos=0,inicio=performance.now(),raf,x=0,alvo=60,ultimo=0,concluido=false;
   const largura=matchMedia('(prefers-reduced-motion: reduce)').matches?37:26;
   function mover(t){
     if(!el.open)return;
     x=50-48*Math.cos((t-inicio)*(.0027+.0003*acertos));pino.style.left=x+'%';
     raf=requestAnimationFrame(mover)
   }
   function proxima(){
     inicio=performance.now();x=2;alvo=29+Math.random()*43;
     faixa.style.left=(alvo-largura/2)+'%';faixa.style.width=largura+'%';
     info.textContent='Acerte dentro da faixa dourada · '+acertos+'/'+vezes
   }
   function bater(){
      if(performance.now()-ultimo<170||concluido||!el.open)return;
      ultimo=performance.now();
      if(Math.abs(x-alvo)>largura/2){info.textContent='Fora do tempo. Tente na volta · '+acertos+'/'+vezes;return}
      Era.som('defesa');
      if(++acertos===vezes){concluido=true;el.close();return}
      proxima()
   }
   function tecla(e){
     if(e.key.toLowerCase()==='e'||e.key===' '){e.preventDefault();if(!e.repeat)bater()}
     e.stopImmediatePropagation()
   }
   prova=el;ultimoPad=1;el.addEventListener('keydown',tecla);golpe.onclick=bater;sair.onclick=()=>el.close();
   el.onclose=()=>{
      cancelAnimationFrame(raf);el.remove();prova=null;
      if(concluido&&Era.ler('ultimoPersonagem',{}).nome===Era.nome)concluir()
   };
   el.showModal();proxima();raf=requestAnimationFrame(mover)
 }
 function especialidade(nome){
   if(window.Equipagem){
      const {longo,haste,pesado,classe}=Equipagem.perfil(nome?{nome}:null);
      return longo?['Pontaria',4,1.8]:haste?['Estocada',3,1.62]:pesado?['Demolição',2,1.52]:classe==='punho'?['Punhos',4,2.08]:['Esgrima',3,1.76]
   }
   if(/rifle|arco|pistola|canhão|besta|mosquete/i.test(nome))return ['Pontaria',4,1.8];
   if(/tridente|lança|arpão/i.test(nome))return ['Estocada',3,1.62];
   if(/martelo|machado|maça/i.test(nome))return ['Demolição',2,1.52];
   return nome?['Esgrima',3,1.76]:['Punhos',4,2.08]
 }
 function golpe(estilo,combo){
   const mapa=B.estado().estilos||{},xp=(mapa[estilo[0]]||0)+1;
   B.mudar({estilos:{...mapa,[estilo[0]]:xp}});
   return (combo===estilo[1]?estilo[2]:1)*(1+Math.min(5,Math.floor(xp/25))*.04)
 }
 function oficio(id){
   const s=B.estado(),r={...s.recursos},materia=s.materia||0;
   const [nome,insumos,descricao]=receitas[id];
   for(const [i,n] of Object.entries(insumos)){
     if((i==='Lingote'?materia:r[i]||0)<n)return 'Falta '+i+' ×'+n+'.';
     r[i]-=n
   }
   delete r.Lingote;
   const itens={
     caldo:['alimentacao',150],antidoto:['medicinais',240],ferro:['armamentos',0],mapa:['navegacao',0],
     casco:['equipamentos',0],lente:['acessorios',0],bala:['armamentos',0],musica:['equipamentos',0],
     comercio:['tesouros',0],caca:['armamentos',0]
   };
   if(!B.ganhar({nome,tipo:itens[id][0],cura:itens[id][1],descricao,raridade:'Raro',oficio:Era.p.profissao,origem:'Oficina do porto'}))return 'Mochila cheia.';
   B.mudar({materia:materia-(insumos.Lingote||0),recursos:r,oficio:(s.oficio||0)+3,
      ...(id==='musica'?{moral:Math.min(100,(s.moral??60)+15)}:{}),
      ...(id==='mapa'?{cartografia:true}:{})});
   Contratos.registrar('oficio');if(id==='caldo')Contratos.registrar('grelhar');
   return nome+' · +3 XP de ofício'
 }
 const receitas={
  caldo:['Caldo do navegador',{'Peixe-lanterna':1,Ervas:1},'Recupera 150 HP.'],
  antidoto:['Antídoto de raiz',{Ervas:3},'Recupera 240 HP.'],
  ferro:['Sabre do estaleiro',{Lingote:2},'Lâmina para sequências de esgrima.'],
  mapa:['Carta de coleta',{'Minério':1,Ervas:1},'Revela recursos no minimapa.'],
  casco:['Kit do carpinteiro',{Lingote:1},'Ferramenta de bordo.'],
  lente:['Lente de pesquisa',{'Minério':3},'Acessório de trabalho.'],
  bala:['Mosquete de latão',{Lingote:3},'Arma de longo alcance.'],
  musica:['Tambor de convés',{'Minério':1,Carne:1},'Aumenta o moral em 15.'],
  comercio:['Caixa de especiarias',{Trigo:1,Ervas:1},'Mercadoria do porto.'],
  caca:['Arpão de caça',{'Minério':3,Carne:1},'Arma de haste.']
 };
 return {reconhecer,rota,controle,dia,esconderijo,descobrir,salvar,registro,tesouro,habilidade,especialidade,golpe,oficio,receitas,get prova(){return prova}}
})();
