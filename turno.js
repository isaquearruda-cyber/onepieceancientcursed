// Os desafios dão recursos pessoais. Não alteram a rota, o relógio ou o estado de combate da frota.
window.Turno=(()=>{
 const B=Bordo;
 const salas=[
  ['Rumo pelas estrelas','Trigo','Cartografo|Timoneiro|Navegador|Informante|Erudito|Agente de inteligencia'],
  ['Pesca na correnteza','Peixe-lanterna','Explorador|Biologo|Arqueologo'],
  ['Tiro ao alvo','Minério','Artilheiro|Oficial tatico|Interrogador'],
  ['Receita do capitão','Carne','Cozinheiro|Tesoureiro|Corretor'],
  ['Instrumentos em pares','Ervas','Medico|Cientista|Botanico'],
  ['Forja de precisão','Minério','Ferreiro|Carpinteiro|Alfaiate|Musico|Torturador']
 ];
 const d=document.createElement('dialog');
 d.id='turno';d.setAttribute('aria-labelledby','tarefa-turno');
 d.innerHTML=`<form method="dialog"><small></small><button aria-label="Encerrar desafio">×</button></form><h2 id="tarefa-turno"></h2><p role="status"></p><section></section><footer></footer>`;
 document.body.append(d);
 const q=s=>d.querySelector(s),jogo=q('section'),aviso=q('p'),rodape=q('footer');
 const escolher=n=>Math.floor(Math.random()*n);
 const embaralhar=a=>{for(let i=a.length-1;i>0;i--){const j=escolher(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
 let frame,espera;
 const parar=()=>{clearTimeout(espera);cancelAnimationFrame(frame)};
 d.onclose=()=>{parar();jogo.replaceChildren()};
 function iniciar(i){
   const [nome,recurso,profissoes]=salas[i];
   const especial=profissoes.split('|').includes(Era.p.profissao);
   const ferramentas=Era.inventario().some(t=>t.oficio&&t.oficio===Era.p.profissao&&t.equipado&&t.durabilidade!==0);
   const quantidade=2+Number(especial)+Number(especial&&ferramentas);
   const v=B.ler(),inicio=v?.inicio;
   let concluido=false;
   parar();jogo.replaceChildren();d.showModal();
   q('h2').textContent=nome;q('small').textContent='Turno de bordo · '+document.getElementById('sala').textContent;
   rodape.textContent='Prêmio · '+quantidade+' '+recurso+' e 2 XP de ofício'+(especial?' · Especialista':'');
   const botao=(pai,t,funcao)=>{
     const b=document.createElement('button');b.textContent=t;b.onclick=funcao;pai.append(b);return b
   };
   const tempo=()=>Math.ceil(((B.estado().turnos?.[i]||0)-Date.now())/1000);
   function fim(msg,ganhou=false){
      if(!d.open||concluido)return;
      concluido=true;parar();jogo.replaceChildren();
      if(ganhou){
         const s=B.estado(),recursos=s.recursos||{},agora=Date.now();
         if(inicio!==B.ler()?.inicio||Era.ler('ultimoPersonagem',{}).nome!==Era.nome||tempo()>0){
            aviso.textContent='O turno mudou. Reabra a sala.';rodape.textContent='';return
         }
         recursos[recurso]=(recursos[recurso]||0)+quantidade;
         const turnos={...s.turnos,[i]:agora+90000},dia=Math.floor((agora-10800000)/86400000);
         const visitadas=new Set(s.diaTurno===dia?s.salasTurno:[]);visitadas.add(i);
         const premio=visitadas.size===salas.length&&s.completoTurno!==dia;
         B.mudar({turnos,recursos,oficio:(s.oficio||0)+2,salasTurno:[...visitadas],diaTurno:dia,
           ...(premio?{completoTurno:dia,materia:s.materia+2}:{})});
         aviso.textContent=msg+' · +'+quantidade+' '+recurso+' · +2 XP de ofício';
         rodape.textContent='Salas concluídas hoje · '+visitadas.size+'/6'+(premio?' · +2 lingotes':visitadas.size<6?' · Complete as seis para ganhar 2 lingotes.':'');
         if(i===1)Contratos.registrar('pescar');
         Contratos.registrar('oficio');document.dispatchEvent(new Event('banquete'));Era.som('premio');
         botao(jogo,'Voltar ao navio',()=>d.close())
      }else{
         aviso.textContent=msg;
         botao(jogo,'Tentar de novo',()=>iniciar(i))
      }
   }
   if(tempo()>0){rodape.textContent='Experimente outra sala durante a espera.';aviso.textContent='Novo turno em '+tempo()+' s.';return}
   function sequencia(){
      const nomes=i===0?['↑ Norte','→ Leste','↓ Sul','← Oeste']:['Arroz','Peixe','Limão','Sal'];
      const ordem=embaralhar([0,1,2,3]);let ponto=0;
      aviso.textContent=i===0?'Siga os rumos da carta da esquerda para a direita.':'Memorize a ordem de preparo antes de começar.';
      const carta=document.createElement('strong');carta.textContent=ordem.map(j=>nomes[j]).join(' › ');jogo.append(carta);
      const start=botao(jogo,'Começar',()=>{
         start.remove();if(i===3)carta.textContent='Escolha o primeiro ingrediente';
         const campo=document.createElement('div');campo.className='quatro';jogo.append(campo);
         const opcoes=i===0?[0,1,2,3]:embaralhar([0,1,2,3]);
         for(const j of opcoes){
            const b=botao(campo,nomes[j],()=>{
               if(j!==ordem[ponto])return fim(i===0?'Rumo incorreto. Refaça a leitura.':'A receita desandou. Confira a sequência.');
               b.disabled=true;
               if(++ponto===4)return fim(i===0?'Rota traçada':'Prato servido',true);
               aviso.textContent=ponto+' de 4 etapas';
               if(i===3)carta.textContent=ordem.slice(0,ponto).map(j=>nomes[j]).join(' › ');Era.som('passo')
            })
         }
      })
   }
   function precisao(){
      let acertos=0,erros=0,alvo=0,valor=0,comeco=0;
      const margem=(Era.mov?13:19)+(especial?3:0);
      const campo=document.createElement('div');campo.className='regua-turno';campo.innerHTML='<b></b><i></i>';jogo.append(campo);
      const zona=campo.firstChild,agulha=campo.lastChild;
      const nova=()=>{
         alvo=26+escolher(49);comeco=performance.now();zona.style.left=alvo-margem+'%';zona.style.width=margem*2+'%';
         aviso.textContent='Acerte a faixa dourada · '+acertos+'/3 · Erros '+erros+'/3'
      };
      function tick(ms){
         const fase=Math.max(0,ms-comeco)/(Era.mov?1230-acertos*106:2300);
         valor=100*(1-Math.abs(fase%2-1));agulha.style.left=valor+'%';frame=requestAnimationFrame(tick)
      }
      nova();tick(comeco);
      botao(jogo,i===1?'Puxar linha':'Golpear metal',()=>{
         if(Math.abs(valor-alvo)<=margem){
            if(++acertos===3)return fim(i===1?'Fisgada perfeita':'Forja concluída',true);
            Era.som('metal')
         }else if(++erros===3)return fim('Fora do ponto. Espere a agulha entrar na faixa dourada.');
         valor=0;nova()
      })
   }
   function alvo(){
      aviso.textContent='Acerte cinco alvos antes do fim do tempo.';
      const campo=document.createElement('div');campo.className='mira-turno';jogo.append(campo);
      let acertos=0;
      const limite=performance.now()+(Era.mov?14000:25000);
      function tick(ms){
         if(ms>=limite)return fim('Tempo esgotado. Ajuste a mira.');
         aviso.textContent='Acerte cinco alvos · '+acertos+'/5 · '+Math.ceil((limite-ms)/1000)+' s';
         frame=requestAnimationFrame(tick)
      }
      const mover=()=>{
         alvo.style.left=12+escolher(76)+'%';alvo.style.top=17+escolher(66)+'%';
      };
      const alvo=botao(campo,'',()=>{
         if(performance.now()>=limite)return fim('Tempo esgotado.');
         if(++acertos===5)return fim('Mira firme',true);
         Era.som('corte');mover()
      });
      alvo.setAttribute('aria-label','Disparar no alvo');mover();tick(performance.now())
   }
   function pares(){
      aviso.textContent='Combine os três pares de instrumentos em até oito tentativas.';
      const campo=document.createElement('div');campo.className='pares-turno';jogo.append(campo);
      let erros=0,antes=null,travado=false,pontos=0;
      for(const nome of embaralhar(['Pinça','Gaze','Tala','Pinça','Gaze','Tala'])){
         const b=botao(campo,'?',()=>{
            if(travado||b===antes)return;
            b.textContent=nome;
            if(!antes){antes=b;return}
            if(antes.textContent===nome){
               b.disabled=antes.disabled=true;antes=null;
               if(++pontos===3)return fim('Enfermaria em ordem',true)
            }else{
               erros++;travado=true;
               espera=setTimeout(()=>{b.textContent=antes.textContent='?';antes=null;travado=false},630)
            }
            aviso.textContent=pontos+'/3 pares · '+(pontos+erros)+'/8 tentativas';
            if(pontos+erros>=8)fim('Oito tentativas. Tente formar os pares de novo.')
         })
      }
   }
   [sequencia,precisao,alvo,sequencia,pares,precisao][i]()
 }
 return {salas,iniciar}
})();
