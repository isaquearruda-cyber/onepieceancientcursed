(()=>{
    const $=id=>document.getElementById(id),d=Era.diario();
    const alvo=new URLSearchParams(location.search).get("ilha")||d.ultima;
    if(alvo&&alvo!==(d.ultima||'east-foosha')&&Object.hasOwn(Portos,alvo)){
       location.replace('navio.html?para='+encodeURIComponent(alvo));return
    }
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
    andar.innerHTML=Bordo.avatar();
    const especial=({"novo-zou":0,"paraiso-little-garden":1,"red-mariejois":2,"calm-ninho-reis":3})[ref];
    const selvagem=especial!==undefined||/ohara|flevance|thriller|birka|rusukaina|canal-|reverse-red/.test(ref);
    if(especial!==undefined)campo.dataset.terra=especial;
    if(selvagem){
       const placas=campo.querySelectorAll("[data-lugar]");
       ilha.locais.slice(0,3).forEach((t,i)=>{placas[i].lastChild.textContent=t;placas[i].firstChild.dataset.tipo=["navegacao","especiais","tesouros"][i]});
       $("quem").textContent=ilha.tipo;$("lugar").textContent=ilha.nome;
       $("dialogo").textContent=["Zunesha caminha pelo oceano. Suba pela perna para alcançar Mokomo.","Pegadas de brontossauros cortam a mata. Dois gigantes duelam sob o vulcão.","Do alto do continente vermelho, avistam-se os dois lados da Grand Line.","Nenhum vento. Há algo enorme sob o casco."][especial]||"Investigue os vestígios desta região.";
    }
    $("escolhas").innerHTML='<a href="ilha.html">Ilha 3D ›</a><a href="aventuras.html">Explorar ›</a><a href="navio.html">Meu navio ›</a>';
    if(!Bordo.ler()&&!d.descobertas?.includes(ref)){
      d.descobertas=[...(d.descobertas||[]),ref];Era.gravar(d);
      Bordo.cena("Descoberta · "+ilha.mar,ilha.nome,ilha.tipo,especial);
    }
    campo.style.setProperty("--clima",["none","saturate(.93) hue-rotate(-15deg)","sepia(.25)","hue-rotate(12deg) saturate(1.2)"][ordem%4]);
    if(Era.mov&&localStorage.onda_leve!=='1'&&(bioma==='inverno'||especial===1)){
       const particulas=document.createElement('div');
       particulas.className=especial===1?'cinzas-ilha':'neve-ilha';particulas.ariaHidden='true';
       for(let i=0;i<46;i++){
          const m=document.createElement('i');m.style.cssText='left:'+Math.random()*99+'%;animation-delay:-'+Math.random()*9+'s;animation-duration:'+(3+Math.random()*6)+'s';particulas.append(m)
       }
       campo.append(particulas)
    }
    const hoje=Math.floor(Date.now()/86400000),tesouro=ref+'-'+hoje;
    if(!(Bordo.estado().achados||[]).includes(tesouro)){
       const pista=document.createElement('button');pista.className='brilho-ilha';pista.setAttribute('aria-label','Investigar brilho na praia');
       pista.style.left=(14+(ordem*17+hoje)%70)+'%';pista.style.top=(80+(ordem*3)%9)+'%';pista.textContent='✧';campo.append(pista);
       pista.onclick=e=>{
         e.stopPropagation();const s=Bordo.estado();
         if((s.achados||[]).includes(tesouro))return;
         Bordo.mudar({achados:[...(s.achados||[]).filter(x=>x.endsWith('-'+hoje)),tesouro],materia:s.materia+1});
         pista.remove();Bordo.cena('Achado na areia','Peça de naufrágio','Você recuperou um lingote. O próximo brilho surge amanhã.');
       }
    }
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
        andar.classList.toggle("esquerda",u<x);andar.classList.add("andando");
        setTimeout(()=>{if(sequencia===passo)andar.classList.remove("andando")},tempo);
        x=u;y=v;
        andar.style.left=x+"%";andar.style.top=y+"%";
        Era.som("passo");
        if(local) setTimeout(()=>{if(sequencia===passo) visitar(local)},tempo);
    }
    function visitar(local){
        Era.som("voz");
        if(local==="cais"){Era.navegar("mundo.html");return}
        if(selvagem){
            if(especial===1&&local==='loja')Contratos.registrar('cauda');
            if(especial===0&&local==='loja')Contratos.registrar('baleia');
            const i=["loja","forte","taverna"].indexOf(local);
            $("lugar").textContent=ilha.locais[i];
            $("dialogo").textContent=especial===1?["Siga a trilha sem assustar a manada.","A erupção revelou minério para a forja.","O duelo dos gigantes abalou a floresta."][i]:especial===0?["A mata guarda um mapa perdido.","Os minks protegem sua cidade sobre o elefante.","A água sobe pela tromba. Segure firme!"][i]:"Pistas levam a uma nova expedição.";
            $("escolhas").innerHTML='<a href="aventuras.html?local='+[1,0,3][i]+'">Investigar ›</a>';
            return;
        }
        if(ref==='east-foosha'&&local==='taverna')Contratos.registrar('taverna');
        if(ref==='east-shells'&&local==='loja')Contratos.registrar('mercado');
        const mercado=local==="loja", forte=local==="forte";
        document.dispatchEvent(new CustomEvent('ilha:interior',{detail:mercado?2:forte?1:0}));
        campo.classList.add('dentro');ir(50,83);const voltar=document.createElement('button');voltar.className='voltar-praca';voltar.textContent='‹ Praça';voltar.onclick=e=>{
           e.stopPropagation();campo.classList.remove('interior','dentro');document.dispatchEvent(new Event('ilha:praca'));voltar.remove();ir(50,64);
           $("lugar").textContent=ilha.nome;$("dialogo").textContent="Escolha o próximo local.";
        };
        campo.querySelector('.voltar-praca')?.remove();campo.append(voltar);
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
            [["Explorar","aventuras.html"],["Caçar","batalha.html?chefe="+(["tritao","wotan","sereiano"][ordem%3])+"&origem=cidade&rank=C"],["Ouvir histórias","gazeta.html"]];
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
        ir(nx,ny,campo.classList.contains('dentro')?null:lugar);
    });
})();
