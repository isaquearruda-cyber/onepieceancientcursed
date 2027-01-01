// Conversor de conteúdo do RPG. O cliente Unity lê somente buffers e o catálogo.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict');
global.window=global;const T=global.THREE=require('../assets/vendor/three.min.js');
global.Bordo={estado:()=>({})};global.Era={mov:true,p:{}};
for(const f of ['assets/characters/mare/elenco','assets/characters/mare/oclusao','assets/characters/mare/distancia','equipagem','movimento','linhagens','mare','modelo','mares-dados','regioes','materiais','fauna','paisagem','costa-arte'])require('../'+f+'.js');
const {arquitetura,superficie,relva}=require('./costa-unity.cjs');
const {preparar,gravar,triangulos}=require('../malha-unity.js');
const folha=new T.PlaneGeometry();
let salvouFolha=false;
const destino=path.resolve(__dirname,'../UnityMare/Assets/StreamingAssets');
for(const d of ['Ilhas','Elenco'])fs.mkdirSync(path.join(destino,d),{recursive:true});
const branco=new T.Color(0xffffff),preto=new T.Color(0),mat=new T.Matrix4(),v=new T.Vector3(),q=new T.Quaternion(),s=new T.Vector3(),t=new T.Color();
const tipoA=0x4d415232,tipoI=0x49534c31;
class Pacote{
 constructor(tipo){this.data=Buffer.alloc(16*1024*1024);this.o=0;this.i(tipo)}
 i(a){this.data.writeInt32LE(a,this.o);this.o+=4}
 f(a){if(!Number.isFinite(a))throw Error('Valor inválido em '+this.o);this.data.writeFloatLE(a,this.o);this.o+=4}
 v(a){this.f(a.x);this.f(a.y);this.f(a.z)}
 rot(a){this.v(a);this.f(a.w)}
 texto(s){const b=Buffer.from(s);this.i(b.length);b.copy(this.data,this.o);this.o+=b.length}
 cor(c){for(const n of [c.r,c.g,c.b])this.data[this.o++]=Math.round(255*Math.sqrt(Math.max(0,Math.min(1,n))))}
 salvar(nome){assert(this.o<this.data.length);const b=zlib.gzipSync(this.data.subarray(0,this.o),{level:5});fs.writeFileSync(path.join(destino,nome+'.mare'),b);console.log(nome,Math.round(b.length/1024)+' KB')}
}

