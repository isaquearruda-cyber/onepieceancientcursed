// Efeitos por tipo e por técnica aprendida. A tela não altera o registro das habilidades.
window.Duelo=(()=>{
    const busca=new URLSearchParams(location.search);
    const chefes={
        espectro:{nome:"Capitão Sem-Lua",golpe:"Abordagem espectral",hp:810,forca:72,furia:147,desc:"Comandante do navio fantasma"},
        dinossauro:{nome:"Tirano da cratera",golpe:"Rugido jurássico",hp:630,forca:61,furia:141,desc:"Predador de Little Garden"},
        tigre:{nome:"Tigre de presas douradas",golpe:"Salto selvagem",hp:348,forca:41,furia:107,desc:"Fera da floresta"},
        guardiao:{nome:"Guardião de ametista",golpe:"Avalanche de cristal",hp:790,forca:61,furia:172,desc:"Sentinela das ruínas"},
        rei:{nome:"Rei dos Mares",golpe:"Mandíbula do abismo",hp:960,forca:88,furia:180,desc:"Soberano do Calm Belt"},
        tritao:{nome:"Homem-peixe do recife",golpe:"Onda cortante",hp:380,forca:45,furia:124,desc:"Karatê das marés"},
        wotan:{nome:"Wotan da fossa",golpe:"Punho de gigante",hp:680,forca:66,furia:145,desc:"Gigante das profundezas"},
        sereiano:{nome:"Sereiano da corrente",golpe:"Lança de espuma",hp:410,forca:54,furia:120,desc:"Guarda da costa"},
        kraken:{nome:"Kraken Abissal",golpe:"Redemoinho",hp:480,forca:43,furia:138,desc:"Rei das profundezas"},
        serpente:{nome:"Serpente de coral",golpe:"Presa venenosa",hp:340,forca:41,furia:114,desc:"Predadora das correntes"},
        almirante:{nome:"Almirante Silas",golpe:"Barragem de aço",hp:450,forca:48,furia:140,desc:"Comandante do cerco"}
    };
    const slug=busca.get("chefe");
    const chefe=Object.hasOwn(chefes,slug)?chefes[slug]:null;
    const obra=Era.ler('desafio_'+Era.nome,null);
    if(chefe&&obra&&String(obra.id)===busca.get("obra")){
        chefe.nome=obra.nome;chefe.desc=obra.descricao;
    }
    const titulo=["Pulso vital","Haki do armamento","Passo relâmpago","Muralha de ferro","Haki da observação","Haki do rei"];
    let fase=1;
    if(chefe){
        const retrato=document.querySelector("#enemy-card .fighter-portrait");
        retrato.innerHTML='<i class="figura" data-arte="'+slug+'"></i>';
    }
    const menu=document.createElement("select");
    menu.id="tecnica";menu.setAttribute("aria-label","Escolha a técnica");
    document.querySelector(".battle-actions").before(menu);
    function preparar(progresso){
        const aprendidas=[...new Set(["0",...progresso.habilidades||[]].map(Number))].filter(n=>Number.isInteger(n)&&n>=0&&n<=300);
        for(const n of aprendidas){
            const grupo=Math.floor((n-1)/50);
            menu.add(new Option(n===0?"Haki · Onda de choque":titulo[grupo]+" · "+((n-1)%50+1),String(n)));
        }
        if(aprendidas.includes(Number(localStorage.getItem("tecnica_"+Era.nome)))) menu.value=localStorage.getItem("tecnica_"+Era.nome)||"0";
        if(Bordo.estado().fruta)menu.add(new Option("Fruta · "+Bordo.estado().fruta,"-1"));
        menu.onchange=()=>{localStorage.setItem("tecnica_"+Era.nome,menu.value);Era.som("mapa")};
        Era.distintivos(document.getElementById("player-portrait"));
    }
    function tecnica(j){
        const id=Number(menu.value),grupo=id===0?5:Math.floor((id-1)/50);
        if(id===-1){
           const s=Bordo.estado(),f=Poderes.ler(s.fruta)||Poderes.dados[0];
           Poderes.ativar(j,f);
           if(s.ramo===2)j.defendendo=true;
           if(s.ramo===1)j.playerHp=Math.min(j.playerMaxHp,j.playerHp+30);
           return {nome:f.golpe,poder:(f.poder+Math.min(10,s.maestria||0)*.05+(s.desperta?.55:0))*(s.ramo===0?1.2:1)};
        }
        const bonus=id>0 ? .08+((id-1)%50)*.003 : 0;
        if(grupo===0) j.playerHp=Math.min(j.playerMaxHp,j.playerHp+26);
        if(grupo===2) j.playerEne=Math.min(j.playerMaxEne,j.playerEne+12);
        if(grupo===3||grupo===4)j.defendendo=true;
        const efeito=[" · +26 HP"," · quebra de guarda"," · +12 ENE"," · guarda"," · esquiva",""][grupo];
        return {poder:[1.55,2.03,1.62,1.42,1.51,1.82][grupo]+bonus,nome:menu.selectedOptions[0].textContent+efeito};
    }
    const arena=document.querySelector(".battle-arena");
    function fx(alvo,tipo){
        Era.som(tipo==="especial"?"raio":tipo);
        if(!Era.mov)return;
        const retrato=document.querySelector("#"+alvo+"-card .fighter-portrait");
        const id=Number(menu.value),familia=id===-1?4:id?Math.floor((id-1)/50):5;
        const tela=document.createElement("canvas");
        tela.width=520;tela.height=460;tela.className="golpes";retrato.append(tela);
        const ctx=tela.getContext("2d");
        const forte=tipo==="especial"||tipo==="raio",escudo=["cura","defesa"].includes(tipo);
        const cor=tipo==="raio"?"#ff4e38":escudo?"#58ffcc":forte?["#66ff99","#ff7420","#70eeff","#6ba2ff","#b983ff","#ff3763"][familia]:"#fff7ae";
        if(forte||!escudo) arena.animate([{translate:"0"},{translate:"-"+(forte?7:3)+"px 2px"},{translate:"4px -2px"},{translate:"-2px 1px"},{translate:"0"}],{duration:forte?285:160});
        const inicio=performance.now();
        function quadro(agora){
            const t=Math.max(0,agora-inicio)/(forte?740:490);
            if(t>=1){tela.remove();return}
            ctx.clearRect(0,0,520,460);
            ctx.save();ctx.translate(260,230);ctx.rotate(id*.17+(.75*t));ctx.globalAlpha=Math.min(1,(1-t)*2.4);
            ctx.shadowBlur=14;ctx.shadowColor=cor;ctx.strokeStyle=cor;ctx.lineWidth=4;
            if(forte||escudo){
                const n=escudo?2:3+familia;
                for(let i=0;i<n;i++){
                    ctx.beginPath();ctx.arc(0,0,18+t*(125+i*17),i*1.3,i*1.3+Math.PI*(escudo?2:1.2));ctx.stroke();
                }
            }
            if(!escudo) for(let i=0;i<(forte?7:2);i++){
                ctx.rotate(Math.PI*2/(forte?7:2));ctx.beginPath();ctx.moveTo(0,0);
                for(let j=0;j<8;j++)ctx.lineTo(j*(24+14*t),forte?(Math.random()-.5)*45:j*3);
                ctx.strokeStyle=i%2?"#fff":cor;ctx.stroke();
            }
            ctx.fillStyle=cor;
            for(let i=0;i<28;i++){
                ctx.rotate(2.399);ctx.fillRect(t*(125+i*6),0,25*(1-t),3);
            }
            ctx.restore();requestAnimationFrame(quadro);
        }
        requestAnimationFrame(quadro);
    }
    const nomeFase=(i=fase)=>["Vigia","Fúria","Último fôlego"][i-1];
    function faseAtual(j){
        if(!chefe)return;
        const hp=j.enemyHp/j.enemyMaxHp;
        const nova=hp<=.3?3:hp<=.65?2:1;
        if(j.enemyHp>0 && nova>fase){log(chefe.nome+" entrou em "+nomeFase(nova)+".");fx("enemy","raio")}
        fase=nova;
        const turnoForte=j.turno%3===0;
        const aviso=document.getElementById("enemy-desc");
        aviso.textContent="Fase "+fase+" · "+nomeFase()+(turnoForte?" · "+chefe.golpe+"! Defenda!":"");
        aviso.classList.toggle("perigo",turnoForte);
        document.querySelector("#enemy-card").dataset.fase=fase;
    }

    function ataque(j){
        if(Poderes.ler(Bordo.estado().fruta)?.tipo==='Logia'&&j.turno%2===0&&slug!=='almirante'&&(!chefe||j.turno%3)){
           log("Logia · o golpe sem Haki atravessou você.");return 0
        }
        if(!chefe)return 1;
        faseAtual(j);
        const especial=j.turno%3===0;
        if(especial){
            fx("player","raio");log(chefe.nome+" usou "+chefe.golpe+"!");
            if(slug==="kraken")j.playerEne=Math.max(0,j.playerEne-10);
            if(slug==="serpente"&&!j.defendendo) j.playerHp=Math.max(0,j.playerHp-12);
        }
        return (1+(fase-1)*.23)*(especial?(slug==="almirante"?2.3:1.8):1);
    }
    async function concluir(j){
        const s=Bordo.estado();
        if(s.fruta&&j?.poderUsado===s.fruta&&Poderes.ler(s.fruta)?.alvo===slug){
           Bordo.mudar({prova:s.fruta});log("Prova de despertar concluída.");
        }
        Bordo.mudar({vitorias:s.vitorias+1,materia:s.materia+1,maestria:s.fruta?(s.maestria||0)+1:0,
          procurados:[...new Set([...(s.procurados||[]),slug].filter(Boolean))]});
        if(chefe&&obra&&String(obra.id)===busca.get("obra")){
           try{await Frota.enviar('resgatar',{id:obra.id});log('Prêmio da frota recebido!')}catch(e){log(e.message)}
        }
        if(slug==="espectro"||slug==="guardiao"){
            if(Bordo.ganhar({nome:slug==="espectro"?"Baú do Atol de Vidro":"Baú de Jade",tipo:"tesouros",raridade:"Épico"}))log("Baú épico enviado à mochila.");
        }
        if(slug==="tigre"||slug==="dinossauro"){
            const recursos=s.recursos||{};
            Bordo.mudar({recursos:{...recursos,Carne:(recursos.Carne||0)+3}});
            log("Três porções de carne para a cozinha.");
        }
        const contrato=Era.ciclo();
        if(Number(busca.get("contrato"))===contrato&&s.contrato!==contrato&&["tritao","wotan","sereiano","rei"][contrato%4]===slug){
           const atual=Era.ler("ultimoPersonagem",{}),pr=RpgSistemas.obterProgresso(atual);
           pr.berris+=2000;RpgSistemas.salvarProgresso(atual,pr);Bordo.mudar({contrato});
           log("Caçador · +2.000 Berris pelo procurado desta hora");
        }
        const ilha=busca.get("ilha");
        const local=RpgMaresDados.flatMap(m=>m.ilhas.map(i=>({...i,ref:m.id+"-"+i.id}))).find(i=>i.ref===ilha);
        const guerra=local && slug==="almirante";
        const evento=busca.has("rodada") && chefe && !ilha;
        const online=busca.get("guerra")==="sim";
        const premio=chefe?500000:50000;
        Era.noticia(guerra&&!online?"Conquistou "+local.nome:"Venceu "+(chefe?.nome||"um duelo")+" no mar.",premio,guerra&&!online?ilha:null);
        if(!Frota.inscrito()||!(guerra&&online||evento))return;
        try{
            const conta=await Frota.resultado(guerra?{ilha}:{rodada:busca.get("rodada")});
            log("Registro mundial confirmado · +100 pontos, +40 dobrões e uma carga.");
            if(guerra) Era.noticia(conta.eu.lado+" conquistou "+local.nome+".");
        }catch(e){log("Vitória local salva. Registro mundial pendente de nova disputa. "+e.message)}
    }
    return {chefe,preparar,fx,tecnica,ataque,faseAtual,concluir};
})();
