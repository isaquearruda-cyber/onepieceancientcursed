const assert=require('node:assert/strict'),fs=require('node:fs');
global.window=global;require('../assets/characters/mare/oclusao.js');
global.THREE=require('../assets/vendor/three.min.js');
const tarefas=[],itens=[],diario={materia:0,dominadas:[],recursos:{Ervas:6},passos:0};
let aceita=true;
global.Bordo={estado:()=>structuredClone(diario),mudar:v=>Object.assign(diario,v),ganhar:i=>aceita&&itens.push(i)};
global.Era={p:{profissao:'Médico'},som(){},noticia(){},mov:true};
global.Poderes={dados:[{nome:'Teste'}]};
global.Contratos={registrar:k=>tarefas.push(k)};
require('../mares-dados.js');require('../regioes.js');require('../expedicao.js');require('../fauna.js');require('../guardioes.js');
const tipos=new Set();
for(const [ref,ilha] of Object.entries(Portos)){
 const roteiro=Regioes.ler(ilha.id);
 assert.equal(new Set(roteiro.locais).size,3);
 const guardiao=Guardioes.criar(THREE,new THREE.Group(),roteiro.estilo,ilha.id,grupo=>{
    const obj=new THREE.Group();grupo.add(obj);return obj
 });
 if(guardiao){tipos.add(guardiao.familia);guardiao.animar(1,2,1.3)}
 assert.equal(Expedicao.tesouro(ref),'Explore os três marcos.');
 for(let i=0;i<3;i++){
   assert.ok(Expedicao.descobrir(ref,i));
   assert.equal(Expedicao.descobrir(ref,i),false)
 }
 aceita=false;
 assert.equal(Expedicao.tesouro(ref),'Abra espaço na mochila.');
 aceita=true;
 assert.match(Expedicao.tesouro(ref),/Você encontrou/);
 assert.equal(Expedicao.tesouro(ref),'Este cofre já foi aberto hoje.')
}
const mapa={locais:['east-foosha-local-0'],fame:2};
assert.equal(Expedicao.reconhecer(mapa),155);
assert.equal(Expedicao.reconhecer(mapa),0);
assert.equal(mapa.fame,312);
Era.diario=()=>({ultima:'east-foosha'});
assert.equal(Expedicao.rota('east-foosha',0),'ilha.html?marco=0');
assert.equal(Expedicao.rota('novo-zou',2),'navio.html?para=novo-zou&marco=2');
assert.equal(Expedicao.rota('novo-zou'), 'navio.html?para=novo-zou');
assert.equal(tipos.size,5);
assert.equal(diario.materia,156);assert.equal(itens.length,52);
assert.equal(itens.filter(i=>i.raridade==='Lendário').length,4);
assert.ok(tarefas.includes('cauda')&&tarefas.includes('baleia'));
aceita=false;Expedicao.oficio('antidoto');assert.equal(diario.recursos.Ervas,6);
aceita=true;Expedicao.oficio('antidoto');assert.equal(diario.recursos.Ervas,3);
assert.equal(itens.at(-1).cura,240);
// Percorre a sala nas duas orientações, com colisão, salto e abertura da grade.
let botao={};const el={append(){},querySelector:()=>({}),classList:{add(){},remove(){}}};
global.document={body:el,createElement:()=>({...el}),getElementById:()=>el};
global.innerWidth=960;global.innerHeight=540;
require('../movimento.js');require('../interiores.js');
for(let variante=0;variante<4;variante++){
 const lado=variante%2?1:-1;
 let ator,abriu=0;
 const sala=Interiores({T:THREE,render:{render(){}},animar(){},usar:botao,dizer(){},
   ator:()=>ator={o:new THREE.Group(),sombra:new THREE.Group(),p:new THREE.Vector3(),tam:1,vel:new THREE.Vector3()},
   dominio:()=>variante,servico:()=>abriu++,voltar(){}});
 sala.entrar({gruta:true,nome:'Câmara'});
 const andar=(x,z,n)=>{for(let t=0;t<n;t++)sala.quadro(1/60,x,z,false)};
 if(variante===2){
    sala.pular();andar(0,-1,48);andar(0,0,3);andar(-lado,0,63);andar(0,-1,8)
 }else{
    andar(lado,0,62);sala.pular();andar(0,-1,56);
    if(variante!==1)andar(-lado,0,125)
 }
 assert.ok(ator.p.z<0);
 andar(0,-1,7);sala.pular();andar(0,-1,30);
 if(variante===0||variante===2)andar(lado,0,125);
 if(variante===1||variante===3)andar(0,0,20);
 andar(variante===3?lado:-lado,0,61);sala.interagir();
 assert.equal(abriu,1,JSON.stringify([variante,ator.p,botao]));
 sala.sair();assert.equal(sala.ativo,false)
}
const worker=fs.readFileSync('service-worker.js','utf8');
for(const f of ['ilha','governo','navio','mundo','aventuras']){
 const html=fs.readFileSync(f+'.html','utf8');
 for(const [,url] of html.matchAll(/(?:src|href)="([^"]+\.(?:css|js)\?v=(?:terra2|mare1|brisa1|vento1|luz1|bruma1))"/g)){
    assert.ok(worker.includes('./'+url),'Versão offline ausente de '+url)
 }
}
console.log('156 marcos, cinco famílias de chefes, quatro rotas da câmara, recompensas e receitas passaram.');

