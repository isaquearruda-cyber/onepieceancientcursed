(()=>{
 const $=id=>document.getElementById(id),reduzir=matchMedia("(prefers-reduced-motion: reduce)").matches;
 if($("abertura")){
   const efeito=$("efeitos-inicio"),leve=$("qualidade");
   efeito.checked=localStorage.porto_movimento!=="nao"&&!reduzir;leve.value=localStorage.onda_grafico|| (localStorage.onda_leve==="1"?"0":"2");
   const video=$("filme-porto"),audio=$("musica-fundo"),som=$("som-entrada"),pausa=$("pausar-filme");
   let pausado=localStorage.pausarFilme==="sim"||reduzir&&!localStorage.pausarFilme;
   function tocarVideo(){
      if(pausado||document.hidden)video.pause();else video.play().catch(()=>{});
      pausa.textContent=pausado?"Reproduzir vídeo":"Pausar vídeo";
   }
   pausa.onclick=()=>{pausado=!pausado;localStorage.pausarFilme=pausado?"sim":"nao";tocarVideo()};
   video.onplaying=()=>video.classList.add("tocando");
   video.onerror=()=>{video.classList.remove("tocando");pausa.hidden=true};
   document.addEventListener("visibilitychange",tocarVideo);tocarVideo();
   const rotuloSom=()=>{som.textContent=audio.paused||audio.muted||audio.volume===0?"Ativar som":"Silenciar"};
   ["play","playing","pause","volumechange"].forEach(e=>audio.addEventListener(e,rotuloSom));
   let jaTocava=false;
   som.onpointerdown=()=>{jaTocava=!audio.paused&&!audio.muted&&audio.volume>0};
   som.onclick=e=>{
      const silenciar=e.detail?jaTocava:!audio.paused&&!audio.muted&&audio.volume>0;
      if(silenciar)localStorage.ultimoSom=String(Math.round(audio.volume*100));
      $("volume-musica").value=silenciar?0:Number(localStorage.ultimoSom)||50;
      $("volume-musica").dispatchEvent(new Event("input",{bubbles:true}));rotuloSom();
   };rotuloSom();
   function animar(){
     document.body.classList.toggle("estatico",!efeito.checked||leve.value==="0");
   }
   efeito.onchange=()=>{localStorage.porto_movimento=efeito.checked?"sim":"nao";animar()};
   leve.onchange=()=>{localStorage.onda_leve=leve.value==="0"?"1":"0";localStorage.onda_grafico=leve.value;dispatchEvent(new Event("qualidade"));animar()};animar();
   $("cheia").hidden=!document.fullscreenEnabled;
   $("cheia").onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
   const creditos=document.createElement('dialog');
   creditos.id="creditos";
   creditos.innerHTML='<h2>Créditos</h2><p>Cursed Ancient Century</p><p>Um RPG de aventura feito por fãs. Universo de One Piece criado por Eiichiro Oda.</p><p>Porto e ilhas em Unity WebGL · Navegação Phaser · Modelagem Three.js</p><button>Voltar</button>';
   document.body.append(creditos);
   creditos.querySelector("button").onclick=()=>creditos.close();
   document.querySelector('[data-i18n="menu.credits"]').onclick=()=>creditos.showModal();
   const arte=document.querySelector(".ceu-entrada");
   for(let i=0;i<36;i++){
     const brasa=document.createElement("i");
     brasa.style.cssText=`left:${Math.random()*100}%;animation-delay:-${Math.random()*18}s;animation-duration:${8+Math.random()*8}s`;arte.append(brasa)
   }
   let pronto=false;
   $("botao-nova-aventura").addEventListener("click",()=>{
     if(!pronto){Estaleiro.editor($("criador"));pronto=true}
     $("painel-criacao").scrollTop=0;
   });
   addEventListener("keydown",e=>{
     if(e.key!=="Escape"||document.querySelector(".modal-overlay.ativo,dialog[open]"))return;
     document.querySelector('.visivel .botao-sair,#menu-opcoes.visivel #botao-voltar')?.click();
   });
 }
 if($("confirmar-modelo"))Estaleiro.palco($("confirmar-modelo"),Estaleiro.aparencia());
 if(!$("porto")||!Era.nome)return;
 const alvo=$("modelo-porto"),pintura="ilustracao_"+Era.nome,dialogo=$("camarim");
 let cena;
 function exibir(){
   const ver=!localStorage.getItem(pintura);
   if(ver&&!cena){
      if(!CampanhaUnity.classico&&!Bordo.ler())cena=CampanhaUnity.palco(alvo,Estaleiro.aparencia());
      else cena=Estaleiro.palco(alvo,Estaleiro.aparencia(),{itens:Era.inventario()});
   }
   cena?.mostrar?.(ver);
   $("palco-personagem").classList.toggle("modelado",!!cena&&ver);
   $("modo-pintura").disabled=ver&&!cena;
   $("modo-pintura").textContent=!ver?"Usar personagem 3D":cena?"Mostrar ilustração":"3D indisponível";
 }
 exibir();
 function atualizarTripulacao(){
   if(Frota.inscrito()&&Era.p.grupoSocial?.nome)Onda.extra('grupo',{raca:Linhagens.atual().nome,modelo:Estaleiro.aparencia()}).catch(()=>{});
 }
 atualizarTripulacao();
 $("modo-pintura").onclick=()=>{if(localStorage.getItem(pintura))localStorage.removeItem(pintura);else localStorage.setItem(pintura,"1");exibir();$("visual").close()};
 $("abrir-editor").onclick=()=>{
   $("visual").close();dialogo.showModal();
   const concluir=Estaleiro.editor($("editor-porto"),modelo=>{
      Bordo.mudar({modelo,cabelo:modelo.cabelo,roupa:modelo.roupa,adereco:modelo.acessorio===1?2:modelo.chapeu===1?1:0});
      localStorage.removeItem(pintura);cena?.mudar(modelo);exibir();atualizarTripulacao();
   });
   let salvo=false;
   $("salvar-modelo").onclick=()=>{concluir(true);salvo=true;dialogo.close()};
   dialogo.onclose=()=>{if(!salvo)concluir(false);$("editor-porto").replaceChildren()};
 };
})();
