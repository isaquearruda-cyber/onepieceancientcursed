// Compatibilidade das malhas de Jogo.blend com o editor, o movimento e as linhagens.
const assert=require('node:assert/strict'),fs=require('node:fs');
global.window=global;global.THREE=require('../assets/vendor/three.min.js');
global.Era={p:{}};
require('../assets/characters/mare/elenco.js');require('../mare.js');
require('../linhagens.js');require('../modelo.js');require('../costa-arte.js');
const T=THREE;
for(const f of ['index','cadastro','lobby','inventario','navio','batalha','ilha']){
 const pagina=fs.readFileSync(f+'.html','utf8');
 const scripts=['three.min.js','mare/elenco.js','mare.js','modelo.js'].map(s=>pagina.indexOf(s));
 assert(scripts.every((p,j)=>p>=0&&(!j||p>scripts[j-1])),f);
}
const travar=(id,c)=>Linhagens.fixar(Estaleiro.limpar(c),Linhagens.lista.find(i=>i.id===id));
assert.equal(travar('lunar',{cabelo:'#743327'}).cabelo,'#f4e9d0');
assert.equal(travar('lunar',{pele:'#f8c093'}).pele,'#945132');
assert.equal(travar('olho',{chapeu:3}).chapeu,0);
assert.equal(travar('gigante',{altura:3}).altura,0);
assert.equal(travar('tontatta',{altura:4}).altura,0);
assert.equal(travar('humano',{acessorio:4}).barba,3);
assert.equal(travar('humano',{acessorio:4,barba:0}).barba,0);
const planos=new Set();
for(const [i,info] of Linhagens.lista.entries()){
 const c={porte:i%6,penteado:i%5,barba:i%5,chapeu:i%4,altura:i%5,acessorio:i%5,traje:i%4,
    musculos:i%4,tatuagem:i%3,especie:i%3,pernas:i%3,ombros:i%3,bracos:i%3};
 const b=CostaArte.estilizar(Estaleiro.criar(c,[{equipado:'arma',nome:'Sabre'}],info));
 assert.equal(b.mare,true);assert.equal(b.raiz.scale.y,info.escala);
 assert(b.raiz.getObjectByName('Sabre'));assert.equal(b.malha.skeleton.bones.length,info.id==='bracos'?24:22);
 if(['lunar','shandia','birka','ceu'].includes(info.id))assert.equal(b.asas.length,2);
 if(info.id==='sereia')assert(b.cauda.children.length>=3);
 const g=b.malha.geometry;
 assert(g.attributes.position.array.every(Number.isFinite),info.id);
 assert(g.attributes.skinIndex.array.every(n=>n<b.malha.skeleton.bones.length));
 assert(g.index.array.every(n=>n<g.attributes.position.count));
 const pos=b.raiz.getObjectByName('HandR').getWorldPosition(new T.Vector3());
 const {skinWeight:w}=g.attributes;
 for(let j=0;j<w.count;j+=7)assert(Math.abs(w.getX(j)+w.getY(j)+w.getZ(j)+w.getW(j)-1)<.0001,info.id);
 b.bracos[0].rotation.x=-1.56;b.cotovelos[0].rotation.x=-.58;b.tronco.rotation.y=-.41;
 b.haki(true);b.mover(1);b.raiz.updateMatrixWorld(true);
 assert(pos.distanceTo(b.raiz.getObjectByName('HandR').getWorldPosition(new T.Vector3()))>.18,info.id);
 for(let j=0;j<w.count;j+=97){
    const p=b.malha.getVertexPosition(j,new T.Vector3());
    assert(Number.isFinite(p.length())&&p.length()<10,info.id)
 }
 planos.add(b.raiz.name.split(' · ')[1]);b.liberar()
}
assert.equal(planos.size,3);
console.log('Maré passou nas 27 linhagens, nos três modelos e nas sete telas do RPG.');
