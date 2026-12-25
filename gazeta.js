(()=>{
    const $=id=>document.getElementById(id), html=Era.escapar;
    const ilhas=RpgMaresDados.flatMap(m=>m.ilhas.map(i=>({nome:i.nome,id:m.id+"-"+i.id,mar:m.nome})));
    const porId=id=>ilhas.find(i=>i.id===id);
    let dados=null, ocupada=false, rodada;
    const hora=x=>new Date(x).toLocaleString("pt-BR",{day:"2-digit",month:"short",hour:"2-digit",minute:"2-digit"});
    const editoria=()=>location.hash.slice(1)||"jornal";
    function manchete(){
        const ev=Era.evento();
        $("rel").textContent=ev.tempo;
        $("manchete").textContent=ev.titulo;
        $("desafiar").href="batalha.html?origem=gazeta&rank=B&chefe="+ev.chefe+"&rodada="+ev.id;
        const creditado=dados?.rodada===ev.id && dados.venceu;
        $("participantes").textContent=creditado?"Vitória registrada nesta rodada":dados?"Vitórias mundiais nesta hora · "+dados.vencedores:"Nova caçada a cada hora";
        $("desafiar").textContent=creditado?"Treinar de novo ›":"Desafiar chefe ›";
        $("frente").lastElementChild.dataset.arte=ev.chefe;
        if(rodada && rodada!==ev.id && dados) atualizar("painel");
        rodada=ev.id;
    }
    function noticias(lista=[],vazio="Nenhuma notícia por enquanto.") {
        return lista?.length ? lista.map(n=>'<article><small>'+hora(n.quando)+'</small><strong>'+html(n.texto||n.titulo)+'</strong></article>').join("") : '<p>'+vazio+'</p>';
    }
    function ranking(lista,bandos){
        return lista?.map((p,i)=>`<article><b>#${i+1}</b><span>${html(bandos?p.bando:p.nome)} ${bandos?"":"· Nº "+p.id}<small>${html(p.lado||p.bando||"")}</small></span><strong>${p.pontos} pts</strong></article>`).join("") || "<p>Sem pontuações registradas.</p>";
    }
    function lote(i){
        const [nome,tipo]=Frota.mercadorias[i.tipo];
        const eu=i.dono===dados.eu.id;
        return `<article class="lote"><i class="saque" data-tipo="${tipo}"></i><span>${nome}<small>${eu?"Sua carga":"Capitão nº "+i.dono} · Épico</small></span>
            ${i.preco?`<b>${i.preco} dobrões</b><button data-comando="${eu?"cancelar":"comprar"}" data-id="${i.id}">${eu?"Cancelar":"Comprar"}</button>`:
            `<button data-comando="retirar" data-id="${i.id}">Mochila</button><form data-venda="${i.id}"><input type="number" min="1" max="10000" value="40" aria-label="Preço em dobrões" required><button type="submit">Vender</button></form>`}</article>`;
    }
    function desenhar(){
        const aba=editoria(), ativo=!!dados, eu=dados?.eu||{};
        $("frente").hidden=aba!=="jornal";
        $("entrar").textContent=ativo?"Atualizar":Frota.inscrito()?"Reconectar":"Entrar na frota";
        $("estado").textContent=ativo ? eu.nome+" · Nº "+eu.id+" · "+eu.saldo+" dobrões" : "Campanha individual";
        if(ativo) $("publico").textContent=(eu.lado||"Sem bandeira")+" · "+eu.pontos+" pontos · Conta deste navegador";
        document.querySelectorAll("#editorias a").forEach(a=>a.setAttribute("aria-current",a.hash==="#"+aba?"page":"false"));
        let corpo="";
        const local=Era.diario();
        const entrar='<p>Entre na frota acima para consultar os registros online.</p>';
        if(aba==="ranking"){
            corpo=`<div class="colunas"><section><h2>Capitães</h2>${ativo?ranking(dados.ranking):entrar}</section><section><h2>Bandos</h2>${ativo?ranking(dados.bandos,true):entrar}<p>Ganhe 100 pontos ao conquistar um porto ou vencer o evento da hora. O placar do bando soma os pontos dos tripulantes.</p></section></div>`;
        }else if(aba==="guerra"){
            const portos=dados?.portos||[];
            const bloco=lado=>`<article><b>${lado}</b><strong>${portos.filter(p=>p.lado===lado).length} ${portos.filter(p=>p.lado===lado).length===1?"porto":"portos"}</strong>${eu.lado?"":`<button data-comando="lado" data-lado="${lado}">Jurar bandeira</button>`}</article>`;
            corpo=`<section><h2>Guerra pelos mares</h2>${ativo?`<p>${eu.lado?"Vitória em combate vale o domínio do porto. Trégua de 3 minutos após a conquista.":"O juramento é permanente para este capitão e vale apenas para a guerra."}</p><div class="colunas">${bloco("Piratas")}${bloco("Marinha")}</div>`:entrar}<h3>Territórios · ${ativo?"Mundo":"Campanha individual"}</h3>
            <div class="grade-ilhas">${ilhas.map(i=>{
                const porto=portos.find(p=>p.codigo===i.id);
                const dono=ativo?porto?.lado:local.dominios[i.id];
                const trégua=porto&&Date.now()-new Date(porto.quando).getTime()<180000;
                const ataca=ativo?eu.lado && eu.lado!==dono && !trégua : !dono;
                return `<article><span><small>${html(i.mar)}</small>${html(i.nome)}<b>${html(dono||"Neutro")}</b></span>
                ${ataca?`<a href="batalha.html?rank=B&origem=gazeta&chefe=almirante&ilha=${i.id}${ativo?"&guerra=sim":""}">Disputar ›</a>`:trégua?"Trégua":`<a href="mundo.html?destino=${i.id}">Visitar ›</a>`}</article>`;
            }).join("")}</div></section>`;
        }else if(aba==="mercado"){
            const ofertas=dados?.ofertas||[], proprias=ofertas.filter(i=>i.dono===eu.id), venda=ofertas.filter(i=>i.dono!==eu.id);
            const pendente=Number(localStorage.getItem(Frota.pendente));
            corpo=`<section><h2>Mercado da frota</h2><p>Negocie cargas com outros jogadores usando dobrões. Receba uma carga a cada 24 horas ou vença uma disputa. O envio à mochila encerra a negociação do item.</p>${ativo?`<button class="primary" data-comando="coletar" ${eu.coletar?"":"disabled"}>${eu.coletar?"Receber suprimento":"Suprimento recebido"}</button>
            ${pendente?`<button data-id="${pendente}" data-comando="retirar">Recuperar entrega</button>`:""}<h3>Suas cargas</h3>${proprias.map(lote).join("")||"<p>Porão vazio.</p>"}<h3>À venda</h3>${venda.map(lote).join("")||"<p>Nenhuma oferta aberta.</p>"}`:entrar}</section>`;
        }else if(aba==="den-den"){
            corpo=`<div class="colunas"><section class="den"><img src="assets/img/era/mensageiro.webp" alt=""><h2>Den Den Mushi</h2>${ativo?`<form id="carta"><label>Número do capitão<input name="destino" type="number" min="1" list="contatos" required></label><datalist id="contatos">${dados.ranking.filter(p=>p.id!==eu.id).map(p=>`<option value="${p.id}">${html(p.nome)}</option>`).join("")}</datalist><textarea aria-label="Mensagem" placeholder="Escreva sua mensagem" name="texto" maxlength="400" required></textarea><button type="submit">Enviar</button></form>`:entrar}</section>
            <section><h2>Conversas</h2>${dados?.mensagens?.map(m=>`<article><span><small>${m.origem===eu.id?"Para "+html(m.receptor)+" #"+m.destino:html(m.autor)+" #"+m.origem} · ${hora(m.quando)}</small>${html(m.texto)}</span><button data-responder="${m.origem===eu.id?m.destino:m.origem}">Responder</button></article>`).join("")||"<p>Nenhuma mensagem.</p>"}</section></div>`;
        }else {
            const jornal=(dados?.jornal||[]).map(n=>({...n,texto:n.texto.replace(/\b[\w]+-[\w-]+/g,id=>porId(id)?.nome||id)}));
            corpo=`<div class="colunas"><section><h2>Notícias dos mares</h2>${ativo?noticias(jornal):entrar}</section><section><h2>Diário do capitão</h2>${noticias(local.feitos.slice(0,14),"Explore o mundo para registrar suas primeiras aventuras.")}</section></div>`;
        }
        $("edicao").innerHTML=corpo;
        manchete();
    }
    async function atualizar(acao,args={},auto=false){
        if(ocupada)return;
        ocupada=true;$("entrar").disabled=true;
        const aba=editoria(),antes=dados;
        if(!auto) $("resposta").textContent="Consultando a frota…";
        try{
            const novo=acao==="entrar"?await Frota.entrar():acao==="retirar"?await Frota.retirar(args.id):await Frota.enviar(acao,args);
            if(auto && (document.activeElement?.closest("form")||$("carta")?.texto.value || aba!==editoria()))return;
            dados=novo;
            if(antes && novo.mensagens?.[0]?.id!==antes.mensagens?.[0]?.id) Era.som("den");
            desenhar();
            $("resposta").textContent=({comprar:"Compra concluída. A carga está no seu porão.",retirar:"Item enviado à mochila.",vender:"Oferta publicada.",enviar:"Mensagem enviada."})[acao]||"";
        }catch(e){
            $("resposta").textContent=e.message;
            if(!dados) $("estado").textContent="Frota indisponível · campanha individual";
        }
        finally{ocupada=false;$("entrar").disabled=false;}
    }
    $("entrar").onclick=()=>atualizar("entrar");
    $("edicao").onclick=e=>{
        const b=e.target.closest("button");if(!b||ocupada)return;
        const {comando,lado,id,responder}=b.dataset;
        if(responder){$("carta").destino.value=responder;$("carta").texto.focus();return}
        if(!comando)return;
        const item=dados.ofertas?.find(i=>i.id===Number(id));
        if(comando==="comprar" && !confirm("Pagar "+item.preco+" dobrões por esta carga?"))return;
        if(comando==="retirar" && !confirm("Enviar para a mochila deste navegador? A carga sairá do mercado."))return;
        if(lado && !confirm("Lutar por "+lado+" nesta conta? A escolha é permanente."))return;
        atualizar(comando,{id,lado,dono:item?.dono,preco:item?.preco});
    };
    $("edicao").onsubmit=e=>{
        e.preventDefault();
        const form=e.target;
        if(form.id==="carta")atualizar("enviar",Object.fromEntries(new FormData(form)));
        else atualizar("vender",{id:form.dataset.venda,preco:form.querySelector("input").value});
    };
    addEventListener("hashchange",()=>{desenhar();$("resposta").textContent="";});
    desenhar();setInterval(manchete,1000);
    if(Frota.inscrito())atualizar("entrar");
    setInterval(()=>{if(!document.hidden && dados && editoria()!=="mercado")atualizar("painel",{},true)},15000);
})();
