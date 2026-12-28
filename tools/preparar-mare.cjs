// Converte os GLBs de Jogo.blend em buffers clássicos. Funciona offline e em file://.
const fs=require('node:fs'),assert=require('node:assert/strict');
global.THREE=require('../assets/vendor/three.min.js');
async function preparar(){
 const {GLTFLoader}=await import('../assets/vendor/three-r160/loaders/GLTFLoader.js');
 const catalogo={};
 for(const id of ['kael','atlas','rio']){
   const data=fs.readFileSync('Estudio-Mare/Anime/'+id+'-anime.glb');
   const {scene}=await new GLTFLoader().parseAsync(data.buffer.slice(data.byteOffset,data.byteOffset+data.byteLength),'');
   scene.updateMatrixWorld(true);
   const partes=[],blocos=[];
   let ossos;
   scene.traverse(n=>{
     if(!n.isSkinnedMesh)return;
     assert(n.matrixWorld.equals(new THREE.Matrix4()));
     const rig=n.skeleton.bones;
     const ref=rig.map(b=>[b.name,rig.indexOf(b.parent),...b.getWorldPosition(new THREE.Vector3()).toArray().map(v=>+v.toFixed(5))]);
     ossos??=ref;
     assert.deepEqual(ossos,ref);
     const {position:p,normal,skinIndex:j,skinWeight:w}=n.geometry.attributes;
     const indices=n.geometry.index;
     assert(p.count<65536&&indices.count%3===0);
     const buf=Buffer.alloc(p.count*18+indices.count*2);
     for(let i=0;i<p.count;i++){
       const k=18*i;
       for(let a=0;a<3;a++){
         buf.writeInt16LE(Math.round(p.getComponent(i,a)*10000),k+2*a);
         buf.writeInt8(Math.round(normal.getComponent(i,a)*127),k+6+a);
       }
       for(let a=0;a<4;a++){
         buf[k+9+a]=j.getComponent(i,a);
         buf[k+13+a]=Math.round(w.getComponent(i,a)*255);
       }
     }
     for(let i=0;i<indices.count;i++)buf.writeUInt16LE(indices.getX(i),18*p.count+2*i);
     const parte=Number(n.parent.name.match(/__(\d+)__/)?.[1]||7);
     const mat=n.material.name.split('| ').pop().split('.')[0];
     partes.push({parte,mat,cor:'#'+n.material.color.getHexString(),n:p.count,q:indices.count});
     blocos.push(buf);
   });
   assert.equal(ossos.length,22);
   assert.equal(ossos[13][0],'Head');
   if(catalogo.kael)assert.deepEqual(ossos.map(b=>b.slice(0,2)),catalogo.kael.ossos.map(b=>b.slice(0,2)));
   catalogo[id]={ossos,partes,bin:Buffer.concat(blocos).toString('base64')};
   console.log(id,partes.reduce((n,p)=>n+p.q/3,0),'triângulos',Object.fromEntries(partes.map(p=>[p.mat,p.cor])));
 }
 fs.writeFileSync('assets/characters/mare/elenco.js','// Gerado por tools/preparar-mare.cjs\nwindow.MareDados='+JSON.stringify(catalogo)+';\n');
}
preparar().catch(e=>{console.error(e);process.exitCode=1});
