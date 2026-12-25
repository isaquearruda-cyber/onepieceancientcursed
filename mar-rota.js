(() => {
    const $ = id => document.getElementById(id);
    const mares = window.RpgMaresDados;
    const mar = mares.find(m => m.id === document.body.dataset.mar);
    const pontos = mar?.ilhas || mares;
    const salva = JSON.parse(localStorage.getItem("rpg_viagem_atual") || "null");
    const origem = $("origem"), destino = $("destino"), barco = $("barco-rank");
    const barcos = [
        ["rank-e","Barco simples",0], ["rank-d","Veleiro leve",8], ["rank-c","Navio reforçado",15],
        ["rank-b","Navio de guerra",25], ["rank-a","Navio lendário",35]
    ];
    const mundo = {east:[16,25],north:[36,17],south:[14,66],west:[35,78],reverse:[38,46],
        calm:[59,22],paraiso:[57,57],skypiea:[64,82],novo:[81,72],red:[84,36]};
    const cartas = {
        3:[[19,65],[47,24],[78,60]],
        4:[[15,29],[33,71],[57,29],[80,65]],
        6:[[14,26],[19,69],[48,74],[46,22],[69,42],[82,73]],
        7:[[13,28],[16,67],[38,54],[38,18],[60,31],[61,74],[83,53]],
        8:[[13,24],[16,66],[34,48],[39,79],[57,64],[52,19],[73,30],[83,67]],
        9:[[13,23],[15,64],[32,44],[36,78],[55,66],[51,22],[70,36],[74,78],[88,53]]
    };
    const coords = mar ? cartas[pontos.length] : pontos.map(m=>mundo[m.id]);
    const indice = id => pontos.findIndex(p=>p.id===id);
    const local = p => 'M'+p[0]*10+' '+p[1]*6.25;
    function trajeto(a,b) {
        const [x,y]=coords[a], [u,v]=coords[b];
        return local([x,y])+' Q'+((x+u)*5+(y-v)*1.25)+' '+((y+v)*3.125+(u-x)*.8)+' '+u*10+' '+v*6.25;
    }
    const linhas = mar ? pontos.slice(1).map((_,i)=>[i,i+1]) :
        [[0,4],[1,4],[2,4],[3,4],[4,6],[4,5],[6,7],[6,8],[8,9],[9,5]];
    $("trilhas").innerHTML = linhas.map(([i,j])=>`<path d="${trajeto(i,j)}"/>`).join("")+'<path id="rumo"/>';
    const botoes = pontos.map((p,i)=>{
        const botao = document.createElement("button");
        const arte = arteDaIlha(mar?.id || p.id, mar ? p.id : "");
        botao.className = "ponto-ilha";
        botao.style.left = coords[i][0]+"%";
        botao.style.top = coords[i][1]+"%";
        botao.innerHTML = `<i style="background-position:${arte%4*100/3}% ${Math.floor(arte/4)*50}%"></i><span>${p.nome}</span>`;
        botao.onclick = () => {
            if(!mar) return selecionarMar(p);
            if (origem.value === p.id) origem.value = destino.value;
            destino.value = p.id;
            calcular();
        };
        $("pontos").append(botao);
        return botao;
    });
    function postal(regiao,titulo,tag,descricao){
        $("postal").style.backgroundImage = `linear-gradient(transparent,#06122bf2),url(assets/mares/mar-${regiao.id}.webp)`;
        $("tipo").textContent = tag;
        $("alvo").textContent = titulo;
        $("resumo").textContent = descricao;
    }
    function selecionarMar(m) {
        $("regiao").value = m.id;
        postal(m,m.nome,m.ilhas.length+" destinos",m.desc);
        $("abrir").href = m.pagina;
        $("abrir").hidden = !m.aberto;
        botoes.forEach((b,i)=>b.setAttribute("aria-pressed",pontos[i]===m));
    }
    function calcular() {
        const i = indice(origem.value), j = indice(destino.value);
        const a = pontos[i], b = pontos[j];
        botoes.forEach((el,k)=>{
            el.setAttribute("aria-pressed",j===k);
            el.classList.toggle("partida", i===k);
        });
        postal(mar,b.nome,b.tipo,b.locais.join("  •  "));
        $("calcular").disabled = i===j;
        $("calcular").textContent = "Marcar viagem";
        $("veleiro").hidden = i===j;
        $("rumo").setAttribute("d",i===j ? "" : trajeto(i,j));
        $("seguir").textContent = "Navegar no mundo ›";
        $("seguir").href = "mundo.html";
        if (i===j) {
            $("resultado").textContent = "Escolha duas ilhas diferentes.";
            return;
        }
        const d = Math.abs(b.ordem-a.ordem) || 1;
        const [rank,nome,percentual] = barcos[barco.selectedIndex];
        const desconto = percentual / 100;
        const horasBase = d*6 + Math.ceil(d/2)*3;
        const horas = Math.max(1,Math.ceil(horasBase*(1-desconto)));
        const custo = d*450, risco = d<=2 ? "Baixo" : d<=5 ? "Médio" : "Alto";
        $("resultado").innerHTML = `<span>Tempo<b>${horas}h</b></span><span>Custo estimado<b>${custo.toLocaleString("pt-BR")} Berris</b></span><span>Risco<b>${risco}</b></span>`;
        $("veleiro").classList.toggle("leste",coords[j][0]>coords[i][0]);
        const viagem = {mar:mar.nome,origem:a.nome,destino:b.nome,barco:rank.slice(-1).toUpperCase()+" - "+nome,desconto,horasBase,horas,custo,risco,alvo:mar.id+"-"+b.id};
        viagem.barco = "Rank "+viagem.barco;
        return viagem;
    }
    function guiar(viagem) {
        $("calcular").textContent = "Viagem marcada ✓";
        $("seguir").textContent = "Seguir rumo a "+viagem.destino+" ›";
        $("seguir").href="mundo.html?destino="+encodeURIComponent(viagem.alvo);
    }
    if (mar) {
        $("visao").hidden = true;
        $("rota").hidden = false;
        for(const el of [origem,destino]){
            pontos.forEach(p=>el.add(new Option(p.nome,p.id)));
            el.onchange = calcular;
        }
        barcos.forEach(([id,nome,pct])=>barco.add(new Option("Rank "+id.slice(-1).toUpperCase()+" · "+nome+(pct ? " (−"+pct+"%)" : ""),id)));
        barco.value=localStorage.getItem("rpg_barco_rank") || "rank-e";
        if(barco.selectedIndex<0) barco.selectedIndex=0;
        barco.onchange=()=>{localStorage.setItem("rpg_barco_rank",barco.value);calcular()};
        $("inverter").onclick=()=>{[origem.value,destino.value]=[destino.value,origem.value];calcular()};
        destino.selectedIndex=1;
        if(salva?.mar===mar.nome){
            origem.value=pontos.find(p=>p.nome===salva.origem)?.id || pontos[0].id;
            destino.value=pontos.find(p=>p.nome===salva.destino)?.id || pontos[1].id;
        }
        const inicial=calcular();
        if(inicial && salva?.mar===mar.nome && inicial.destino===salva.destino && inicial.desconto===salva.desconto) guiar(inicial);
        $("rota").onsubmit=e=>{
            e.preventDefault();
            const viagem=calcular();
            if (!viagem) return;
            localStorage.setItem("rpg_viagem_atual",JSON.stringify({...viagem,quando:new Date().toISOString()}));
            guiar(viagem);
            window.RpgFeedback?.aviso("Viagem marcada",[viagem.origem+" → "+viagem.destino]);
        };
    } else {
        mares.forEach(m=>$("regiao").add(new Option(m.nome,m.id)));
        $("regiao").onchange=()=>selecionarMar(mares[$("regiao").selectedIndex]);
        const ultimo=mares.find(m=>m.nome===salva?.mar);
        selecionarMar(ultimo || mares[0]);
        if (ultimo?.ilhas.some(i=>ultimo.id+"-"+i.id===salva.alvo)) {
            $("seguir").href = "mundo.html?destino="+encodeURIComponent(salva.alvo);
            $("seguir").textContent = "Retomar rumo a "+salva.destino+" ›";
        }
        $("anterior").textContent=ultimo ? "Última viagem · "+salva.origem+" → "+salva.destino : mares.length+" regiões · "+mares.reduce((n,m)=>n+m.ilhas.length,0)+" destinos";
    }
    const visor=document.querySelector(".visor"), carta=document.querySelector(".carta");
    let escala=1;
    function ampliar(fator){
        const x=(visor.scrollLeft+visor.clientWidth/2)/carta.offsetWidth;
        const y=(visor.scrollTop+visor.clientHeight/2)/carta.offsetHeight;
        escala=Math.max(1,Math.min(2.5,fator));
        carta.style.width = (100*escala)+"%";
        $("escala").textContent = Math.round(100*escala)+"%";
        visor.scrollLeft=x*carta.offsetWidth-visor.clientWidth/2;
        visor.scrollTop=y*carta.offsetHeight-visor.clientHeight/2;
    }
    $("aproximar").onclick=()=>ampliar(escala+.25);
    $("afastar").onclick=()=>ampliar(escala-.25);
    $("escala").onclick=()=>ampliar(1);
    visor.addEventListener("pointerdown",e=>{
        if(e.pointerType !== "mouse" || e.target.closest("button")) return;
        visor.setPointerCapture(e.pointerId);
        visor.onpointermove=evento=>{visor.scrollLeft-=evento.movementX;visor.scrollTop-=evento.movementY};
    });
    visor.onlostpointercapture=()=>visor.onpointermove=null;
    const movimento=matchMedia("(prefers-reduced-motion: reduce)").matches || localStorage.getItem("porto_movimento")==="nao";
    function mover(t){
        if($("veleiro").hidden) return;
        const path=$("rumo");
        const ponto=path.getPointAtLength(path.getTotalLength()*(movimento ? .5 : (t%7000)/7000));
        $("veleiro").style.left=ponto.x/10+"%";
        $("veleiro").style.top=ponto.y/6.25+"%";
    }
    if(mar){
        mover(0);
        if (!movimento) {
            let ultimo=0;
            function quadro(t){if(t-ultimo>32){mover(t);ultimo=t}requestAnimationFrame(quadro)}
            requestAnimationFrame(quadro);
        } else new MutationObserver(()=>mover(0)).observe($("rumo"),{attributes:true});
    }
})();
