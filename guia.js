// Guia na primeira chegada. O holofote acompanha o botão mesmo quando a janela muda.
(()=>{
 if(!Era.nome||Bordo.ler())return;
 const passos=[
 ['.identidade','Boas-vindas, '+Era.nome+'!','Sou Nara, a cartógrafa. Este é o seu porto. Aqui você vê seu nível e o progresso até a próxima evolução.'],
 ['.trocar','Monte o seu visual','Use a camisa para mudar o visual e o retrato. Arraste seu personagem de um lado para outro para girar. Toque em 360° para aproximar.'],
 ['#botao-inventario','Prepare a mochila','Selecione um item para equipar, curar o HP com comida ou abrir um baú. Uma fruta concede um poder permanente.'],
 ['[data-menu-acao="lojas"]:last-child','Compre provisões','Filtre o armazém por profissão. Ferramentas do seu ofício dão um bônus extra quando equipadas.'],
 ['.bandeiras button:first-child','Aceite uma missão','Comece pelo rank E. Cumprir missões rende Berris e experiência para melhorar seus atributos.'],
 ['.conves [data-menu-acao="batalha"]','Primeira batalha','Ataque duas vezes e use uma habilidade para soltar um golpe supremo. Defenda quando o chefe preparar o ataque.'],
 ['.conves [data-menu-acao="habilidades"]','Aprenda a lutar','Aprenda técnicas aqui. Em Explorar você especializa o Haki, evolui a raça e desperta sua fruta.'],
 ['.chamada-frota','Encontre outros jogadores','Entre na frota para ver outros navios, formar alianças e compartilhar uma travessia. Guarde seu código de pareamento em segredo.'],
 ['.cartografia:not(.chamada-frota)','Trace uma rota','Escolha o mar e o destino no atlas. Confira as horas reais antes de zarpar. Durante a viagem, só o navio fica acessível.'],
 ['[data-janela=rotas]','O menu do capitão','Aqui estão Meu navio, Explorar, Política e o restante do jogo. Use Rever tutorial sempre que quiser me chamar.'],
 ['#botao-iniciar','Pronto para zarpar?','Comece a explorar em mar aberto. Toque no mar para navegar, na âncora para visitar a ilha ou no radar para pescar e mergulhar. Boa sorte, capitão!']
 ];
 const repetir=document.getElementById("mostrar-guia");
 repetir.onclick=()=>{document.getElementById('rotas').close();iniciar()};
 function iniciar(){
    if(document.getElementById('nara'))return;
    let n=0,alvo;
    const caixa=document.createElement('section');
    caixa.id="nara";caixa.setAttribute('aria-label','Tutorial');caixa.setAttribute("role","dialog");
    caixa.innerHTML='<div id="foco-nara"></div><article><img src="assets/img/onda/lia.webp" alt="Nara"><div aria-live="polite"><small></small><h2></h2><p></p></div><nav><button>Pular</button><button>Voltar</button><button>Próximo ›</button></nav></article>';
    document.body.append(caixa);
    const painel=caixa.querySelector("article"),foco=caixa.firstElementChild,[sair,voltar,seguir]=caixa.querySelectorAll('button');
    function situar(){
       const r=alvo.getBoundingClientRect();
       Object.assign(foco.style,{left:r.left-5+'px',top:r.top-5+'px',width:r.width+10+'px',height:r.height+10+'px'});
       painel.style.top=(r.top+r.height/2<innerHeight/2?Math.max(r.bottom+22,innerHeight*.55-painel.offsetHeight/2):Math.min(r.top-painel.offsetHeight-24,innerHeight*.42-painel.offsetHeight/2))+'px';
       painel.style.top=Math.max(10,Math.min(innerHeight-painel.offsetHeight-12,parseFloat(painel.style.top)))+'px';
    }
    function mostrar(){
       const [sel,t,d]=passos[n];alvo=document.querySelector(sel);
       if(!alvo||!alvo.clientWidth)alvo=document.querySelector('[data-janela=rotas]');
       caixa.querySelector('small').textContent='Nara · Cartógrafa   /   '+(n+1)+' de '+passos.length;
       caixa.querySelector('h2').textContent=t;caixa.querySelector('p').textContent=d;
       voltar.disabled=!n;seguir.textContent=n===passos.length-1?'Começar':'Próximo ›';
       situar();seguir.focus({preventScroll:true});
    }
    function fim(){
       Bordo.mudar({tutorial:'v1',intro:true});caixa.remove();removeEventListener('resize',situar);removeEventListener('keydown',teclas,true);
    }
    function proximo(){Era.som('mapa');if(++n===passos.length)fim();else mostrar()}
    function teclas(e){
      if(e.key==='Escape'){e.stopImmediatePropagation();fim()}
      else if(e.key==='ArrowRight')proximo();
      else if(e.key==='ArrowLeft'&&n)voltar.click();
      else if(e.key==='Tab'){e.preventDefault();const l=[sair,voltar,seguir].filter(b=>!b.disabled);l[(l.indexOf(document.activeElement)+(e.shiftKey?-1:1)+l.length)%l.length].focus()}
    }
    foco.onclick=seguir.onclick=proximo;voltar.onclick=()=>{if(n){n--;mostrar()}};sair.onclick=fim;
    addEventListener('keydown',teclas,true);addEventListener('resize',situar);mostrar();
 }
 addEventListener('load',()=>{if(!Bordo.estado().tutorial)setTimeout(iniciar,450)});
})();
