// Clima sincronizado pelo relógio e pela região, sem bloquear os comandos do navio.
window.Oceano=(()=>{
    const $=id=>document.getElementById(id);
    let cena,barco,efeito,anterior=0,ultimoX,ultimoY,trecho=0,monstro,proximidade,proximo=580;
    const operadores=new Map();
    let enviando=false,combate=null;
    const tempo=$("atmosfera"),ctx=tempo.getContext("2d");
    const vagas=Array.from({length:95},()=>[Math.random(),Math.random(),Math.random()]);
    function atmosfera(ms){
        const w=tempo.clientWidth,h=tempo.clientHeight;
        if(!w||!h)return;
        if(tempo.width!==w || tempo.height!==h){tempo.width=w;tempo.height=h}
        const t=Era.mov?ms/1000:0,hora=Date.now()/60000;
        const dia=(hora%24)/24, noite=(1+Math.cos(dia*Math.PI*2))/2;
        const clima=["Céu limpo","Névoa","Céu limpo","Tempestade"][Math.floor(hora/2)%4];
        const label=(noite>.59?"Noite":noite<.3?"Dia":"Crepúsculo")+" · "+clima;
        if($("clima").textContent!==label)$("clima").textContent=label;
        ctx.clearRect(0,0,w,h);
        ctx.fillStyle="rgba(5,9,48,"+(.39*noite+(clima==="Tempestade"?.16:0))+")";ctx.fillRect(0,0,w,h);
        const vinheta=ctx.createRadialGradient(w*.5,h*.48,Math.min(w,h)*.26,w*.5,h*.48,Math.hypot(w,h)*.57);
        vinheta.addColorStop(0,"#11325300");vinheta.addColorStop(1,"#0315327d");
        ctx.fillStyle=vinheta;ctx.fillRect(0,0,w,h);
        ctx.lineWidth=1.1;
        const cam=cena.cameras.main;
        for(const [a,b,c] of vagas){
            const x=((a*w-cam.scrollX*.55+12*t)%(w+60)+w+60)%(w+60)-30;
            const y=((b*h-cam.scrollY*.55+Math.cos(t+c*8)*3)%h+h)%h;
            ctx.strokeStyle="rgba(166,248,255,"+(.18+.15*Math.sin(t*2+c*20))+")";
            ctx.beginPath();ctx.moveTo(x-12,y);ctx.quadraticCurveTo(x,y-4-c*5,x+14,y);ctx.stroke();
            if(c>.72){
                const s=1.2+2.1*(1+Math.cos(t*2.8+50*a));
                ctx.fillStyle="#fff8cc98";ctx.beginPath();ctx.moveTo(x,y-s*1.6);
                ctx.lineTo(x+s*.23,y-s*.21);ctx.lineTo(x+s,y);ctx.lineTo(x+s*.23,y+s*.21);
                ctx.lineTo(x,y+s*1.6);ctx.lineTo(x-s*.23,y+s*.21);ctx.lineTo(x-s,y);
                ctx.lineTo(x-s*.23,y-s*.21);ctx.closePath();ctx.fill()
            }
            if(clima==="Tempestade"){
                const px=((a*w-t*174)%w+w)%w, py=(b*h+t*720)%h;
                ctx.strokeStyle="rgba(216,240,255,.53)";ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-6,py+22);ctx.stroke();
            }
        }
        if(clima==="Névoa") for(let j=0;j<6;j++){
            const x=((j*.23*w+t*25)%(w*1.5))-w*.25,y=(j*317)%h;
            const grad=ctx.createRadialGradient(x,y,0,x,y,w*.34);
            grad.addColorStop(0,"#caebff55");grad.addColorStop(1,"#caebff00");ctx.fillStyle=grad;ctx.fillRect(0,0,w,h);
        }
        if(clima==="Tempestade"&&Era.mov&&t%11<.26){
            ctx.fillStyle="rgba(219,244,255,"+(.21*(1-t%11/.26))+")";ctx.fillRect(0,0,w,h);
        }
    }
    async function sinal(){
        if(enviando||document.hidden||!Frota.inscrito()||localStorage.getItem("navegar_solo_"+Era.nome))return;
        enviando=true;
        try {
            const lista=await Frota.enviar("posicao",{x:Math.round(barco.x),y:Math.round(barco.y)});
            if(!lista || localStorage.getItem("navegar_solo_"+Era.nome))return;
            $("radar").textContent="Frota · "+(lista.length+1);
            for(const [id,ent] of operadores) if(!lista.some(p=>p.id===id)){ent.destroy();operadores.delete(id)}
            for(const p of lista){
                if(!operadores.has(p.id)){
                    const navio=cena.add.image(0,0,"itens",18).setDisplaySize(75,75).setTint(0x9dffff);
                    const etiqueta=cena.add.text(0,-48,p.nome+" #"+p.id,{fontFamily:"Barlow",fontSize:"17px",color:"#dbffff",backgroundColor:"#092540"}).setOrigin(.5);
                    const outro=cena.add.container(p.x,p.y,[navio,etiqueta]).setDepth(9);
                    navio.setInteractive({useHandCursor:true});
                    navio.on("pointerdown",()=>{if(confirm("Desafiar "+p.nome+" para uma abordagem?"))Era.navegar("governo.html?alvo="+p.id+"#arena")});
                    operadores.set(p.id,outro);
                }
                const alvo=operadores.get(p.id);
                alvo.list[0].setFlipX(alvo.x<p.x);
                cena.tweens.killTweensOf(alvo);
                cena.tweens.add({targets:alvo,x:p.x,y:p.y,duration:Era.mov?890:1});
            }
        }catch{
            $("radar").textContent="Frota offline";
            operadores.forEach(o=>o.destroy());operadores.clear();
        }finally{enviando=false}
    }
    function iniciar(scene,player,imagem,ancorar,anunciar){
        cena=scene;barco=player;ultimoX=player.x;ultimoY=player.y;
        cena.textures.addSpriteSheet("criaturas",imagem,{frameWidth:512,frameHeight:512});
        $("radar").onclick=()=>{
            if(!Frota.inscrito())return Era.navegar("gazeta.html");
            const k="navegar_solo_"+Era.nome;
            if(localStorage.getItem(k)){
                localStorage.removeItem(k);sinal();
            }else{
                localStorage.setItem(k,"sim");$("radar").textContent="Navegar solo";
                Frota.enviar("posicao",{}).catch(()=>{});
                operadores.forEach(o=>o.destroy());operadores.clear();
            }
        };
        $("enfrentar").onclick=()=>{
            if(!monstro||combate)return;
            const tipo=monstro.tipo;
            ancorar();$("encontro").hidden=true;
            combate=CombateNaval.iniciar(cena,barco,monstro,(resultado,nome)=>{
                combate=null;dispensar();ancorar();
                if(resultado==='recuo')return anunciar('Você deixou a área de combate.',false);
                if(resultado==='derrota')return anunciar('Tripulação resgatada. Use K quando o anel amarelo alcançar a borda vermelha.',false);
                const ficha=Era.ler('ultimoPersonagem',{});
                if(ficha.nome!==Era.nome||Bordo.ler())return;
                const s=Bordo.estado(),rank=tipo==='rei'?'B':'C',lingotes=rank==='B'?3:1;
                Bordo.mudar({vitorias:s.vitorias+1,materia:s.materia+lingotes,vitoriasNavais:(s.vitoriasNavais||0)+1});
                Contratos.registrar('luta',rank);
                if(tipo==='rei')Contratos.registrar('rei');
                const recompensas=RpgSistemas.recompensasAtividade('batalha',rank,'diarias');
                RpgSistemas.concluirAtividade(ficha,{tipo:'batalha',titulo:nome,rank,periodo:'diarias',recompensas})
                  .catch(()=>anunciar('Confira o registro da vitória naval no diário.',false));
                Era.som('premio');
                anunciar('Vitória sobre '+nome+' · +'+lingotes+' lingote'+(lingotes===1?'':'s')+' · +'+recompensas.exp+' EXP',true)
            })
        };
        $("por-turnos").onclick=()=>{
            if(!monstro)return;
            Era.navegar("batalha.html?origem=mundo&rank=C&chefe="+monstro.tipo);
        };
        $("desviar").onclick=()=>{dispensar();Era.som("onda")};
        if(!Frota.inscrito())$("radar").textContent="Entrar na frota";
        else if(localStorage.getItem("navegar_solo_"+Era.nome))$("radar").textContent="Navegar solo";
        sinal();setInterval(sinal,1100);
    }
    function dispensar(){
        monstro?.destroy();monstro=null;trecho=0;proximo=500+Math.random()*900;$("encontro").hidden=true;
    }
    function atualizar(ms,delta){
        if(!barco)return;
        if(ms-anterior>(Era.mov?50:700)){atmosfera(ms);anterior=ms}
        if(combate){combate.quadro(delta);return}
        trecho+=Math.hypot(barco.x-ultimoX,barco.y-ultimoY)*(calmo(barco.y)?2.4:1);ultimoX=barco.x;ultimoY=barco.y;
        if(trecho>=proximo&&!monstro && !document.querySelector("dialog[open]")){
            const n=calmo(barco.y)&&Math.random()<.68?5:Math.floor(Math.random()*6);
            const pos=barco.x+(barco.x>4900?-135:135);
            monstro=cena.add.image(pos,barco.y-5,n<2?"criaturas":"abismo",n<2?n:n-2).setDepth(9).setDisplaySize(144,144);
            monstro.tipo=["serpente","kraken","tritao","wotan","sereiano","rei"][n];
            if(Era.mov)cena.tweens.add({targets:monstro,y:monstro.y-10,duration:1170,yoyo:true,repeat:-1});
            $("enfrentar").textContent="Enfrentar "+["serpente","Kraken","homem-peixe","Wotan","sereiano","Rei dos Mares"][n];
            $("encontro").hidden=false;
            Era.som("onda");
        }
        if(monstro&&Math.hypot(barco.x-monstro.x,barco.y-monstro.y)>530) dispensar();
    }
    function porto(item){
        const a=$("atracar");
        const local=item?.tipoInteracao==='local';
        const ref=local?item.ilha:item?.tipoInteracao==='porto'?item.idMundo:null;
        const id=ref?item.idMundo:null;
        if(proximidade===id)return;
        proximidade=id;a.hidden=!ref;
        if(!ref)return;
        const aqui=ref===Rumos.atual();
        a.textContent=(aqui?(local?'Seguir trilha · ':'Desembarcar em '):'Planejar viagem · ')+(local?item.nomeLocal:item.nomePorto)+' ›';
        a.href=Expedicao.rota(ref,item.indice)
    }
    function calmo(y){return Math.abs(y-1140)<=105||Math.abs(y-2290)<=105}
    return {iniciar,atualizar,porto,calmo,lutando:()=>!!combate,impulso:()=>combate?.velocidade()||1,disparar:()=>combate?.disparar()};
})();
