// Controles de mouse, teclado e toque usam a mesma função de equipamento.
(() => {
    const q = sel => document.querySelector(sel);
    const obter = id => obterInventario().find(i=>String(i.id)===String(id));
    const bau = item => item?.tipo==="tesouros" && /baú|bau|cofre|arca\b/i.test(item.nome);
    const painel = document.createElement("dialog");
    painel.id = "revelar";
    painel.innerHTML = '<div><small></small><i class="saque"></i><h2></h2><p></p><button>Guardar na mochila</button></div>';
    document.body.append(painel);
    painel.querySelector("button").onclick=()=>painel.close();
    function abrir(id) {
        const antes=obterInventario(), item=antes.find(i=>i.id===id);
        if (!bau(item) || !item.quantidade || item.equipado || painel.open) return;
        const lendario = item.raridade==="Lendário" || Math.random()<.12;
        const premios = [
            ["Sabre do eclipse","armamentos"],["Manto da aurora","vestimentas"],["Broche da aurora","equipamentos"],
            ["Log Pose de âmbar","navegacao"],["Coração das profundezas","especiais"],
            ["Manopla da tormenta","equipamentos"]
        ];
        const [nome,tipo]=premios[Math.floor(Math.random()*premios.length)];
        const premio = {id:Date.now(),tipo,nome,...(nome.endsWith("da aurora")?{conjunto:"Aurora"}:{}),quantidade:1,raridade:lendario?"Lendário":item.raridade==="Épico"||Math.random()<.42?"Épico":"Raro",origem:item.nome,descricao:"Recuperado de um baú marítimo."};
        const depois = antes.flatMap(i=>i!==item?[i]:i.quantidade>1?[{...i,quantidade:i.quantidade-1}]:[]);
        if (depois.length>=capacidadeMaxima) return RpgFeedback.aviso("Sem espaço",["Libere um espaço na mochila."]);
        depois.unshift(premio);
        salvarInventario(depois);
        registrarHistorico(antes,depois);
        selecionado=premio.id;
        limparFiltros();
        renderizarHistorico();
        const [tag,icone,titulo,descricao]=painel.querySelectorAll("small,i,h2,p");
        tag.textContent="Abrindo baú";
        icone.className="saque produto";
        function ilustrar(i){
            const elemento=document.createElement("template");
            elemento.innerHTML=Bordo.icone(i);
            icone.className=elemento.content.firstElementChild.className;icone.style.cssText=elemento.content.firstElementChild.style.cssText;
        }
        ilustrar(item);
        titulo.textContent=item.nome;
        descricao.textContent="";
        painel.className="fechado";
        painel.querySelector("button").hidden=true;
        painel.showModal();
        Era.som("bau");
        setTimeout(()=>{
            tag.textContent=premio.raridade;
            titulo.textContent=nome;
            ilustrar(premio);
            painel.style.setProperty("--raio",corRaridade(premio));
            painel.className="aberto"+(lendario?" lenda":"");
            descricao.textContent="+"+Era.poder(premio,slotEquipamentoDoItem(premio))+" "+Era.atributos[slotEquipamentoDoItem(premio)][0];
            painel.querySelector("button").hidden=false;
            Era.som("metal");
            if(lendario) Era.noticia("Encontrou "+nome+" lendário.");
        },Era.mov?760:0);
    }
    window.compararEquipamento = item => {
        if(Relicario.classe(item)){
           const ver=document.createElement('button');
           ver.textContent='Inspecionar em 3D';ver.className='ver-item';ver.onclick=()=>Relicario.abrir(item);
           detalheItem.querySelector('.detalhe-acoes').before(ver)
        }
        const slot=slotEquipamentoDoItem(item);
        if(!slot) return;
        const simulado=obterInventario().map(i=>i.id===item.id?{...i,equipado:slot}:i.equipado===slot?{...i,equipado:null}:i);
        const depois=Era.aurora(simulado),antes=Era.aurora();
        const atual=Era.bonus(slot), valor=Era.poder(item,slot)+(depois>=2&&['arma','roupa'].includes(slot)?6:0);
        if(item.conjunto==='Aurora'||antes!==depois){
            const aviso=document.createElement("p");
            aviso.textContent="Conjunto Aurora · "+antes+(antes!==depois?" → "+depois:"")+"/2 peças · +6 de ataque e defesa com duas peças em bom estado.";
            detalheItem.append(aviso)
        }
        const bloco=document.createElement("div");
        bloco.className="comparar";
        bloco.innerHTML="<b>"+Era.atributos[slot][0]+"</b><span>"+(item.equipado?"Equipado · +"+valor:"+"+atual+" → +"+valor)+"</span>";
        if(!item.equipado && valor!==atual) {
            const d=document.createElement("strong");
            d.className=valor>atual?"mais":"menos";
            d.textContent=(valor>atual?"+":"")+(valor-atual);
            bloco.append(d);
        }
        detalheItem.prepend(bloco);
        if(bau(item) && !item.equipado) {
            const botao=document.createElement("button");
            botao.className="primary";botao.textContent="Abrir baú";botao.onclick=()=>abrir(item.id);
            bloco.replaceWith(botao);
        }
    };
    window.atualizarTraje = () => {
        Era.distintivos(q(".modelo"));
        gridEl.querySelectorAll(".slot-jogo").forEach(el=>el.draggable=true);
    };
    const soltar=(id,indice)=>{
        const item=obter(id), slot=slotsEquipamento[indice]?.chave;
        if(!item) return;
        if(!slot || slotEquipamentoDoItem(item)!==slot) return RpgFeedback.aviso("Espaço incompatível",["Escolha a posição destacada."]);
        if(!item.equipado) {alternarEquipamento(id);Era.som("equipar");}
    };
    let alvo, arraste;
    function destacar(id){
        alvo=id;
        const slot=slotEquipamentoDoItem(obter(id)||{});
        const idx=slotsEquipamento.findIndex(s=>s.chave===slot);
        q('.equipamento-slot[data-pos="'+idx+'"]')?.classList.add("receber");
        const faixa=document.createElement("div");
        faixa.id="soltar";
        faixa.innerHTML=slotsEquipamento.map((s,i)=>'<span data-pos="'+i+'" class="'+(idx===i?"receber":"")+'">'+s.nome+'</span>').join("");
        document.body.append(faixa);
    }
    function limpar(){
        alvo=null;q("#soltar")?.remove();q(".equipamento-slot.receber")?.classList.remove("receber");q("#fantasma")?.remove();
    }
    gridEl.addEventListener("dragstart",e=>{
        const el=e.target.closest(".slot-jogo");if(!el)return;
        destacar(el.dataset.id);e.dataTransfer.setData("text/plain",el.dataset.id);
    });
    document.addEventListener("dragover",e=>{if(alvo&&e.target.closest("[data-pos]")) e.preventDefault()});
    document.addEventListener("drop",e=>{
        const pos=e.target.closest("[data-pos]")?.dataset.pos;
        if(alvo && pos!=null){e.preventDefault();soltar(alvo,pos);}
        limpar();
    });
    document.addEventListener("dragend",limpar);
    gridEl.addEventListener("touchstart",e=>{
        const el=e.target.closest(".slot-jogo");if(!el)return;
        const {clientX:x,clientY:y}=e.touches[0];
        arraste=setTimeout(()=>{
            destacar(el.dataset.id);
            const copia=el.querySelector("i").cloneNode();
            copia.id="fantasma";document.body.append(copia);
            copia.style.left=x+"px";copia.style.top=y+"px";
        },330);
    },{passive:true});
    gridEl.addEventListener("touchmove",e=>{
        clearTimeout(arraste);
        const copia=q("#fantasma");if(!copia)return;
        e.preventDefault();copia.style.left=e.touches[0].clientX+"px";copia.style.top=e.touches[0].clientY+"px";
    },{passive:false});
    gridEl.addEventListener("touchend",e=>{
        clearTimeout(arraste);
        if(!alvo)return;
        e.preventDefault();
        const t=e.changedTouches[0];
        const pos=document.elementFromPoint(t.clientX,t.clientY)?.closest("[data-pos]")?.dataset.pos;
        if(pos!=null) soltar(alvo,pos);
        limpar();
    },{passive:false});
    gridEl.addEventListener("touchcancel",()=>{clearTimeout(arraste);limpar()});
    gridEl.addEventListener("contextmenu",e=>{if(alvo)e.preventDefault()});
})();
