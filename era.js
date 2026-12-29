// Rotinas da campanha. O diário e o equipamento pertencem ao personagem ativo.
window.Era = (() => {
    const ler = (k, v) => { try { return JSON.parse(localStorage.getItem(k)) ?? v; } catch { return v; } };
    const p = ler("ultimoPersonagem", {});
    const nome = p.nome || "";
    const chave = "era_" + nome;
    const mov = !matchMedia("(prefers-reduced-motion:reduce)").matches && localStorage.porto_movimento !== "nao" && localStorage.onda_leve!=="1";
    const org = String(p.organizacao || p.organização || "Piratas");
    const bandeira = /marinha|governo/i.test(org) ? "azul" : /revolu/i.test(org) ? "verde" : /caçador|cacador/i.test(org) ? "roxa" : "vermelha";
    const diario = () => ler(chave, {feitos:[], dominios:{}, notoriedade:0});
    function gravar(d) { if (nome) localStorage.setItem(chave, JSON.stringify(d)); }
    function noticia(titulo, pontos=0, dominio) {
        const d = diario();
        if (dominio) d.dominios[dominio] = p.grupoSocial?.nome || nome;
        d.notoriedade += pontos;
        d.feitos.unshift({titulo, quando:Date.now()});
        d.feitos.length = Math.min(d.feitos.length, 60);
        gravar(d);
    }
    const inventario = () => {const itens=ler("inventario_"+nome,[]);return window.Equipagem?Equipagem.normalizar(itens):itens};
    const raridades = ["Comum","Incomum","Raro","Épico","Lendário"];
    const atributos = {arma:["Ataque",4],roupa:["Defesa",6],acessorio:["Vitalidade",5],reliquia:["Energia",5],naval:["Velocidade",7]};
    function poder(item,slot) {
        return item && item.durabilidade!==0 && atributos[slot] ? Math.max(1,raridades.indexOf(item.raridade)+1)*atributos[slot][1]+(item.encanto||0)*3+(item.oficio&&p.profissao===item.oficio?8:0) : 0;
    }
    function aurora(itens=inventario()) {
        return new Set(itens.filter(i=>i.equipado&&i.conjunto==="Aurora"&&i.durabilidade!==0).map(i=>i.equipado)).size;
    }
    function bonus(slot) {
        const itens=inventario();
        const valor=poder(itens.find(i=>i.equipado===slot),slot);
        return valor+((slot==='arma'||slot==='roupa')&&aurora(itens)>=2?6:0);
    }
    function recompensa() {
        const progresso = ler("ultimoPersonagem",{}).progressoRpg || {};
        const mundo = ler("rpg_world_"+String(nome).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,""),{});
        return Math.round(diario().notoriedade+Math.max(0,Number(progresso.expTotal)||0)*1000+(mundo.fame||0)*25000);
    }
    const ciclo = () => Math.floor(Date.now()/3600000);
    function evento() {
        const id = ciclo();
        const [titulo,chefe] = [["O despertar do Kraken","kraken"],["Caçada à Serpente","serpente"],["Bloqueio do almirante","almirante"],["Rugido do Rei dos Mares","rei"],["Invasão dos Wotans","wotan"]][id%5];
        const tempo = Math.max(0,Math.ceil(((id+1)*3600000-Date.now())/1000));
        return {id,titulo,chefe,tempo: [Math.floor(tempo/60),tempo%60].map(v=>String(v).padStart(2,"0")).join(":")};
    }
    const escapar = v => String(v ?? "").replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";");
    let somCtx;
    // Efeitos curtos de ruído filtrado e percussão, com o volume do próprio jogo.
    const sons = {corte:[3400,180,.19],especial:[140,5200,.44],defesa:[880,200,.18],cura:[560,1030,.24],impacto:[220,39,.24],raio:[4700,106,.53],equipar:[2400,720,.14],bau:[500,2850,.48],passo:[110,50,.1],voz:[540,290,.115],onda:[680,190,.45],mapa:[1400,430,.2],metal:[1730,420,.16],den:[1150,1390,.22]};
    function som(tipo) {
        try {
            const volume = Math.min(1,Math.max(0,Number(localStorage.onePieceRpgVolumeSfx ?? 70)/100));
            if (!volume || !navigator.userActivation?.hasBeenActive) return;
            const ctx = somCtx ||= new AudioContext();
            if(ctx.state==="suspended") ctx.resume();
            const [a,b,t]=sons[tipo]||sons.metal, inicio=ctx.currentTime;
            const g=ctx.createGain(), f=ctx.createBiquadFilter(), n=ctx.createBufferSource();
            const buf=ctx.createBuffer(1,Math.ceil(t*ctx.sampleRate),ctx.sampleRate);
            const canal=buf.getChannelData(0);
            for(let j=0;j<canal.length;j++) canal[j]=(Math.random()*2-1);
            n.buffer=buf;
            f.type="bandpass"; f.Q.value=1.7;
            f.frequency.setValueAtTime(a,inicio);
            f.frequency.exponentialRampToValueAtTime(b,inicio+t);
            g.gain.setValueAtTime(.0001,inicio);
            g.gain.exponentialRampToValueAtTime(.37*volume,inicio+.012);
            g.gain.exponentialRampToValueAtTime(.0001,inicio+t);
            n.connect(f).connect(g).connect(ctx.destination); n.start();
            if(["den","metal","impacto","defesa","passo","bau","voz"].includes(tipo)){
                const golpe=ctx.createOscillator();
                golpe.frequency.setValueAtTime(a,inicio);
                golpe.frequency.exponentialRampToValueAtTime(b,inicio+t);
                golpe.connect(g);golpe.start();golpe.stop(inicio+t);
            }
        } catch { /* Áudio opcional. */ }
    }
    function navegar(href) {
        if(!mov || document.querySelector(".embarque")) {location.href=href;return;}
        const dicas = ["Equipe uma bússola para navegar mais rápido.","Use Defesa antes do golpe carregado de um chefe.","Encontre a taverna na praça para ouvir os rumores da ilha.","Abra o jornal para acompanhar as disputas de território."];
        const el=document.createElement("aside");
        el.className="embarque";
        el.innerHTML='<section><small>Diário de bordo</small><strong>Içando as velas</strong><i></i><p>'+dicas[Math.floor(Math.random()*dicas.length)]+'</p></section>';
        document.querySelector("dialog[open]")?.close();
        document.body.append(el);
        som("onda");
        setTimeout(()=>location.href=href,440);
        setTimeout(()=>el.remove(),5000);
    }
    const moldes=new WeakMap();
    // As camadas seguem o recorte do capitão padrão. Retratos pessoais recebem medalhões.
    function vestir(alvo, itens){
        const base=alvo.querySelector(":scope > img");
        const anterior=moldes.get(alvo);
        anterior?.disconnect();
        alvo.querySelector(".traje")?.remove();
        if(base?.hidden||!base?.src.endsWith("/porto/capitao.webp")||!itens.length)return;
        const roupa=document.createElement("span");
        roupa.className="traje";
        roupa.setAttribute("aria-hidden","true");
        const cores=["#bedcff","#50fead","#55cfff","#c997ff","#ffd446"];
        for(const i of itens){
            const nivel=Math.max(0,raridades.indexOf(i.raridade));
            const peca=document.createElement("i");
            peca.className="peca";
            peca.dataset.encaixe=i.equipado;
            peca.style.setProperty("--magia",cores[nivel]);
            peca.style.setProperty("--matiz",[210,125,190,256,12][nivel]+"deg");
            roupa.append(peca);
        }
        alvo.insertBefore(roupa,base.nextSibling);
        function ajustar(){
            const w=base.clientWidth,h=base.clientHeight;
            const estilo=getComputedStyle(base);
            const escala=(estilo.objectFit==="contain"?Math.min:Math.max)(w/1064,h/1478);
            const altura=escala*1478,largura=escala*1064;
            roupa.style.width=largura+"px";
            roupa.style.height=altura+"px";
            roupa.style.left=(base.offsetLeft+(w-largura)/2)+"px";
            roupa.style.top=(base.offsetTop+(estilo.objectPosition.endsWith("0%") && !estilo.objectPosition.endsWith("50%")?0:(h-altura)/2))+"px";
        }
        const observe=new ResizeObserver(ajustar);
        observe.observe(base);moldes.set(alvo,observe);ajustar();
    }
    function distintivos(alvo) {
        if(!alvo) return;
        alvo.querySelector(".insignias")?.remove();
        const faixa = document.createElement("div");
        faixa.className="insignias";
        const itens=inventario().filter(i=>Object.hasOwn(atributos,i.equipado)).slice(0,5);
        vestir(alvo,itens);
        for(const i of itens){
            const modelo=document.createElement("template");
            if(window.Bordo)modelo.innerHTML=Bordo.icone(i);
            const icone=modelo.content.firstElementChild||document.createElement("i");
            if(!icone.className){icone.className="saque";icone.dataset.tipo=i.tipo}
            icone.title=i.nome;
            icone.setAttribute("aria-label",i.nome);
            icone.style.setProperty("--brilho",["#deecff","#7bff9d","#53c9ff","#c290ff","#ffde64"][raridades.indexOf(i.raridade)]||"#ffd");
            faixa.append(icone);
        }
        alvo.append(faixa);
    }
    document.addEventListener("click",e=>{
        const b=e.target.closest("a,button");
        if(!b || b.disabled || e.defaultPrevented) return;
        if(b.dataset.rota) return navegar(b.dataset.rota);
        if(b.matches(".ponto-ilha,#aproximar,#afastar,#inverter,.skill-node")) som("mapa");
        if(b.matches("[data-detalhe-equipar],.slot-jogo,.categoria-jogo")) som("equipar");
        if(b.matches(".compra,[data-resgatar],[data-evento]")) som("metal");
        if(b.matches("[href*='den-den']")) som("den");
        if(b.tagName==="A" && b.origin===location.origin && b.pathname.endsWith(".html") &&
           b.pathname!==location.pathname && !b.target && !e.ctrlKey && !e.metaKey && !e.shiftKey && e.button===0 && !b.hasAttribute("download")){
            e.preventDefault();
            navegar(b.href);
        }
    });
    window.addEventListener("pageshow",()=>document.querySelector(".embarque")?.remove());
    document.addEventListener("DOMContentLoaded",()=>{
        document.body.dataset.bandeira=bandeira;
        const perfil=document.querySelector(".cartao-personagem");
        if(perfil) {
            perfil.insertAdjacentHTML("afterbegin",'<div class="procurado">WANTED</div>');
            perfil.insertAdjacentHTML("beforeend",'<div class="premio-cabeca"><small>Recompensa</small><b>฿ '+recompensa().toLocaleString("pt-BR")+'</b><a href="gazeta.html#ranking">Ver classificação ›</a></div>');
            distintivos(document.querySelector("#avatar-perfil"));
        }
        const extra = {loja:["mercado","Mercado dos jogadores"],correio:["den-den","Den Den Mushi"],bando:["guerra","Territórios e guerra"],eventos:["jornal","Jornal mundial"],amigos:["den-den","Den Den Mushi"]}[document.body.dataset.tela];
        if(extra) {
            const a=document.createElement("a");
            a.className="chamada-era";
            a.href="gazeta.html#"+extra[0];
            a.innerHTML='<strong>'+extra[1]+'</strong><span></span>';
            const h=document.querySelector("main header");
            if(h) h.after(a);
            const tick=()=>{const ev=evento();a.lastChild.textContent=extra[0]==="jornal" ? ev.titulo+" · "+ev.tempo+" ›" : "Abrir ›";};
            tick(); if(extra[0]==="jornal") setInterval(tick,1000);
        }
        document.querySelectorAll("[data-rotativo]").forEach(b=>{
            const tick=()=>{b.textContent=evento().titulo+" · "+evento().tempo};
            tick();setInterval(tick,1000);
        });
    });
    return {ler,p,nome,mov,bandeira,org,diario,gravar,noticia,inventario,bonus,poder,aurora,atributos,raridades,recompensa,ciclo,evento,som,navegar,distintivos,escapar};
})();
