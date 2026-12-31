// Compatibilidade das malhas de Jogo.blend com o editor, o movimento e as linhagens.
const assert=require('node:assert/strict'),fs=require('node:fs');
global.window=global;require('../assets/characters/mare/oclusao.js');global.THREE=require('../assets/vendor/three.min.js');
require("../assets/characters/mare/distancia.js");
global.Era={p:{}};
require('../equipagem.js');require('../movimento.js');require('../assets/characters/mare/elenco.js');require('../mare.js');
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

// Comparar a geometria da vitrine com os anexos de cada produto, inclusive os
// que precisam de duas mãos, duas botas ou um par de ombreiras.
const catalogo=Equipagem.catalogo.flatMap(([tipo,linha])=>linha.split('|').map(nome=>({nome,tipo})));
const itens=catalogo.filter(i=>Equipagem.slot(i));
assert.equal(itens.length,68);
for(const [i,item] of itens.entries()){
 const slot=Equipagem.slot(item);
 const vitrine=Equipagem.vitrine(item);
 const b=Estaleiro.criar({porte:i%6},[{...item,equipado:slot}],Linhagens.lista[i%27]);
 const {visuais,maos,perfil}=b.kit;
 assert.equal(visuais.length,vitrine.children.length,item.nome);
 assert.ok(visuais.length,item.nome);
 if(slot==='arma')assert.equal(maos.length,perfil.par?2:1,item.nome);
 for(const [j,o] of visuais.entries()){
   assert(o.parent.isBone,item.nome);
   assert.equal(o.userData.slot,slot);
   assert.deepEqual(o.geometry.attributes.position.array,vitrine.children[j].geometry.attributes.position.array,item.nome);
   assert.ok(o.geometry.attributes.position.array.every(Number.isFinite),item.nome);
   assert.ok(o.geometry.attributes.normal.array.every(Number.isFinite),item.nome);
   assert.ok(o.geometry.index.array.every(v=>v<o.geometry.attributes.position.count),item.nome)
 }
 for(const tipo of ['leve','pesado','poder']){
   const golpe=Movimento.iniciar(b,1,tipo);
   Movimento.passos(b,1,.9,4,0,4,0);Movimento.pose(b,golpe.contato);
   b.raiz.updateMatrixWorld(true);
   assert(visuais.every(o=>o.matrixWorld.elements.every(Number.isFinite)),item.nome)
 }
 b.liberar();
 vitrine.children.forEach(o=>{o.geometry.dispose();o.material.dispose()})
}
const velho={nome:'Armadura de placas',tipo:'vestimentas',equipado:'arma'};
assert.equal(Equipagem.normalizar([{...velho}])[0].equipado,'roupa');
assert.equal(Equipagem.normalizar([{...velho},{tipo:'vestimentas',equipado:'roupa'}])[0].equipado,undefined);
const b=Estaleiro.criar({},[],Linhagens.lista[0]);
for(let j=0;j<4;j++){
 const g=Movimento.iniciar(b,1+j*.47);
 assert.equal(g.seq,j);assert.equal(g.lado,j%2);
 assert(g.contato>g.inicio&&g.contato<g.inicio+g.duracao);
 for(const osso of Object.values(b.juntas))osso.rotation.set(0,0,0);
 Movimento.passos(b,0,0,0,0,0,0);Movimento.pose(b,g.contato);
 if(j<3)assert(b.bracos[j%2].rotation.x<-1.3);
 else assert(b.pernas[1].rotation.x<-1.5)
}
const leveRede=Movimento.iniciar(b,6,'golpe');
const forteRede=Movimento.iniciar(b,7,'forte');
assert.equal(leveRede.tipo,'leve');
assert.equal(forteRede.tipo,'pesado');
assert(forteRede.duracao>leveRede.duracao);
b.liberar();
console.log('68 equipamentos válidos no corpo e na vitrine, reparo de fichas e sequência desarmada verificados.');

