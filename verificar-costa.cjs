// Executar com node verificar-costa.cjs. Usa somente os dados locais.
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;
global.Bordo={estado:()=>({})};
global.Era={mov:true};
global.THREE=require('./assets/vendor/three.min.js');
require('./mares-dados.js');
require('./regioes.js');require('./materiais.js');require('./fauna.js');require('./paisagem.js');require('./costa-arte.js');
const sql=fs.readFileSync(__dirname+'/supabase/migrations/20261225010000_travessias.sql','utf8').replace(/\s/g,'');
const ilhas=Object.keys(Portos);
const fixos=[[0,28],[.32,26.3],[43,22],[37,22],[0,-38],[8.8,-7.52],[-9,-5.72],[48,22],[-1.4,20],[3.6,4.5],[-5,-4],[0,-47],[-26,22],[-28,-6],[18,27],[-5,31],[2.41,-12.5]];
// Acesso a pé a partir da praia, com a largura máxima de colisão de uma raça.
function caminhos(altura,obst,metas,id){
   const largura=180,marca=new Uint8Array(largura*148);
   const fila=[(26+76)*largura+109];
   marca[fila[0]]=1;
   const barreiras=obst.concat([[-4,1],[7,13],[-4,-15],[3,-26],[5,-32],[-4,-43],[5.6,-48],[29,19]].map(([x,z])=>({x,z,r:.57})));
   const direcoes=[1,-1,largura,-largura];
   for(let i=0;i<fila.length;i++){
     for(const delta of direcoes){
       const k=fila[i]+delta;
       if(marca[k])continue;
       const x=k%largura-109,z=Math.floor(k/largura)-76;
       marca[k]=2;
       if(x< -108||x>69||z< -75||z>69||altura(x,z)<.19)continue;
       if(barreiras.some(a=>a.w?Math.abs(x-a.x)<a.w+.51&&Math.abs(z-a.z)<a.d+.51:(x-a.x)**2+(z-a.z)**2<(a.r+.51)**2))continue;
       marca[k]=1;fila.push(k)
     }
   }
   for(const a of metas){
     assert.ok(fila.some(k=>(k%largura-109-a.x)**2+(Math.floor(k/largura)-76-a.z)**2<2**2),'Inacessível em '+id+' '+JSON.stringify(a))
   }
}
for(const id of ilhas){
   const rota=Rumos.trace('east-foosha',id);
   assert.equal(rota.at(-1),id);
   for(const outro of ilhas){
      const d=Rumos.distancia(id,outro);
      if(!d)continue;
      assert.ok(sql.includes(`'${id}','${outro}',${d}`)||sql.includes(`'${outro}','${id}',${d}`),`Rota divergente de ${id} a ${outro}`)
   }
   const criar=q=>CostaArte.criar(new THREE.Scene(),new THREE.PerspectiveCamera(),{shadowMap:{}},id,q);
   const {portas,marcos,obst,altura,tesouros,feras,selva}=criar(0);
   assert.deepEqual(obst,criar(2).obst,'Obstáculos divergentes em '+id);
   assert.ok(portas.length>=4 && marcos.length===3,id);
   for(const a of [...portas,...marcos])assert.ok(altura(a.x,a.z)>.19&&!obst.some(b=>b.w?Math.abs(b.x-a.x)<b.w+.51&&Math.abs(b.z-a.z)<b.d+.51:Math.hypot(b.x-a.x,b.z-a.z)<b.r+.51),'Entrada bloqueada em '+id+' '+JSON.stringify(a));
   const perfil=Regioes.cotidiano(Portos[id].id);
   const pontos=[...portas,...marcos,...tesouros.map(([x,z])=>({x,z})),...fixos.map(([x,z])=>({x,z}))];
   const livre=(x,z,r)=>altura(x,z)>.19&&!obst.some(b=>b.w?Math.abs(b.x-x)<b.w+r&&Math.abs(b.z-z)<b.d+r:Math.hypot(x-b.x,z-b.z)<r+b.r);
   const ocupada=(x,z)=>pontos.some(p=>Math.hypot(p.x-x,p.z-z)<2.34)||feras.some(([a,b])=>Math.hypot(x-a,z-b)<5);
   const vizinhos=Regioes.moradores(Portos[id].id,portas,marcos,livre,ocupada);
   assert.equal(vizinhos.length,perfil.campo?3:9,id);
   assert(vizinhos.every(v=>v.oficio&&v.raca&&v.dica&&v.destino),id);
   caminhos(altura,obst,[...portas,...marcos,...vizinhos,...tesouros.map(([x,z])=>({x,z}))],id);
   const vila=selva?[[-5,7],[5,7],[-16,-24]]:[[-8.54,9.45],[9,7.39],[-15.9,-18]];
   for(const [x,z] of [...fixos,...vila,...tesouros,...feras]){
      const colisao=obst.some(a=>a.w?Math.abs(x-a.x)<a.w+.53&&Math.abs(z-a.z)<a.d+.53:Math.hypot(a.x-x,a.z-z)<a.r+.53);
      assert.ok(!colisao&&altura(x,z)>.19,`Ponto bloqueado em ${id} (${x}, ${z})`)
   }
}
console.log(ilhas.length+' destinos com rotas, moradores e pontos de interação verificados em duas qualidades gráficas.');

// Os controles de físico deformam regiões e articulações independentes.
// Não permitir a regressão para seis escalas diferentes de uma única malha.
global.Era.p={};
require('./linhagens.js');require('./modelo.js');
const medir=(c,info=Linhagens.ler('Humano'))=>Estaleiro.medidas(Estaleiro.limpar(c),info);
for(const [k,alvo,fixo] of [
   ['ombros','ombro','quadril'],['cintura','cintura','peito'],['quadris','quadril','ombro'],
   ['bracos','braco','coxa'],['pernas','coxa','braco'],['tronco','ombroY','canela'],['musculos','biceps','cabeca']
]){
   const a=medir({[k]:1}),b=medir({[k]:2});
   assert.ok(a[alvo]<b[alvo],k);assert.equal(a[fixo],b[fixo],k)
}
for(const raca of Linhagens.lista){
   const proporcoes=new Set();
   for(let porte=0;porte<6;porte++){
      const alturas=[3,1,0,2,4].map(altura=>medir({altura,porte},raca));
      assert.ok(alturas.every((v,i)=>!i||v.altura>alturas[i-1].altura),raca.nome);
      proporcoes.add(alturas[2].cintura/alturas[2].ombro);
   }
   assert.equal(proporcoes.size,6,raca.nome);
   const b=Estaleiro.criar({porte:5,musculos:3,altura:4,ombros:2,pernas:2,bracos:2},[],raca);
   const vol=new THREE.Box3().setFromObject(b.raiz);
   assert.ok(Number.isFinite(vol.min.y)&&Number.isFinite(vol.max.y)&&!vol.isEmpty(),raca.nome);
   assert.equal(b.raiz.scale.x,b.raiz.scale.y);
   assert.equal(b.raiz.scale.z,b.raiz.scale.y);
}
console.log(Linhagens.lista.length+' linhagens, seis físicos, cinco alturas e articulações verificados.');
