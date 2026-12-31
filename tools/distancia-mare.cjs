// Pré-calcula índices com a malha de repouso. O navegador reutiliza atributos,
// pesos, ossos e materiais do ator próximo, inclusive ao mudar de roupa.
const {MeshoptSimplifier}=require('meshoptimizer'),fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;
require('../assets/characters/mare/elenco.js');
(async()=>{
 await MeshoptSimplifier.ready;
 const todos={};
 for(const [id,d] of Object.entries(MareDados)){
   const bin=Buffer.from(d.bin,'base64');
   let cursor=0,antes=0,depois=0;
   todos[id]=d.partes.map(({n,q,parte})=>{
      const pos=new Float32Array(n*3),normal=new Float32Array(n*3);
      for(let j=0;j<n;j++)for(let a=0;a<3;a++){
         pos[j*3+a]=bin.readInt16LE(cursor+j*18+a*2)/10000;
         normal[j*3+a]=bin.readInt8(cursor+j*18+6+a)/127
      }
      cursor+=n*18;
      const idx=Uint32Array.from(new Uint16Array(bin.buffer,bin.byteOffset+cursor,q));
      cursor+=q*2;antes+=q;
      if(parte===4||q<144){depois+=q;return null}
      const alvo=Math.floor(q*(parte===3?.26:.175)/3)*3;
      const [leve]=MeshoptSimplifier.simplifyWithAttributes(idx,pos,3,normal,3,[.022,.022,.022],null,alvo,.036,['LockBorder']);
      assert(leve.length>0&&leve.length%3===0&&leve.every(i=>i<n));
      depois+=leve.length;
      return leve.length===q?null:[n,q,Buffer.from(Uint16Array.from(leve).buffer).toString('base64')]
   });
   assert.equal(cursor,bin.length);
   console.log(id,antes/3,'→',depois/3,'triângulos');
 }
 fs.writeFileSync('assets/characters/mare/distancia.js','// Gerado por tools/distancia-mare.cjs\nwindow.MareDistancia='+JSON.stringify(todos)+';\n')
})().catch(e=>{console.error(e);process.exitCode=1})
