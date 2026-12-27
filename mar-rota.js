(() => {
    const $ = id => document.getElementById(id);
    const mares = window.RpgMaresDados;
    const mar = mares.find(m => m.id === document.body.dataset.mar);
    const pontos = mar?.ilhas || mares;
    const salva = JSON.parse(localStorage.getItem("rpg_viagem_atual_"+Era.nome) || "null");
    const origem = $("origem"), destino = $("destino"), barco = $("barco-rank");
    const barcos = [
        ["rank-e","Barco simples",0], ["rank-d","Veleiro leve",8], ["rank-c","Navio reforçado",15],
        ["rank-b","Navio de guerra",25], ["rank-a","Navio lendário",35]
    ];
    const mundo = {east:[22,16],north:[76,15],south:[22,83],west:[76,82],reverse:[10,47],
        calm:[39,72],paraiso:[33,49],skypiea:[40,20],novo:[78,48],red:[55,48]};
    if(!mar)document.querySelector(".carta").classList.add("faixas");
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
        [[0,4],[1,4],[2,4],[3,4],[4,6],[4,5],[6,7],[6,9],[8,9],[6,5],[5,8]];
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
            if (!origem.disabled && origem.value === p.id) origem.value = destino.value;
            destino.value = p.id;
            calcular();
        };
        const arteNova=quadro(p.id);
        if(arteNova!==undefined)botao.firstElementChild.dataset.terra=arteNova;
        $("pontos").append(botao);
        return botao;
    });
    function quadro(id){return ({"zou":0,"little-garden":1,"red":2,"calm":3,"ninho-reis":3})[id]}
    function postal(regiao,titulo,tag,descricao){
        $("postal").style.backgroundImage = `linear-gradient(transparent,#06122bf2),url(assets/mares/mar-${regiao.id}.webp)`;
        const id=regiao.ilhas.find(i=>i.nome===titulo)?.id;
        const q=quadro(id)??quadro(regiao.id);
        if(q!==undefined)$("postal").dataset.terra=q;else delete $("postal").dataset.terra;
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
        $("calcular").textContent = "Preparar partida";
        $("veleiro").hidden = i===j;
        $("rumo").setAttribute("d",i===j ? "" : trajeto(i,j));
        $("seguir").textContent = "Navegar no mundo ›";
        $("seguir").href = "mundo.html";
        if (i===j) {
            $("resultado").textContent = origem.disabled?"Você já está nesta ilha.":"Escolha duas ilhas diferentes.";
            if(origem.disabled){$("seguir").textContent="Explorar em 3D ›";$("seguir").href="ilha.html"}
            return;
        }
        const d = Math.abs(b.ordem-a.ordem) || 1;
        const [rank,nome,percentual] = barcos[barco.selectedIndex];
        const desconto = percentual / 100;
        const horasBase = d*6 + Math.ceil(d/2)*3;
        const horas = Math.max(1,Math.ceil(horasBase*(1-desconto)));
        const custo = d*450, risco = d<=2 ? "Baixo" : d<=5 ? "Médio" : "Alto";
        $("resultado").innerHTML = `<span>Tempo<b>${horas}h</b></span><span>Passagem<b>${custo.toLocaleString("pt-BR")} Berris</b></span><span>Risco<b>${risco}</b></span>`;
        $("veleiro").classList.toggle("leste",coords[j][0]>coords[i][0]);
        if((Era.diario().ultima||'east-foosha')!==mar.id+'-'+a.id){
           $('calcular').textContent='Traçar desde meu porto';
           $('resultado').textContent='Prévia regional. Confirme o primeiro trecho desde seu porto atual no navio.';
        }
        const viagem = {de:mar.id+"-"+a.id,nivel:barco.selectedIndex,mar:mar.nome,origem:a.nome,destino:b.nome,barco:rank.slice(-1).toUpperCase()+" - "+nome,desconto,horasBase,horas,custo,risco,alvo:mar.id+"-"+b.id};
        viagem.barco = "Rank "+viagem.barco;
        return viagem;
    }
    function guiar(viagem) {
        $("calcular").textContent = "Preparar partida";
        $("seguir").textContent =  "Explorar perto de "+viagem.destino+" ›";
        $("seguir").href="mundo.html?destino="+encodeURIComponent(viagem.alvo);
    }
    if (mar) {
        $("visao").hidden = true;
        $("rota").hidden = false;
        for(const el of [origem,destino]){
            pontos.forEach(p=>el.add(new Option(p.nome,p.id)));
            el.onchange = calcular;
        }
        barcos.slice(0,Bordo.estado().nivel+1).forEach(([id,nome,pct])=>barco.add(new Option("Rank "+id.slice(-1).toUpperCase()+" · "+nome+(pct ? " (−"+pct+"%)" : ""),id)));
        barco.value=localStorage.getItem("rpg_barco_rank_"+Era.nome)||localStorage.getItem("rpg_barco_rank") || "rank-e";
        barco.selectedIndex=barco.options.length-1;
        barco.onchange=()=>{localStorage.setItem('rpg_barco_rank_'+Era.nome,barco.value);calcular()};
        $("inverter").onclick=()=>{[origem.value,destino.value]=[destino.value,origem.value];calcular()};
        destino.selectedIndex=1;
        if(salva?.mar===mar.nome&&pontos.some(p=>p.nome===salva.origem)){
            origem.value=pontos.find(p=>p.nome===salva.origem)?.id || pontos[0].id;
            destino.value=pontos.find(p=>p.nome===salva.destino)?.id || pontos[1].id;
        }
        const local=Era.diario().ultima||'east-foosha';
        if(local.startsWith(mar.id+'-')){
           origem.value=local.slice(mar.id.length+1);origem.disabled=true;$('inverter').hidden=true;
           if(destino.value===origem.value)destino.selectedIndex=origem.selectedIndex===0?1:0;
        }
        const inicial=calcular();
        if(inicial && salva?.mar===mar.nome && inicial.destino===salva.destino && inicial.desconto===salva.desconto) guiar(inicial);
        $("rota").onsubmit=e=>{
            e.preventDefault();
            const viagem=calcular();
            if (!viagem) return;
            
            location.href="navio.html?de="+viagem.de+"&para="+viagem.alvo+"&nivel="+viagem.nivel;
        };
    } else {
        mares.forEach(m=>$("regiao").add(new Option(m.nome,m.id)));
        $("regiao").onchange=()=>selecionarMar(mares[$("regiao").selectedIndex]);
        const ultimo=mares.find(m=>m.nome===salva?.mar);
        selecionarMar(ultimo || mares[0]);
        if (ultimo?.ilhas.some(i=>ultimo.id+"-"+i.id===salva.alvo)) {
            $("seguir").href = "mundo.html?destino="+encodeURIComponent(salva.alvo);
            $("seguir").textContent =  "Explorar perto de "+salva.destino+" ›";
        }
        $("anterior").textContent=ultimo ? "Última viagem · "+salva.origem+" → "+salva.destino : mares.length+" regiões · "+mares.reduce((n,m)=>n+m.ilhas.length,0)+" destinos";
    }
    const atalhos=Travessias.filter(([a,b])=>!mar||a.startsWith(mar.id+"-")||b.startsWith(mar.id+"-"));
    const lista=document.createElement("details");
    lista.className="travessias";
    lista.innerHTML='<summary>Travessias entre mares</summary>'+atalhos.map(([a,b])=>{
      if(mar&&b.startsWith(mar.id+"-"))[a,b]=[b,a];
      return `<a href="navio.html?de=${a}&para=${b}">${Portos[a].nome} → ${Portos[b].nome}</a>`;
    }).join("");
    $("seguir").before(lista);
    if(!mar){
        const s=Bordo.estado();
        const extras=[...(s.atol?[{id:0,nome:'Atol de Vidro'}]:[]),...(s.ilhas||[])];
        for(const ilha of extras){
            const a=document.createElement("a");
            a.href="aventuras.html?extra="+ilha.id;a.textContent="✦ "+ilha.nome;
            lista.append(a);
        }
        if(extras.length)lista.querySelector('summary').textContent="Travessias e ilhas descobertas";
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
