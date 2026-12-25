// O identificador privado fica neste navegador. Nunca vai para a ficha pública.
window.Frota=(()=>{
    const chave="frota_chave_"+Era.nome;
    const pendente="frota_retirada_"+Era.nome;
    const mercadorias=[["Sabre do coral","armamentos"],["Manto do almirante","vestimentas"],["Baú de âmbar","tesouros"],["Log Pose do explorador","navegacao"],["Anel do redemoinho","equipamentos"]];
    function ativa(){return !!Era.nome && !!localStorage.getItem(chave)}
    async function enviar(acao,args={},segredo=localStorage.getItem(chave)) {
        if(!segredo||!Era.nome) throw Error("Entre na frota com um personagem ativo.");
        const {url,anonKey}=window.SUPABASE_CONFIG||{};
        if(!url || !anonKey)throw Error("Servidor indisponível.");
        let r;
        try {
            r=await fetch(url+"/rest/v1/rpc/mare",{method:"POST",cache:"no-store",signal:AbortSignal.timeout(8000),
                headers:{"Content-Type":"application/json",apikey:anonKey,Authorization:"Bearer "+anonKey},
                body:JSON.stringify({segredo,acao,args})});
        }catch{throw Error("Servidor indisponível. Confira a conexão e tente de novo.")}
        const resposta=await r.json().catch(()=>null);
        if(!r.ok || !resposta) throw Error(resposta?.code==="P0001" ? resposta.message : "A frota está fora do ar. Tente novamente mais tarde.");
        return resposta;
    }
    async function entrar(){
        if(!Era.nome)throw Error("Entre no jogo com seu personagem.");
        if(!ativa()) localStorage.setItem(chave,crypto.randomUUID());
        const r=await enviar("entrar",{nome:Era.nome,bando:Era.p.grupoSocial?.nome||""});
        localStorage.setItem("frota_id_"+Era.nome,r.eu.id);
        return r;
    }
    async function retirar(id){
        if(Era.inventario().length>=120) throw Error("Libere espaço na mochila.");
        const anterior=localStorage.getItem(pendente);
        if(anterior && anterior!==String(id)) throw Error("Conclua a entrega pendente primeiro.");
        localStorage.setItem(pendente,id);
        const r=await enviar(anterior?"recibo":"retirar",{id});
        if(!r.recibo) {
            localStorage.removeItem(pendente);
            throw Error("Entrega não confirmada. Atualize suas cargas.");
        }
        const inv=Era.inventario(), itemId="carga-"+r.recibo.id;
        if(!inv.some(i=>i.id===itemId)){
            const [nome,tipo]=mercadorias[r.recibo.tipo];
            inv.unshift({nome,tipo,id:itemId,quantidade:1,raridade:"Épico",origem:"Mercado da frota",descricao:"Carga resgatada no porto."});
            localStorage.setItem("inventario_"+Era.nome,JSON.stringify(inv));
        }
        localStorage.removeItem(pendente);
        return r;
    }
    async function resultado(dados){
        const r=await enviar("vitoria",dados);
        document.dispatchEvent(new Event("jogo:premio"));
        return r;
    }
    return {ativa,entrar,enviar,retirar,mercadorias,pendente,resultado,inscrito:()=>ativa()&&!!localStorage.getItem("frota_id_"+Era.nome)};
})();
