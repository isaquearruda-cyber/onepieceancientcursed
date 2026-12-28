// Os eventos em tempo real pedem uma nova leitura. Saldos e golpes vêm apenas da função SQL.
window.Onda=(()=>{
 const nome=Era.nome,id='frota_id_'+nome,chave='frota_chave_'+nome,rev='revisao_'+nome,otp='sincronizar_'+nome;
 const normal=nome.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 const chaves={aceitas:'rpg_missoes_aceitas_'+normal,mochila:'inventario_'+nome,aventura:'aventura_'+nome,diario:'era_'+nome,vida:'vida_'+nome,progresso:'rpg_progresso_'+normal,mundo:'rpg_world_'+normal,rumo:'rpg_viagem_atual_'+nome,barco:'rpg_barco_rank_'+nome};
 async function pedir(acao,args={},segredo=localStorage.getItem(chave),final=false,funcao="onda"){
    if(!segredo||!nome)throw Error("Entre na frota primeiro.");
    const {url,anonKey}=window.SUPABASE_CONFIG;
    const r=await fetch(url+'/rest/v1/rpc/'+funcao,{method:"POST",headers:{'Content-Type':'application/json',apikey:anonKey,Authorization:'Bearer '+anonKey},body:JSON.stringify({segredo,acao,args}),keepalive:final,signal:AbortSignal.timeout(12000)});
    const d=await r.json();
    if(!r.ok||!d)throw Error(d?.code==='P0001'?d.message:'Não foi possível confirmar a ação. Atualize a tela.');
    return d;
 }
 function ouvir(fn){
   let sock,batida,timer,n=0,parado=false;
   function conectar(){
     if(parado)return;
     const {url,anonKey}=SUPABASE_CONFIG;
     const s=sock=new WebSocket(url.replace(/^https:/,'wss:')+'/realtime/v1/websocket?apikey='+encodeURIComponent(anonKey)+'&vsn=1.0.0');
     const enviar=(topic,event,payload)=>s.send(JSON.stringify({topic,event,payload,ref:String(++n)}));
     s.onopen=()=>{enviar('realtime:grand-line','phx_join',{config:{broadcast:{ack:false,self:false},presence:{enabled:false},postgres_changes:[],private:false}});batida=setInterval(()=>{if(s.readyState===1)enviar('phoenix','heartbeat',{})},24000)};
     s.onmessage=e=>{try{const msg=JSON.parse(e.data);if(msg.event==='broadcast'&&msg.payload.event==='atualizar')fn()}catch{}};
     s.onclose=()=>{clearInterval(batida);if(!parado)timer=setTimeout(conectar,6000)};
   }
   conectar();return ()=>{parado=true;clearTimeout(timer);clearInterval(batida);sock?.close()};
 }
 const dados=()=>Object.fromEntries(Object.entries(chaves).map(([a,c])=>[a,localStorage.getItem(c)]));
 // Manter apenas a revisão pendente. A ficha já existe no armazenamento local.
 const pendente='envio_pendente_'+nome;
 let envio=null,anterior=JSON.stringify(dados()),erro='';
 async function salvar(manual=false,final=false){
    if(!Frota.inscrito()||(!manual&&!localStorage.getItem(otp))||nome!==Era.ler('ultimoPersonagem',{}).nome)return;
    if(envio){
       if(!manual)return;
       await envio
    }
    const pacote=dados(),str=JSON.stringify(pacote),revisao=Number(localStorage.getItem(rev)||0);
    const fila=localStorage.getItem(pendente);
    if(!manual&&anterior===str&&fila===null)return;
    if(fila!==null&&Number(fila)!==revisao){
       erro='O salvamento mudou em outra sessão. Confira a versão na Nuvem.';
       if(manual)throw Error(erro);
       return
    }
    if(localStorage.getItem(otp))localStorage.setItem(pendente,revisao);
    const sessao=localStorage.getItem(chave);
    envio=pedir('salvar',{dados:pacote,revisao},sessao,final&&str.length<36000);
    try{
      const r=await envio;
      if(localStorage.getItem(chave)!==sessao||Number(localStorage.getItem(rev)||0)!==revisao)return;
      anterior=str;localStorage.setItem(rev,r.revisao);localStorage.setItem(otp,'sim');erro='';
      if(str===JSON.stringify(dados()))localStorage.removeItem(pendente);
      else localStorage.setItem(pendente,r.revisao)
    }catch(e){erro=e.message;if(manual)throw e}
    finally{envio=null}
 }
 function aplicar(r){
   if(!r.dados)throw Error("Nenhum salvamento nesta versão.");
   if(Bordo.ler())throw Error('Aguarde o fim da viagem.');
   localStorage.setItem("reserva_"+nome,JSON.stringify(dados()));
   for(const [k,c] of Object.entries(chaves)){
     if(typeof r.dados[k]==='string')localStorage.setItem(c,r.dados[k]);else localStorage.removeItem(c);
   }
   const ativo=Era.ler('ultimoPersonagem',{});ativo.progressoRpg=Era.ler(chaves.progresso,ativo.progressoRpg||{});
   localStorage.setItem('ultimoPersonagem',JSON.stringify(ativo));
   if(r.credencial){localStorage.setItem(id,r.id);localStorage.setItem(chave,r.credencial)}
   localStorage.removeItem(pendente);localStorage.setItem(rev,r.revisao);localStorage.setItem(otp,'sim');anterior=JSON.stringify(dados());location.reload();
 }
 if(nome){
   setInterval(()=>{if(!document.hidden)salvar()},12000);
   addEventListener('online',()=>salvar());
   addEventListener('load',()=>addEventListener('pagehide',()=>salvar(false,true)),{once:true});
 }
 return {pedir,extra:(acao,args)=>pedir(acao,args,undefined,false,"horizonte"),ouvir,salvar,aplicar,rev,otp,pendencia:()=>localStorage.getItem(pendente)!==null,erro:()=>erro};
})();