// A mesma geometria é usada por vários indivíduos, cada um com pose própria.
for(const tipo of ['lobo','javali','montaria','gaivota','serpente','escorpiao','obsidiana','saurio','peixe0','peixe1','peixe2']){
 const grupo=new THREE.Group();grupo.scale.setScalar(2.4);grupo.position.set(3,1,-7);
 const a=Fauna.criar(tipo,grupo),b=Fauna.criar(tipo,new THREE.Group());
 const {geometry:g,skeleton:s}=a.mesh;
 assert.equal(g,b.mesh.geometry);
 assert.notEqual(s,b.mesh.skeleton);
 assert.equal(grupo.children.length,1);
 const {position,color,skinIndex,skinWeight,normal,cobertura}=g.attributes;
 assert.equal(Buffer.from(OclusaoMare[tipo],'base64').length,position.count,'Gerar oclusão para '+tipo);
 assert.equal(cobertura.count,position.count);
 assert(cobertura.array.every(Number.isFinite));
 for(const atributo of [position,color,skinIndex,skinWeight,normal]){
    assert.equal(atributo.count,position.count);
    assert.ok(atributo.array.every(Number.isFinite),tipo)
 }
 assert.ok(skinIndex.array.every(j=>j<s.bones.length));
 for(let j=0;j<position.count;j++){
    const soma=skinWeight.getX(j)+skinWeight.getY(j)+skinWeight.getZ(j)+skinWeight.getW(j);
    assert.ok(Math.abs(soma-1)<.0001,tipo)
 }
 for(let i=0;i<=120;i++){
    a.animar(i/60,i*.17,i<60?1:0,i===60,i>80?3:0,1/60);
    if(i%15)continue;
    grupo.updateMatrixWorld(true);s.update();
    assert.ok(s.boneMatrices.every(Number.isFinite),tipo)
 }
 assert.ok(s.bones.some(o=>o.rotation.x||o.rotation.y||o.rotation.z));
 assert.ok(b.mesh.skeleton.bones.every(o=>o.quaternion.w===1));
 a.liberar();b.liberar();assert.equal(grupo.children.length,0)
}
assert.equal(Fauna.impacto(1,1,-1),Fauna.impacto(1,0,1));
assert.equal(Fauna.carga(1,1),0);
console.log('11 variações da fauna com geometria compartilhada e esqueletos independentes passaram.');