require('../relicario.js');
const consumiveis=Array.from(fs.readFileSync('armazem.js','utf8').matchAll(/lote\("([^"]+)","([^"]+)"/g))
  .flatMap(([,tipo,linha])=>linha.split('|').map(nome=>({nome,tipo})));
assert.equal(consumiveis.length,16);
for(const item of consumiveis){
 assert.equal(Equipagem.slot(item),'',item.nome);
 assert(Relicario.classe(item),item.nome);
 const objeto=Relicario.escultura(item);
 assert(new T.Box3().setFromObject(objeto).getSize(new T.Vector3()).length()>0,item.nome)
}
const artes=fs.readFileSync('bordo.js','utf8').split('Bordo.artes=new Map(Object.entries(')[1].split('));')[0];
global.Bordo={artes:new Map(Object.entries(JSON.parse(artes)))};
for(const i of itens){
 const equipado=Equipagem.slot(i);
 const v=Equipagem.compartilhar({},[{...i,equipado,quantidade:9,descricao:'Privado'},{...i,nome:'Privado'}]);
 const replica=Equipagem.observar(v);
 assert.deepEqual(replica,[{nome:i.nome,equipado}],i.nome);
 assert(!JSON.stringify(v).includes('Privado'))
}
console.log('16 consumíveis com inspeção 3D e réplicas de 68 equipamentos validadas.');

// A direção de disparo e a ponta da lâmina têm de alcançar a frente do
// personagem, mesmo quando ele gira o tronco e ataca pelo lado oposto.
for(const nome of ['Tridente','Rifle de precisão','Pistola dupla','Arco longo','Martelo de guerra','Katana da aurora']){
 const b=Estaleiro.criar({porte:1},[{nome,equipado:'arma'}],Linhagens.lista[0]);
 for(let j=0;j<3;j++){
    for(const osso of Object.values(b.juntas))osso.rotation.set(0,0,0);
    b.bracos.forEach((o,i)=>o.rotation.z=(i?1:-1)*.13);
    const golpe=Movimento.iniciar(b,1+j*.48);
    Movimento.passos(b,0,0,0,0,0,0);
    Movimento.pose(b,golpe.contato);
    b.raiz.updateMatrixWorld(true);
    const o=b.kit.maos[golpe.lado];
    const eixo=b.kit.perfil.longo?new T.Vector3(0,0,1):new T.Vector3(0,1,0);
    eixo.transformDirection(o.matrixWorld);
    assert.ok(eixo.z>.78,nome+' fora da direção de ataque no golpe '+j)
 }
 b.liberar()
}
console.log('Alinhamento da arma no instante do ataque verificado.');

// Com a câmera virada ou o capitão em guarda, os dois punhos ainda devem
// cruzar a linha de ataque. Repetir com a escala usada pela ilha.
{
 const b=Estaleiro.criar({porte:1},[],Linhagens.lista[0]);
 const camera=new T.PerspectiveCamera(),cena=new T.Scene(),efeito=Movimento.efeitos(cena);
 b.raiz.scale.multiplyScalar(.474);b.raiz.rotation.y=1.07;
 cena.add(b.raiz);
 for(let i=0;i<3;i++){
   const a=Movimento.iniciar(b,1+i*.41);
   for(const d of [-.058,-.028,0]){
     Movimento.passos(b,0,0,0,0,0,b.raiz.rotation.y,{pronto:1});
     Movimento.pose(b,a.contato+d);
     efeito.atualizar(b,a.contato+d,camera,true)
   }
   const mao=b.juntas[i%2?'HandL':'HandR'];
   const local=b.raiz.worldToLocal(mao.localToWorld(new T.Vector3(0,-.15,.06)));
   assert(local.z>1.26&&Math.abs(local.x)<.22,'Soco fora do centro '+i);
   const rastro=cena.children.find(o=>o.renderOrder===4);
   assert(rastro.visible&&rastro.geometry.attributes.position.array.every(Number.isFinite));
   efeito.atualizar(b,a.contato+.35,camera,true);
   assert.equal(rastro.visible,false)
 }
 efeito.liberar();assert.equal(cena.children.length,1);
 // Ao caminhar e correr, o apoio avança menos de 6 cm em relação ao chão.
 b.raiz.rotation.y=0;
 for(const vel of [4.36,8.7]){
   const apoio=[],altura=[];
   for(let i=0;i<60;i++){
      const f=i*2*Math.PI/60;
      b.raiz.position.z=f*vel/Movimento.cadencia(b,vel);
      Movimento.passos(b,f,1,vel,0,vel,0);
      const pe=b.juntas.FootR.getWorldPosition(new T.Vector3());
      if(i>=2&&i<=15)apoio.push(pe.z);
      altura.push(pe.y)
   }
   assert(Math.max(...apoio)-Math.min(...apoio)<.06,'Deslizamento '+vel);
   assert(Math.max(...altura)-Math.min(...altura)>.11,'Falta elevação do pé')
 }
 b.liberar()
}
console.log('Linha dos socos, rastro, apoio e elevação dos pés passaram.');

// Amostrar também a troca de apoio e a costura da volta completa.
{
 const b=Estaleiro.criar({porte:1},[],Linhagens.lista[0]);
 b.raiz.scale.multiplyScalar(.474);
 for(const vel of [1.4,4.36,6,8.7]){
    let anterior,maior=0;
    for(let i=0;i<=360;i++){
       Movimento.passos(b,i*Math.PI/180,Math.min(1,vel/2.55),vel,0,vel,0);
       const x=b.joelhos[0].rotation.x;
       if(i)maior=Math.max(maior,Math.abs(x-anterior));
       anterior=x
    }
    assert.ok(maior<.05,'Salto angular no joelho a '+vel+' m/s: '+maior)
 }
 b.liberar();
 const sinal=Movimento.orientar(Math.PI-.02,-Math.PI+.1,1/60);
 assert(sinal>Math.PI-.02&&sinal<Math.PI+.1);
 const percurso=[];
 for(const fps of [30,60,120]){
   const v=new T.Vector3();
   let z=0;
   for(let i=0;i<fps*2;i++){
      Movimento.acelerar(v,0,i<fps?4.36:0,1/fps);
      z+=v.z/fps;
      if(i===0)assert(v.z>0&&v.z<4.36);
      if(i===fps)assert(v.z>0&&v.z<4.36)
   }
   assert.equal(v.z,0);percurso.push(z)
 }
 assert(Math.max(...percurso)-Math.min(...percurso)<.01);
 assert.equal(Movimento.aterrissar(0),0);
 assert.equal(Movimento.aterrissar(.066),1);
 assert.equal(Movimento.aterrissar(.28),0);
}
console.log('Continuidade dos joelhos, meia-volta, pouso e frenagem a 30, 60 e 120 Hz verificados.');

// Os dados de luz precisam acompanhar o arquivo de geometria e a troca de cortes.
for(const [id,fonte] of Object.entries(MareDados)){
 const n=fonte.partes.reduce((s,p)=>s+p.n,0);
 assert.equal(Buffer.from(OclusaoMare[id],'base64').length,n,'Gerar oclusão para '+id)
}
for(const oficio of ['guia','correio','medica','Batedor','Cartógrafa','Moleiro','Socorrista','Ferreiro']){
 const conf=Mare.figurino(oficio,2,'foosha');
 assert.deepEqual(conf,Mare.figurino(oficio,2,'foosha'));
 const b=Estaleiro.criar(conf,[],Linhagens.lista[0]);
 assert.equal(b.vestes.skeleton,b.malha.skeleton);
 const g=b.vestes.geometry;
 assert(g.attributes.skinIndex.array.every(i=>i<b.malha.skeleton.bones.length));
 assert(g.attributes.skinWeight.array.some(v=>v>0&&v<1),'Transição da manga na clavícula');
 const golpe=Movimento.iniciar(b,1);
 for(const t of [0,1,golpe.contato,1+golpe.duracao]){
   Movimento.passos(b,t*9,1,6,0,6,0);Movimento.pose(b,t);
   b.raiz.updateMatrixWorld(true);
   const p=new THREE.Vector3();
   for(let j=0;j<g.attributes.position.count;j+=31){
     b.vestes.getVertexPosition(j,p);
     assert(p.length()<9,'Posição inválida no figurino de '+oficio)
   }
 }
 const exp=b.malha.geometry.attributes.expressao;
 assert.equal(exp.itemSize,3);
 assert(exp.array.some((x,i)=>i%3===2&&x>.2));
 b.raiz.traverse(o=>{
    if(o.isMesh)assert(o.geometry.attributes.position.array.every(Number.isFinite),oficio)
 });
 b.liberar()
}
console.log('Mapas de oclusão e figurinos dos moradores validados.');

for(let i=0;i<6;i++){
 const b=Estaleiro.criar({porte:i,penteado:i%5},[],Linhagens.lista[0]),g=b.malha.geometry;
 const total=g.drawRange.count;
 b.distanciaCamera(50);
 assert.equal(g.drawRange.start,total);
 assert(g.drawRange.count<total*.46&&g.drawRange.count>0);
 assert.equal(g.drawRange.start+g.drawRange.count,g.index.count);
 b.distanciaCamera(13*b.altura);
 assert.equal(g.drawRange.start,total,'Histerese na distância de troca');
 b.distanciaCamera(5);
 assert.equal(g.drawRange.start,0);
 assert.equal(g.drawRange.count,total);
 for(const fps of [30,60,120]){
    const dt=1/fps;
    for(let j=0;j<fps;j++){
       const vel=j<fps/2?4.36:0;
       Movimento.passos(b,j*dt*7,vel/4.36,vel,0,vel,0,{terreno:(x,z)=>2+.21*z,chao:2,dt});
       for(const pe of [b.juntas.FootL,b.juntas.FootR]){
          assert(Number.isFinite(pe.rotation.x));
          assert(Math.abs(pe.userData.piso)<=.181);
          if(j===fps-1)assert(Math.abs(pe.userData.rampa+Math.atan(.21))<.002)
       }
    }
 }
 b.liberar()
}
console.log('Transição de distância, frenagem e apoio no declive passaram em seis físicos a 30, 60 e 120 Hz.');
