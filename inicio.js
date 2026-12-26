(()=>{
 const $=id=>document.getElementById(id),reduzir=matchMedia("(prefers-reduced-motion: reduce)").matches;
 if($("abertura")){
   const efeito=$("efeitos-inicio"),leve=$("leve");
   efeito.checked=localStorage.porto_movimento!=="nao"&&!reduzir;leve.checked=localStorage.onda_leve==="1";
   function animar(){
     document.body.classList.toggle("estatico",!efeito.checked||leve.checked);
   }
   efeito.onchange=()=>{localStorage.porto_movimento=efeito.checked?"sim":"nao";animar()};
   leve.onchange=()=>{localStorage.onda_leve=leve.checked?"1":"0";animar()};animar();
   $("cheia").hidden=!document.fullscreenEnabled;
   $("cheia").onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen().catch(()=>{});
   const creditos=document.createElement('dialog');
   creditos.id="creditos";
   creditos.innerHTML='<h2>Créditos</h2><p>Cursed Ancient Century</p><p>Um RPG de aventura feito por fãs. Universo de One Piece criado por Eiichiro Oda.</p><p>Motor de navegação Phaser · Modelagem Three.js</p><button>Voltar</button>';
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
   if(ver&&!cena)cena=Estaleiro.palco(alvo,Estaleiro.aparencia(),{itens:Era.inventario()});
   $("palco-personagem").classList.toggle("modelado",!!cena&&ver);
   $("modo-pintura").disabled=ver&&!cena;
   $("modo-pintura").textContent=!ver?"Usar personagem 3D":cena?"Mostrar ilustração":"3D indisponível";
 }
 exibir();
 $("modo-pintura").onclick=()=>{if(localStorage.getItem(pintura))localStorage.removeItem(pintura);else localStorage.setItem(pintura,"1");exibir();$("visual").close()};
 $("abrir-editor").onclick=()=>{
   $("visual").close();dialogo.showModal();
   const concluir=Estaleiro.editor($("editor-porto"),modelo=>{
      Bordo.mudar({modelo,cabelo:modelo.cabelo,roupa:modelo.roupa,adereco:modelo.acessorio===1?2:modelo.chapeu===1?1:0});
      localStorage.removeItem(pintura);cena?.mudar(modelo);exibir();
   });
   let salvar=false;
   $("salvar-modelo").onclick=()=>{salvar=true;dialogo.close()};
   dialogo.onclose=()=>{concluir(salvar);$("editor-porto").replaceChildren()};
 };
})();