function mapa(id){
 const cena=new T.Scene();
 const ilha=CostaArte.criar(cena,new T.PerspectiveCamera(),{shadowMap:{}},id,2);
 cena.updateMatrixWorld(true);
 const arq=new Pacote(tipoI),geos=new Map(),lotes=[];
 const familia=Regioes.ler(Portos[id].id);
 const pontos=ilha.marcos.map(({x,z,nome})=>({x,z,nome}));
 const portas=ilha.portas.map(({x,z},j)=>({x,z,nome:['Taverna','Mercado','Oficina','Enfermaria','Armazém'][j%5]}));
 const livre=(x,z,r)=>ilha.altura(x,z)>.19&&!ilha.obst.some(b=>b.w?Math.abs(b.x-x)<b.w+r&&Math.abs(b.z-z)<b.d+r:Math.hypot(b.x-x,b.z-z)<b.r+r);
 const moradores=Regioes.moradores(Portos[id].id,ilha.portas,ilha.marcos,livre,(x,z)=>[...pontos,...portas].some(m=>(m.x-x)**2+(m.z-z)**2<6));
 const local={id,nome:Portos[id].nome,estilo:familia.estilo,chefe:familia.chefe,pontos,portas,
    habitantes:moradores.map(m=>({x:m.x,z:m.z,nome:m.oficio,texto:m.dica})),
    inimigos:ilha.feras.map(([x,z])=>({x,z})),coletas:ilha.tesouros.map(([x,z])=>({x,z})),
    obst:ilha.obst.map(({x,z,r,w,d,copa})=>({x,z,r,w,d,copa}))};
 const arte=arquitetura(id,ilha,cena,lote);
 local.luzes=arte.luzes;local.eixo=arte.eixo;
 function lote(g,tipo){
    if(!geos.has(g))geos.set(g,geos.size);
    const dados={g:geos.get(g),tipo,lista:[]};lotes.push(dados);return dados.lista
 }
 for(const o of cena.children){
    if(o.name==='Ramos'){
       if(!salvouFolha){
          const pixels=o.material.uniforms.folhas.value.image.data;
          fs.writeFileSync(path.join(destino,'../Resources/Mare/Folhas.bytes'),pixels);
          salvouFolha=true
       }
       const lista=lote(folha,8),a=o.geometry.attributes.raiz.array,c=o.geometry.attributes.tinta.array;
       // Agrupar os ramos em pequenos setores preserva a silhueta e limita o custo de renderização.
       for(let i=0;i<a.length;i+=8){
          const tam=a[i+3]*1.29;
          lista.push([a[i],a[i+1],a[i+2],0,Math.sin(c[i+3]/2),0,Math.cos(c[i+3]/2),tam,tam,tam,c[i],c[i+1],c[i+2]]);
       }
       continue
    }
    if(o.name!=='Relva'&&o.name!=='Flores')continue;
    const g=o.geometry,lista=o.name==='Relva'?lote(relva,4):lote(g,5);
    const a=g.attributes.raiz.array,c=g.attributes.tinta.array;
    // Os tufos usam uma única geometria por tipo.
    for(let i=0;i<a.length;i+=4){
       const tam=a[i+3];
       lista.push([a[i],a[i+1],a[i+2],0,Math.sin(-c[i+3]/2),0,Math.cos(c[i+3]/2),tam,tam,tam,c[i],c[i+1],c[i+2]])
    }
 }
 cena.traverseVisible(o=>{
   if(!o.isMesh||o.isSkinnedMesh||o.material.isShaderMaterial||o.isPoints||o.material.transparent)return;
   const g=o.geometry,tag=o.material.customProgramCacheKey();
   const tipo=g.attributes.trilho?1:o.name==='Caravela'?3:o.userData.helice?9:o.name==='Falésias do horizonte'?16:-1;
   const grupos=new Map();
   for(let j=0;j<(o.isInstancedMesh?o.count:1);j++){
     if(o.isInstancedMesh){o.getMatrixAt(j,mat);mat.premultiply(o.matrixWorld)}else mat.copy(o.matrixWorld);
     mat.decompose(v,q,s);
     if(o.instanceColor)o.getColorAt(j,t);else t.copy(o.material.color||branco);
     const k=tipo<0?arte.classificar(tag,g,v,q,s,t):tipo;
     if(tag==='bola'&&Math.abs(s.x-.23)<.001&&Math.abs(s.z-.061)<.001)continue;
     if(!grupos.has(k))grupos.set(k,lote(superficie(g,k),k));
     grupos.get(k).push([...v.toArray(),...q.toArray(),...s.toArray(),t.r,t.g,t.b])
   }
 });
 arq.texto(JSON.stringify(local));
 const nx=213,nz=205;
 arq.i(nx);arq.i(nz);
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++)arq.f(ilha.altura(i-129,j-115));
 arq.i(geos.size);
 for(const [g] of geos){
   const a=g.attributes;arq.i(a.position.count);
   for(let i=0;i<a.position.count;i++){
      arq.v(v.fromBufferAttribute(a.position,i));
      if(a.normal)v.fromBufferAttribute(a.normal,i);else v.set(0,1,0);
      arq.v(v);
      arq.cor(a.color?t.fromBufferAttribute(a.color,i):branco);
      const faixa=a.trilho?.getX(i)??a.lona?.getX(i)??a.uv?.getX(i)??0;
      arq.f(faixa)
   }
   const tri=triangulos(g);arq.i(tri.length);for(const k of tri)arq.i(k)
 }
 arq.i(lotes.length);
 for(const l of lotes){
   arq.i(l.g);arq.i(l.tipo);arq.i(l.lista.length);
   for(const a of l.lista){for(let i=0;i<10;i++)arq.f(a[i]);arq.cor(t.setRGB(...a.slice(10)))}
 }
 arq.salvar('Ilhas/'+id)
}

const portos=Object.entries(Portos).map(([id,info])=>({id,nome:info.nome,mar:info.mar}));
if(!process.argv.includes('--atores')){
 for(const {id} of portos)mapa(id);
 fs.writeFileSync(path.join(destino,'../Resources/Mare/Portos.json'),JSON.stringify({portos},null,2)+'\n')
}

