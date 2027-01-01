// Conversor de conteúdo do RPG. O cliente Unity lê somente buffers e o catálogo.
const fs=require('node:fs'),path=require('node:path'),zlib=require('node:zlib'),assert=require('node:assert/strict');
global.window=global;const T=global.THREE=require('../assets/vendor/three.min.js');
global.Bordo={estado:()=>({})};global.Era={mov:true,p:{}};
for(const f of ['assets/characters/mare/elenco','assets/characters/mare/oclusao','assets/characters/mare/distancia','equipagem','movimento','linhagens','mare','modelo','mares-dados','regioes','materiais','fauna','paisagem','costa-arte'])require('../'+f+'.js');
const {arquitetura,superficie,relva}=require('./costa-unity.cjs');
const {pentear}=require('./cabelos-unity.cjs');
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
function triangulos(g){return g.index?g.index.array:Uint32Array.from({length:g.attributes.position.count},(_,j)=>j)}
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
function abrirCostura(g){
   // Duplicar a geratriz onde u volta a zero. Assim a última face do anel
   // percorre só um ponto do bordado, sem comprimir o padrão todo no peito.
   const uv=g.attributes.acabamento,ids=g.index.array,total=uv.count;
   const copias=new Map();
   for(let j=0;j<ids.length;j+=3){
     if(uv.getW(ids[j])!==12&&uv.getW(ids[j])!==13)continue;
     const u=[uv.getX(ids[j]),uv.getX(ids[j+1]),uv.getX(ids[j+2])];
     if(Math.max(...u)-Math.min(...u)<.5)continue;
     u.forEach((valor,k)=>{
        if(valor!==0)return;
        const i=ids[j+k];
        if(!copias.has(i))copias.set(i,total+copias.size);
        ids[j+k]=copias.get(i);
     })
   }
   if(!copias.size)return;
   for(const [nome,atributo] of Object.entries(g.attributes)){
      const n=atributo.itemSize,dados=new atributo.array.constructor((total+copias.size)*n);
      dados.set(atributo.array);
      for(const [i,destino] of copias){
         dados.copyWithin(destino*n,i*n,i*n+n);
         if(nome==='acabamento')dados[destino*n]=1
      }
      g.setAttribute(nome,new T.BufferAttribute(dados,n,atributo.normalized))
   }
}
function tecidos(b){
 const g=b.vestes?.geometry;
 if(g){
   const acab=new T.BufferAttribute(new Float32Array(g.attributes.position.count*4),4);
   for(const {base,n,manga,passos} of g.userData.costuras){
     // O centro do deltoide fica atrás da clavícula. Assentar a manga na
     // articulação de cada porte deixa folga inclusive no dorso do braço.
     const p=g.attributes.position;
     const osso=b.malha.skeleton.bones[g.attributes.skinIndex.getX(base)];
     const ombro=osso.getWorldPosition(new T.Vector3());
     for(let i=0;i<n;i++){
       const linha=Math.floor(i/passos),u=(i%passos)/passos;
       const livre=manga?Math.max(0,1-linha/11):Math.sin(Math.PI*linha/(n/passos-1));
       if(manga){
         const k=base+i,alto=Math.min(1,Math.max(0,(linha-5)/5)),z=p.getZ(k)-ombro.z;
         const x=p.getX(k)-ombro.x;
         const interno=Math.max(0,-Math.sign(ombro.x)*x);
         // Cobrir a junção do colete com a parte interna da manga em vista frontal.
         p.setXYZ(k,ombro.x+x*1.087-Math.sign(ombro.x)*interno*alto*.26,p.getY(k)+alto*.036,
            ombro.z+z*(z<0?1.23+.15*alto:1.06+alto*.112)-.017-.018*alto)
       }
       acab.setXYZW(base+i,u,livre,linha/(n/passos-1),manga?12:13)
     }
   }
   g.computeVertexNormals();
   g.setAttribute('acabamento',acab)
   abrirCostura(g);
   const a=b.malha.geometry.attributes;
   for(const nome of ['UpperArmL','UpperArmR']){
     const o=b.juntas[nome],centro=o.getWorldPosition(new T.Vector3());
     const j=b.malha.skeleton.bones.indexOf(o);
     for(let i=0;i<a.position.count;i++){
        if(a.acabamento.getW(i)!==1||a.skinIndex.getX(i)!==j)continue;
        const p=v.fromBufferAttribute(a.position,i).sub(centro);
        const subir=T.MathUtils.smoothstep(p.y,-.264,-.112);
        p.z*=1-.24*subir;p.x*=1-.13*subir;
        p.add(centro);a.position.setXYZ(i,p.x,p.y,p.z)
     }
   }
 }
 // Duas pontas de seda a partir do nó do lenço, com filetes dourados.
 if(g?.userData.costuras.some(c=>c.passos===56)){
    const cor=new T.Color().fromBufferAttribute(g.attributes.color,g.userData.costuras.find(c=>c.passos===56).base+56*5);
    for(let j=0;j<2;j++){
       const tira=new T.PlaneGeometry(1,1,8,24),a=tira.attributes;
       const mat=new T.MeshBasicMaterial({color:cor}),obj=new T.Mesh(tira,mat);
       const dados=new T.BufferAttribute(new Float32Array(a.position.count*4),4);
       for(let i=0;i<a.position.count;i++){
          const u=a.uv.getX(i),f=1-a.uv.getY(i);
          const s=(u-.5)*(j?.139:.206)*(1-.3*f),l=f*(j?.79:1.23)+f**8*s*.8;
          a.position.setXYZ(i,-.108-(j?.72:.94)*l+s*.39,.19-l*(j?.51:.31)+s-.067*Math.sin(5*l),
               -.042-.69*l+.083*Math.sin(5*l)*f+s*.42);
          dados.setXYZW(i,u,f,j,14)
       }
       tira.setAttribute('acabamento',dados);tira.computeVertexNormals();
       b.echarpe.add(obj)
    }
 }
 b.raiz.traverse(o=>{
   if(!o.isMesh)return;
   const fita=o.userData.fita,aba=b.capas.includes(o.parent),laco=o.parent===b.echarpe&&!o.geometry.attributes.acabamento;
   if(!fita&&!aba&&!laco)return;
   const a=o.geometry.attributes,acab=new T.BufferAttribute(new Float32Array(a.position.count*4),4);
   for(let i=0;i<a.position.count;i++){
     const h=v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrix).y;
     acab.setXYZW(i,a.uv?.getX(i)??0,fita?1-a.uv.getY(i):Math.max(0,Math.min(1,-h/(laco?.43:.68))),laco?1:0,15)
   }
   o.geometry.setAttribute('acabamento',acab)
 })
}
function ator(id,b,fera=false){
 const pacote=new Pacote(tipoA),mesh=fera?b.mesh:b.malha;
 const raiz=fera?mesh:b.raiz,rig=mesh.skeleton,ossos=rig.bones;
 const escala=fera?1:raiz.scale.x*.474;
 raiz.scale.setScalar(1);raiz.updateMatrixWorld(true);
 if(!fera){tecidos(b);raiz.updateMatrixWorld(true)}
 pacote.f(escala);pacote.i(ossos.length);
 for(const [i,o] of ossos.entries()){
   pacote.texto(o.name);pacote.i(ossos.indexOf(o.parent));
   rig.boneInverses[i].elements.forEach(n=>pacote.f(n))
 }
 const partes=[];
 raiz.traverseVisible(o=>{if(o.isMesh&&!o.material.transparent)partes.push(o)});
 const tri=[],leve=[];
 pacote.i(partes.reduce((s,o)=>s+o.geometry.attributes.position.count,0));
 let base=0;
 for(const o of partes){
   const g=o.geometry,a=g.attributes,estatico=!o.isSkinnedMesh;
   let bone=o.parent;
   while(bone&&!ossos.includes(bone))bone=bone.parent;
   const index=Math.max(0,ossos.indexOf(bone));
   const m=estatico?rig.boneInverses[index].clone().invert().multiply(ossos[index].matrixWorld.clone().invert()).multiply(o.matrixWorld):o.bindMatrix;
   const nm=new T.Matrix3().getNormalMatrix(m);
   for(let i=0;i<a.position.count;i++){
     pacote.v(v.fromBufferAttribute(a.position,i).applyMatrix4(m));
     pacote.v(v.fromBufferAttribute(a.normal,i).applyNormalMatrix(nm));
     if(a.color)t.fromBufferAttribute(a.color,i);else t.copy(o.material.color||branco);
     const ao=a.expressao?.getZ(i)??a.cobertura?.getX(i)??0;
     t.multiplyScalar(1-.61*ao);pacote.cor(t);
     pacote.f(fera?(a.cobertura?.getY(i)??0)+16:a.acabamento?.getW(i)??0);
     // Coordenadas de pintura em repouso. O padrão deve acompanhar a pele, o tecido e o pelo em combate.
     pacote.v(v.fromBufferAttribute(a.acabamento||a.position,i));
     pacote.f(a.expressao?.getX(i)??0);
     if(a.preensao)pacote.v(v.fromBufferAttribute(a.preensao,i));
     else pacote.v(v.set(0,0,0));
     for(let l=0;l<4;l++){
        const n=estatico?index:a.skinIndex.array[i*4+l];
        assert(n<ossos.length);pacote.data[pacote.o++]=n
     }
     for(let l=0;l<4;l++)pacote.f(estatico?Number(l===0):a.skinWeight.array[i*4+l]);
   }
   const ids=triangulos(g),n=Math.min(ids.length,g.drawRange.count);
   for(let k=0;k<n;k++)tri.push(base+ids[k]);
   if(n<ids.length){for(let k=n;k<ids.length;k++)leve.push(base+ids[k])}
   else for(const j of ids)leve.push(j+base);
   base+=a.position.count
 }
 for(const lista of [tri,leve]){
   pacote.i(lista.length);for(const k of lista){assert(k<base);pacote.i(k)}
 }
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
    pentear(b,ficha,id);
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
