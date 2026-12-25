(()=>{
    const $=id=>document.getElementById(id),d=Era.diario();
    const alvo=new URLSearchParams(location.search).get("ilha")||d.ultima;
    const locais=RpgMaresDados.flatMap(m=>m.ilhas.map(i=>({...i,mar:m.nome,ref:m.id+"-"+i.id})));
    const ilha=locais.find(i=>i.ref===alvo)||locais[0];
    const ref=ilha.ref, ordem=locais.indexOf(ilha);
    d.ultima=ref;Era.gravar(d);
    $("regiao").textContent=ilha.mar+" · "+ilha.tipo;
    $("nome-ilha").textContent=ilha.nome;
    $("dialogo").textContent="Toque em um prédio para visitar. Explore também "+ilha.locais.slice(0,2).join(" e ")+".";
    const bioma=/drum|spider|lvneel|punk-hazard|flevance|rusukaina/.test(ref)?"inverno":
        /alabasta|whisky-peak|kano|torino|arlong|sabaody|dressrosa|briss/.test(ref)?"deserto":"cidade";
    $("praca").style.setProperty("--cenario","url(assets/img/era/"+bioma+".webp)");
    const andar=$("andante"),campo=$("praca"), janela=campo.parentNode;
    andar.firstElementChild.src=Era.p.imagemPersonagem||Era.p.imagem||andar.firstElementChild.src;
    campo.style.setProperty("--clima",["none","saturate(.93) hue-rotate(-15deg)","sepia(.25)","hue-rotate(12deg) saturate(1.2)"][ordem%4]);
    function centralizar(){
        janela.scrollLeft=(campo.offsetWidth-janela.clientWidth)/2;
    }
    centralizar();
    let x=50,y=64,sequencia=0;
    const pos={loja:[30,54],forte:[50,42],taverna:[70,55],cais:[50,75]};
    function ir(u,v,local){
        const passo=++sequencia;
        const tempo=Era.mov?Math.max(200,Math.hypot(u-x,v-y)*24):0;
        andar.style.transitionDuration=tempo+"ms";
        x=u;y=v;
        andar.style.left=x+"%";andar.style.top=y+"%";
        Era.som("passo");
        if(local) setTimeout(()=>{if(sequencia===passo) visitar(local)},tempo);
    }
    function visitar(local){
        Era.som("voz");
        if(local==="cais"){Era.navegar("mundo.html");return}
        const mercado=local==="loja", forte=local==="forte";
        const rumo=ilha.locais[ordem%ilha.locais.length]||ilha.nome;
        const cidade=Era.diario();
        if(!cidade.visitas?.includes(ref+local)){
            cidade.visitas=[...(cidade.visitas||[]),ref+local];Era.gravar(cidade);
            Era.noticia("Visitou "+({loja:"o mercado",forte:"a fortaleza",taverna:"a taverna"})[local]+" de "+ilha.nome+".",5000);
        }
        $("fala").firstElementChild.dataset.arte=forte?"almirante":"moça";
        $("quem").textContent=forte?"Silas · Almirante":mercado?"Rita · Mercadora":"Lia · Taberneira";
        $("lugar").textContent=forte?"O controle de "+ilha.nome:mercado?"Provisões para a viagem":"Rumores de "+rumo;
        $("dialogo").textContent=forte?"A fortaleza protege este porto. Vença o duelo ou lute por uma bandeira na guerra mundial.":
            mercado?"Há mantimentos por Berris na loja. No mercado, as tripulações negociam cargas por dobrões.":
            "Pescadores avistaram uma criatura perto de "+rumo+". Vai aceitar a caçada ou ouvir mais histórias?";
        const escolha=$("escolhas");
        escolha.replaceChildren();
        const links=forte?[["Desafiar","batalha.html?chefe=almirante&rank=B&origem=cidade&ilha="+ref],["Guerra","gazeta.html#guerra"]]:
            mercado?[["Loja","loja.html"],["Mercado","gazeta.html#mercado"]]:
            [["Caçar","batalha.html?chefe="+(ordem%2?"kraken":"serpente")+"&origem=cidade&rank=C"],["Ouvir histórias","gazeta.html"]];
        for(const [label,href] of links){const a=document.createElement("a");a.textContent=label+" ›";a.href=href;escolha.append(a)}
    }
    campo.onclick=e=>{
        const b=e.target.closest("[data-lugar]");
        if(b) return ir(...pos[b.dataset.lugar],b.dataset.lugar);
        const r=campo.getBoundingClientRect();
        const u=(e.clientX-r.left)*100/r.width,v=(e.clientY-r.top)*100/r.height;
        ir(Math.max(28,Math.min(72,u)),Math.max(Math.abs(u-50)*.52+41,Math.min(66,v)));
    };
    document.addEventListener("keydown",e=>{
        if(document.querySelector("dialog[open]")||e.altKey||e.ctrlKey)return;
        const dir={ArrowRight:[6,0],ArrowLeft:[-6,0],ArrowUp:[0,-5],ArrowDown:[0,5]}[e.key];
        if(!dir)return;
        e.preventDefault();
        const nx=Math.max(28,Math.min(72,x+dir[0])),ny=Math.max(42,Math.min(75,y+dir[1]));
        const lugar=Object.keys(pos).find(k=>Math.hypot(nx-pos[k][0],ny-pos[k][1])<4.5);
        ir(nx,ny,lugar);
    });
})();
