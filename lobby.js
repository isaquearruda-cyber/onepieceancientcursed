// Controles exclusivos do porto. As rotas e o progresso usam o cliente do jogo.
(() => {
    const porId = id => document.getElementById(id);
    const cais = porId("cais");
    sessionStorage.setItem("rpg_loading_visto", "sim");
    const corpo = document.body;
    window.addEventListener("pageshow", () => cais.classList.remove("partindo"));

    // A expedição em Unity é independente do progresso persistente.
    async function oferecerUnity() {
        const local = ["localhost", "127.0.0.1", "[::1]"].includes(location.hostname);
        const explorar = document.querySelector('#rotas [data-rota="ilha.html"]');
        if (!explorar || !window.Era?.nome || window.Bordo?.ler()) return;
        const destino = new URL(local ? "UnityMare/Builds/Web/" : "unity/", location.href);
        try {
            const versao = await fetch(new URL("Build/Web.loader.js", destino), {method:"HEAD", credentials:"omit"});
            if (!versao.ok || !/javascript/.test(versao.headers.get("content-type") || "")) return;
        } catch { return; }
        const botao = document.createElement("button");
        botao.textContent = local ? "Explorar em Unity · prévia local" : "Explorar em Unity · prévia";
        botao.title = "Abrir a ilha e a linhagem atuais sem salvar progresso";
        botao.addEventListener("click", () => {
            if (Bordo.ler()) return location.assign("navio.html");
            destino.searchParams.set("ilha", Era.diario().ultima || "east-foosha");
            destino.searchParams.set("raca", Linhagens.atual().id);
            if (localStorage.onda_grafico === "0") destino.searchParams.set("leve","1");
            location.assign(destino.href);
        });
        explorar.after(botao);
    }
    oferecerUnity();

    document.addEventListener("click", e => {
        const botao = e.target.closest("button");
        const atual = document.querySelector("dialog[open]");
        if (atual && e.target === atual) {
            const r = atual.getBoundingClientRect();
            if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) atual.close();
        }
        if (!botao) return;
        if (botao.matches("[data-janela],[data-fechar],#botao-registros,#botao-aparencia-lobby,#botao-atualiza-org-lobby,#mais-sistema")) {
            atual?.close();
        }
        if (botao.dataset.janela) porId(botao.dataset.janela).showModal();
    });
    document.addEventListener("keydown", e => {
        if (e.key !== "Escape" || document.querySelector("dialog[open]")) return;
        const fechar = document.querySelector(".login-beta-fechar, .rpg-sistema-fechar, .modal-overlay.ativo .fechar-modal");
        fechar?.click();
    });

    try {
        const mensagens = JSON.parse(localStorage.getItem("rpg_correio") || "[]");
        porId("correio").classList.toggle("pendente", mensagens.some(m => m.anexo && !m.coletado));
    } catch { /* Uma caixa indisponível não bloqueia a navegação. */ }

    const sons = porId("sons-porto");
    sons.value = localStorage.getItem("onePieceRpgVolumeSfx") ?? 70;
    sons.addEventListener("input", () => localStorage.setItem("onePieceRpgVolumeSfx", sons.value));
    porId("preferencias").addEventListener("toggle", () => {
        porId("volume-musica").value = localStorage.getItem("onePieceRpgVolumeMusica") ?? 50;
        sons.value = localStorage.getItem("onePieceRpgVolumeSfx") ?? 70;
    });
    const tela = porId("tela-cheia");
    tela.hidden = !document.fullscreenEnabled;
    document.addEventListener("fullscreenchange", () => {
        tela.textContent = document.fullscreenElement ? "Sair da tela cheia" : "Tela cheia";
    });
    tela.addEventListener("click", async () => {
        try {
            if (document.fullscreenElement) await document.exitFullscreen();
            else await document.documentElement.requestFullscreen();
        } catch { tela.textContent = "Tela cheia indisponível"; }
    });

    const movimento = porId("movimento");
    const preferencia = matchMedia("(prefers-reduced-motion: reduce)");
    const canvas = porId("brisa");
    const ctx = canvas.getContext("2d");
    const baia = canvas.parentNode;
    const heroi = porId("palco-personagem");
    let quadro, ultimo = 0, largura, altura, mar, faixa;
    // A posição dos reflexos segue o corte da pintura de fundo (background-size: cover).
    function dimensionar() {
        largura = canvas.clientWidth;
        altura = canvas.clientHeight;
        const escala = Math.min(devicePixelRatio, 1.5, 1920 / largura);
        canvas.width = Math.round(largura * escala);
        canvas.height = Math.round(altura * escala);
        ctx.setTransform(escala, 0, 0, escala, 0, 0);
        const alturaArte = Math.max(altura, largura * 941 / 1672);
        mar = altura / 2 + alturaArte * .107;
        faixa = alturaArte * .185;
    }
    const reflexos = Array.from({length: 83}, () => ({
        x: .12 + Math.random() * .72,
        y: Math.random(),
        fase: Math.random() * 6.28,
        velocidade: 1.2 + Math.random() * 2.8
    }));
    const faiscas = Array.from({length: 42}, () => ({
        x: Math.random(), y: Math.random(), r: .5 + Math.random() * 1.8,
        velocidade: 9 + Math.random() * 16
    }));
    // Voo em formação. As asas alternam entre batidas curtas e planeio.
    function gaivotas(t) {
        ctx.globalAlpha = .94;
        ctx.fillStyle = "#fffbea";
        const percurso = (t % 28) / 19;
        for (let i = 0; i < 4; i++) {
            const x = largura * (1.07 - percurso * 1.23 + i * .033);
            if (x < -30 || x > largura + 30) continue;
            const y = altura * (.24 + .07 * Math.sin(t * .31) + Math.cos(i * 2) * .035);
            const batida = Math.sin(t * 5.3 + i) * Math.max(0, Math.sin(t * 1.2 + i));
            const asa = -2 + batida * 4;
            const escala = (1.25 - i * .16) * Math.min(1, largura / 900);
            ctx.save();
            ctx.translate(x, y);
            ctx.scale(escala, escala);
            ctx.rotate(.12 * Math.cos(t + i));
            ctx.beginPath();
            ctx.moveTo(-12, asa);
            ctx.quadraticCurveTo(-6, asa - 3, 0, 0);
            ctx.quadraticCurveTo(6, asa - 3, 12, asa);
            ctx.quadraticCurveTo(7, asa - 1, 0, 2);
            ctx.quadraticCurveTo(-6, asa - 1, -12, asa);
            ctx.fill();
            ctx.restore();
        }
    }
    function animar(agora) {
        quadro = requestAnimationFrame(animar);
        if (agora - ultimo < 1000 / 32) return;
        ultimo = agora;
        const t = agora / 1000;
        ctx.clearRect(0, 0, largura, altura);
        gaivotas(t);
        ctx.fillStyle = "#fff9cf";
        for (const p of reflexos) {
            const fase = p.fase + t * p.velocidade;
            const intensidade = Math.pow(Math.max(0, Math.sin(fase)), 4);
            if (intensidade < .05) continue;
            const x = largura * p.x + Math.cos(fase) * 8;
            const y = mar + faixa * p.y + Math.sin(fase) * 2;
            const tamanho = (1 + p.y * 3) * intensidade;
            ctx.globalAlpha = intensidade;
            ctx.beginPath();
            ctx.ellipse(x, y, tamanho * 3, tamanho / 3, -.07, 0, Math.PI * 2);
            ctx.fill();
            if (p.fase > 4) {
                ctx.beginPath();
                ctx.ellipse(x, y, tamanho / 4, tamanho * 2, .1, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        ctx.fillStyle = "#ffe9a2";
        for (const p of faiscas) {
            const x = (p.x * largura + t * p.velocidade) % largura;
            const y = ((p.y * altura + t * p.velocidade * .41) % altura) + Math.sin(t + p.x * 50) * 17;
            ctx.globalAlpha = .42 + .4 * Math.sin(t * 1.6 + p.y * 30);
            ctx.beginPath();
            ctx.arc(x, y, p.r, 0, Math.PI * 2);
            ctx.fill();
        }
    }
    function atualizarMovimento() {
        cancelAnimationFrame(quadro);
        const ativo = movimento.checked;
        corpo.classList.toggle("sem-movimento", !ativo);
        corpo.classList.toggle("movimento-ativo", ativo);
        if (!ativo) {
            moverCamera(0, 0);
            ctx?.clearRect(0, 0, largura, altura);
        } else if (ctx && !document.hidden) {
            dimensionar();
            quadro = requestAnimationFrame(animar);
        }
    }
    function lerPreferencia() {
        const salvo = localStorage.getItem("porto_movimento");
        movimento.checked = salvo === null ? !preferencia.matches : salvo === "sim";
        atualizarMovimento();
    }
    movimento.addEventListener("change", () => {
        localStorage.setItem("porto_movimento", movimento.checked ? "sim" : "nao");
        atualizarMovimento();
    });
    preferencia.addEventListener("change", lerPreferencia);
    document.addEventListener("visibilitychange", atualizarMovimento);
    window.addEventListener("resize", () => { if (ctx && movimento.checked) dimensionar(); });
    function moverCamera(x, y) {
        baia.style.setProperty("--mar-x", (x * -.9) + "vw");
        baia.style.setProperty("--mar-y", (y * -.8) + "vh");
        heroi.style.setProperty("--heroi-x", (x * .6) + "vw");
        heroi.style.setProperty("--heroi-y", (y * .4) + "vh");
    }
    cais.addEventListener("pointermove", e => {
        if (!movimento.checked || e.pointerType !== "mouse") return;
        moverCamera(2 * e.clientX / innerWidth - 1, 2 * e.clientY / innerHeight - 1);
    });
    cais.addEventListener("pointerleave", () => moverCamera(0, 0));
    cais.addEventListener("pointerdown", e => {
        if (!movimento.checked || e.button !== 0) return;
        const onda = document.createElement("i");
        onda.className = "impacto";
        onda.style.left = e.clientX + "px";
        onda.style.top = e.clientY + "px";
        corpo.append(onda);
        setTimeout(() => onda.remove(), 420);
    });
    lerPreferencia();
})();