// O canal de pintura também guarda a distância à costura. Nenhuma simulação
// de tecido é aplicada à pele, às fivelas ou às armas dos mesmos ossos.
function ator(id,b,fera=false){
 const pacote=new Pacote(tipoA);
 const escala=fera?1:b.raiz.scale.x*.474;
 if(!fera)b.raiz.scale.setScalar(1);
 const ossos=gravar(pacote,b,fera,escala);
 const clips=fera?['repouso','passo','corrida','ataque']:['repouso','passo','corrida','ataque','direita','gancho','chute','pesado','salto','guarda','esquiva'];
 if(!fera)clips.push('recuo','esquerda','lateral','pouso');
 pacote.i(clips.length);
 for(const [l,nome] of clips.entries()){
   const ritmo=l===1||l>=11&&l<=13?4.36:l===2?8.7:0;
   const periodo=fera?2*Math.PI/((id==='lobo'?4.46:id==='saurio'?3.69:5.03)*(l===2?5:2)/(l===2?1.308:1)):
                    2*Math.PI/Math.max(.1,Movimento.ritmo(b,ritmo));
   let tempo=ritmo?periodo:l===0?2.24:l===8?.78:l===10?.44:l===14?.28:.81,contato=.34;
   if(!fera){
      delete b.acao;delete b.velAnterior;b.balanco=0;b.tronco.position.y=b.base;
      Movimento.passos(b,0,0,0,0,0,0);Movimento.pose(b,0);
      if(l>=3&&l<=7){
         if(l>3)b.acao={inicio:-.4,seq:l-4};
         const acao=Movimento.iniciar(b,0,l===7?'pesado':'leve');
         tempo=acao.duracao;contato=acao.contato;
      }
   }else for(let u=0;u<16;u++)b.animar(0,0,0,false,ritmo?l===2?5:2:0,.05);
   const quadros=Math.ceil(tempo*(fera||!ritmo&&l===0?30:60))+1;
   pacote.texto(nome);pacote.f(tempo);pacote.f(contato);pacote.i(quadros);
   for(let j=0;j<quadros;j++){
      const f=j/(quadros-1),u=f*tempo;
      if(fera)b.animar(u,0,l===3?contato:0,l===3&&j===Math.floor(contato*30),ritmo?l===2?5:2:0,tempo/(quadros-1));
      else{
         b.tronco.position.y=b.base+.012*Math.sin(f*Math.PI*2);
         const dx=l===12?ritmo:l===13?-ritmo:0,dz=dx?0:l===11?-ritmo:ritmo;
         Movimento.passos(b,2*Math.PI*f,+!!ritmo,ritmo,dx,dz,0,{tempo:u,salto:l===8?Math.sin(f*Math.PI):0,
            pouso:l===14?Movimento.aterrissar(u):0,esquiva:l===10?Math.sin(f*Math.PI):0,pronto:l===9?1:0,escala});
         Movimento.pose(b,u,Number(l===9));
         b.mover(u);
      }
      for(const o of ossos){pacote.v(o.position);pacote.rot(o.quaternion)}
   }
 }
 pacote.salvar('Elenco/'+id);b.liberar()
}
if(!process.argv.includes('--ilhas')){
 const humano=(id,c={},info=Linhagens.lista[0],itens=[])=>{
    const ficha=Linhagens.fixar(Estaleiro.limpar(c),info),b=Estaleiro.criar(ficha,itens,info);
    preparar(b,ficha,id);
    ator(id,b)
 };
 humano('rio',{porte:0,penteado:2,traje:2,roupa:'#9f2338',faixa:'#50bfc1',olhos:'#2867a2',rosto:1,olhar:1,nariz:2});
 humano('kael',{porte:1,penteado:0,traje:0,roupa:'#203c6a',pele:'#cb8254',olhos:'#d97322'});
 humano('atlas',{porte:2,penteado:1,traje:1,roupa:'#0a6365',pele:'#945132',cabelo:'#f4e9d0',faixa:'#ffad2f',rosto:2,nariz:1,boca:1,acessorio:4,barba:0});
 humano('espadachim',{porte:1,penteado:0,olhar:2,boca:1,roupa:'#392758',faixa:'#e9edf7'},Linhagens.lista[0],[{nome:'Katana da aurora',equipado:'arma',tipo:'armamentos'}]);
 for(const id of ['guia','medica','correio','Ferreiro'])humano(id,Mare.figurino(id,2,'foosha'));
 for(const info of Linhagens.lista)humano('raca-'+info.id,{porte:1},info);
 for(const id of ['lobo','javali','montaria','gaivota','serpente','escorpiao','obsidiana','saurio','peixe0','peixe1','peixe2'])ator(id,Fauna.criar(id,new T.Group()),true);
 fs.writeFileSync(path.join(destino,'../Resources/Mare/Linhagens.json'),JSON.stringify({lista:Linhagens.lista.map(i=>({id:i.id,nome:i.nome||i.id}))},null,2)+'\n')
}
