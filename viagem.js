(() => {
    const tela = document.body.dataset.tela;
    const paginas = [
        ["lobby","Porto","navio"],["ilha","Explorar ilha","navegacao"],["mundo","Mar aberto","navio"],["aventura","Atlas dos mares","documentos"],
        ["inventario","Inventário","todos"],["loja","Loja","berris"],["biblioteca-itens","Biblioteca","livro"],
        ["batalha","Batalha","armamentos"],["missoes","Missões","documentos"],["treinos","Treinos","ferramentas"],
        ["atributos","Atributos","equipamentos"],["habilidades","Habilidades","livro"],["perfil","Perfil","vestimentas"],
        ["eventos","Eventos","especiais"],["conquistas","Conquistas","tesouros"],["beta-recompensas","Prêmios","recursos"],
        ["bando","Bando","nauticos"],["amigos","Amigos","tecnologicos"],["correio","Correio","documentos"],
        ["notificacoes","Notificações","navegacao"],
        ["governo","Política e PvP","documentos"],["navio","Meu navio","navio"],["aventuras","Ofícios e talentos","navegacao"],["conselho","Multiplayer","nauticos"],["cidade","Cidade","nauticos"],["gazeta","Jornal mundial","livro"]
    ];
    const regional = tela.startsWith("mar-");
    const [,titulo,icone] = paginas.find(([id]) => id === tela) || ["",document.querySelector("h1").textContent,"navegacao"];
    const barra = document.createElement("header");
    barra.id = "ponte";
    barra.innerHTML = `
        <a class="retorno" href="${regional ? "aventura" : "lobby"}.html" aria-label="${regional ? "Voltar ao atlas" : "Voltar ao lobby"}" title="${regional ? "Atlas" : "Lobby"}">‹</a>
        <i class="saque" data-tipo="${icone}"></i><strong></strong>
        <nav aria-label="Destinos rápidos">${[["ilha","Explorar ilha"],["aventura","Atlas"],["navio","Navio"],["inventario","Inventário"]].map(([id,nome]) => `<a href="${id}.html" ${id === tela || (regional && id==="aventura") ? 'aria-current="page"' : ''}>${nome}</a>`).join("")}</nav>
        <a class="jogador" href="perfil.html"><img alt=""><span></span></a>
        <button aria-label="Menu do jogo" aria-haspopup="dialog"><svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor"><path d="M1 3h22v3H1zm0 7h22v3H1zm0 7h22v3H1z"/></svg></button>`;
    barra.querySelector("strong").textContent = titulo;
    document.body.prepend(barra);
    const p = JSON.parse(localStorage.getItem("ultimoPersonagem") || "null");
    const perfil = barra.querySelector(".jogador");
    perfil.querySelector("img").src = p?.imagemPersonagem || p?.imagem || "assets/img/porto/capitao.webp";
    perfil.querySelector("span").textContent = p?.nome || "Perfil";
    const menu = document.createElement("dialog");
    menu.id = "destinos";
    menu.setAttribute("aria-label", "Menu do jogo");
    menu.innerHTML = `<header>Navegar<button aria-label="Fechar">×</button></header>
        <nav>${paginas.map(([id,nome,tipo]) => `<a href="${id}.html" ${id === tela ? 'aria-current="page"' : ''}><i class="saque" data-tipo="${tipo}"></i>${nome}</a>`).join("")}</nav>`;
    document.body.append(menu);
    barra.querySelector("button").onclick = () => menu.showModal();
    menu.querySelector("button").onclick = () => menu.close();
    menu.addEventListener("click", e => { if(e.target === menu) menu.close(); });
    window.addEventListener("pageshow", () => menu.close());
    const reduzir = matchMedia("(prefers-reduced-motion: reduce)").matches || localStorage.getItem("porto_movimento") === "nao";
    document.body.classList.toggle("quieto", reduzir);
    if (!reduzir) {
        const poeira = document.createElement("div");
        poeira.className = "fagulhas";
        poeira.setAttribute("aria-hidden","true");
        for(let i=0;i<24;i++){
            const ponto = document.createElement("i");
            ponto.style.left = Math.random()*100+"%";
            ponto.style.animationDelay = -Math.random()*16+"s";
            ponto.style.animationDuration = 8+Math.random()*8+"s";
            poeira.append(ponto);
        }
        document.body.prepend(poeira);
        document.addEventListener("jogo:premio", () => {
            if (document.querySelector(".festa")) return;
            const festa = document.createElement("div");
            festa.className = "festa";
            festa.setAttribute("aria-hidden","true");
            document.body.append(festa);
            for (let i = 0; i < 46; i++) {
                const faixa = document.createElement("i");
                faixa.style.left = Math.random()*100+"%";
                faixa.style.background = ["#ffce5b", "#fff6c2", "#40dfff", "#ff5d39"][i%4];
                faixa.style.animationDelay = Math.random()*.44+"s";
                festa.append(faixa);
            }
            setTimeout(()=>festa.remove(),2300);
        });
        document.addEventListener("pointerdown",e=>{
            if (!e.target.closest("button,a,[role=button]")) return;
            const anel = document.createElement("i");
            anel.className = "toque-ouro";
            anel.style.left = e.clientX+"px";
            anel.style.top = e.clientY+"px";
            document.body.append(anel);
            setTimeout(()=>anel.remove(),450);
        });
    }
})();
