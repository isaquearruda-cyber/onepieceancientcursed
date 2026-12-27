// Executar com node verificar-costa.cjs. Usa somente os dados locais.
const fs=require('node:fs'),assert=require('node:assert/strict');
global.window=global;
global.Bordo={estado:()=>({})};
global.Era={mov:true};
global.THREE=require('./assets/vendor/three.min.js');
require('./mares-dados.js');
require('./costa-arte.js');
const sql=fs.readFileSync(__dirname+'/supabase/migrations/20261225010000_travessias.sql','utf8').replace(/\s/g,'');
const ilhas=Object.keys(Portos);
const fixos=[[0,28],[.32,26.3],[43,22],[37,22],[0,-38],[8.8,-7.52],[-9,-5.72],[48,22],[-1.4,20],[3.6,4.5],[-5,-4],[0,-47]];
for(const id of ilhas){
   const rota=Rumos.trace('east-foosha',id);
   assert.equal(rota.at(-1),id);
   for(const outro of ilhas){
      const d=Rumos.distancia(id,outro);
      if(!d)continue;
      assert.ok(sql.includes(`'${id}','${outro}',${d}`)||sql.includes(`'${outro}','${id}',${d}`),`Rota divergente de ${id} a ${outro}`)
   }
   const criar=q=>CostaArte.criar(new THREE.Scene(),new THREE.PerspectiveCamera(),{shadowMap:{}},id,q);
   const {obst,altura,tesouros,feras,selva}=criar(0);
   assert.deepEqual(obst,criar(2).obst,'Obstáculos divergentes em '+id);
   const vila=selva?[[-5,7],[5,7],[-16,-24]]:[[-8.54,9.45],[9,7.39],[-15.9,-18]];
   for(const [x,z] of [...fixos,...vila,...tesouros,...feras]){
      const colisao=obst.some(a=>a.w?Math.abs(x-a.x)<a.w+.53&&Math.abs(z-a.z)<a.d+.53:Math.hypot(a.x-x,a.z-z)<a.r+.53);
      assert.ok(!colisao&&altura(x,z)>.19,`Ponto bloqueado em ${id} (${x}, ${z})`)
   }
}
console.log(ilhas.length+' ilhas com rotas e pontos de interação verificados em duas qualidades gráficas.');
