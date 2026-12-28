// Substitui apenas a comunicação HTTP. A validação real da revisão ocorre no SQL.
const assert=require('node:assert/strict'),vm=require('node:vm'),fs=require('node:fs');
const src=fs.readFileSync('onda.js','utf8');
const ficha=new Map([['frota_chave_Lia','teste'],['revisao_Lia','8']]);
let rede=false,contagem=0,alterar=false;
function abrir(){
 const ctx={
   AbortSignal,setInterval(){},addEventListener(){},
   localStorage:{getItem:k=>ficha.get(k)??null,setItem:(k,v)=>ficha.set(k,String(v)),removeItem:k=>ficha.delete(k)},
   Era:{nome:'Lia',ler:()=>({nome:'Lia'})},Frota:{inscrito:()=>true},
   SUPABASE_CONFIG:{url:'https://teste.invalid',anonKey:'teste'},
   fetch:async(url,o)=>{
      contagem++;
      const pedido=JSON.parse(o.body);
      assert.equal(pedido.args.revisao,Number(ficha.get('revisao_Lia')));
      if(!rede)throw Error('Desconectado');
      if(alterar)ficha.set('vida_Lia','280');
      return {ok:true,json:async()=>({revisao:pedido.args.revisao+1})}
   }
 };
 ctx.window=ctx;vm.runInNewContext(src,ctx);
 return ctx.Onda
}
(async()=>{
 let onda=abrir();
 ficha.set('vida_Lia','90');await onda.salvar();
 assert.equal(contagem,0);
 ficha.set('sincronizar_Lia','sim');await onda.salvar();
 assert.equal(onda.pendencia(),true);
 onda=abrir();rede=true;await onda.salvar();
 assert.equal(ficha.get('revisao_Lia'),'9');assert.equal(onda.pendencia(),false);
 ficha.set('vida_Lia','200');alterar=true;await onda.salvar();
 assert.equal(onda.pendencia(),true);alterar=false;
 await abrir().salvar();assert.equal(onda.pendencia(),false);
 ficha.set('envio_pendente_Lia','8');const antes=contagem;
 await abrir().salvar();assert.equal(contagem,antes);
 console.log('Nuvem respeitou a ativação, retomou o envio e preservou alterações e revisões concorrentes.')
})().catch(e=>{console.error(e);process.exitCode=1});
