// Verifica o formato que o jogador WebGL recebe, inclusive a segunda malha dos atores.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),zlib=require('node:zlib');
const assets=path.resolve(__dirname,'../UnityMare/Assets');
const {portos}=require(path.join(assets,'Resources/Mare/Portos.json'));
const {lista}=require(path.join(assets,'Resources/Mare/Linhagens.json'));
const pasta=path.join(assets,'StreamingAssets');
const atores=fs.readdirSync(path.join(pasta,'Elenco')).filter(s=>s.endsWith('.mare')).map(s=>s.slice(0,-5));
assert.equal(fs.statSync(path.join(assets,'Resources/Mare/Folhas.bytes')).size,256*256*4);
assert(fs.existsSync(path.join(assets,'Resources/Mare/Oficina.png')));
assert(fs.existsSync(path.join(assets,'Resources/Mare/Bosque.png')));
const web=path.join(assets,process.env.MARE_PREVIA==='1'?'../Builds/Teste/Web/StreamingAssets':'../Builds/Web/StreamingAssets');
if(process.argv.includes('--web'))assert(fs.existsSync(web),'Compile o jogo antes de validar a cópia WebGL');
assert.equal(new Set(portos.map(p=>p.id)).size,portos.length);
assert.equal(new Set(lista.map(p=>p.id)).size,lista.length);
for(const id of ['rio','kael','atlas','espadachim','correio','guia','medica','Ferreiro','gaivota','serpente','lobo','escorpiao','obsidiana','saurio','javali',...lista.map(r=>'raca-'+r.id)])assert(atores.includes(id),'Falta o ator '+id);
function verificar(id,ator){
 const nome=(ator?'Elenco/':'Ilhas/')+id+'.mare';
 const raw=fs.readFileSync(path.join(pasta,nome));
 if(process.argv.includes('--web'))assert(raw.equals(fs.readFileSync(path.join(web,nome))),nome+' desatualizado no WebGL');
 const b=zlib.gunzipSync(raw);
 let p=0,ossos=0;
 const tecido=new Map(),cabelo=new Map();
 function i(){p+=4;return b.readInt32LE(p-4)}
 function f(){p+=4;const n=b.readFloatLE(p-4);if(!Number.isFinite(n))throw Error('valor inválido em '+p);return n}
 function texto(){const tam=i();p+=tam;return b.toString('utf8',p-tam,p)}
 function malha(){
   const n=i();assert(n>0);
   for(let j=0;j<n;j++){
     for(let k=0;k<6;k++)f();
     p+=3;const zona=f();
     if(!ator)continue;
     const u=f(),peso=f(),grupo=f();
     if(zona===31){
        assert(Math.abs(u)<=1&&peso>=0&&peso<=1,'Coordenada de mecha fora do intervalo');
        assert(grupo===-1||grupo>=0&&grupo<4,'Grupo de cabelo desconhecido');
        if(grupo<0)assert.equal(peso,0,'A base do cabelo precisa ficar presa');
        else{
           const mecha=cabelo.get(grupo)||{raiz:false,ponta:false};
           mecha.raiz||=peso<.001;
           mecha.ponta||=peso>.99;
           cabelo.set(grupo,mecha)
        }
     }
     if(zona>=12&&zona<=15){
        assert(peso>=0&&peso<=1,'Peso de tecido fora do intervalo');
        const partes=tecido.get(zona)||{preso:0,livre:0};
        if(peso<.001)partes.preso++;
        if(peso>.9)partes.livre++;
        tecido.set(zona,partes)
     }
     for(let k=0;k<4;k++)f();
     for(let k=0;k<4;k++)if(b[p++]>=ossos)throw Error('osso inválido');
     const soma=f()+f()+f()+f();
     if(Math.abs(soma-1)>.015)throw Error('peso dos ossos '+soma+' no vértice '+j)
   }
   for(let l=0;l<(ator?2:1);l++){
     const ntri=i();assert(ntri>0&&ntri%3===0);
     for(let k=0;k<ntri;k++){
       const t=i();if(t<0||t>=n)throw Error('índice de triângulo inválido')
     }
   }
   return n
 }
 try{
   if(ator){
     assert.equal(i(),0x4d415232);assert(f()>0);ossos=i();assert(ossos>0);
     for(let j=0;j<ossos;j++){
       texto();const pai=i();assert(pai>=-1&&pai<ossos&&pai!==j);
       for(let k=0;k<16;k++)f()
     }
     malha();
     if(['kael','rio','atlas','espadachim'].includes(id)){
       for(const grupo of [0,1,2,...(id==='espadachim'?[3]:[])]){
          const mechas=[...cabelo].filter(([g])=>Math.floor(g)===grupo);
          assert(mechas.length>=2&&mechas.every(([,m])=>m.raiz&&m.ponta),'Faltam mechas com raiz presa e ponta móvel no grupo '+grupo)
       }
     }
     const n=i(),clipes=new Set();
     for(let j=0;j<n;j++){
       clipes.add(texto());const tempo=f(),contato=f(),quadros=i();
       assert(tempo>0&&contato>=0&&quadros>=2);
       for(let k=0;k<ossos*quadros*7;k++)f()
     }
     for(const nome of ['repouso','passo','corrida','ataque'])assert(clipes.has(nome));
     if(n!==4)for(const nome of ['direita','gancho','chute','pesado','salto','guarda','esquiva','esquerda','lateral','recuo','pouso'])assert(clipes.has(nome));
     if(id==='kael')for(const zona of [12,13,14,15]){
       const faixa=tecido.get(zona);
       assert(faixa?.preso&&faixa?.livre,'Falta a costura ou a ponta do tecido '+zona)
     }
   }else{
     assert.equal(i(),0x49534c31);
     const ilha=JSON.parse(texto());assert.equal(id,ilha.id);assert(ilha.pontos.length===3&&ilha.chefe);
     assert(Array.isArray(ilha.luzes));
     if(id==='east-foosha')assert(Number.isFinite(ilha.eixo.y)&&ilha.luzes.length>0);
     const bloqueado=ilha.obst.some(b=>b.w?Math.abs(b.x)<b.w+.34&&Math.abs(b.z-28)<b.d+.34:Math.hypot(b.x,b.z-28)<b.r+.34);
     assert(!bloqueado,'O capitão nasce em um obstáculo');
     const nx=i(),nz=i();assert.equal(nx,213);assert.equal(nz,205);
     assert(b.readFloatLE(p+4*(nx*(115+28)+129))>=.23,'O capitão nasce no mar');
     for(let j=0;j<nx*nz;j++)f();
     const geos=i();assert(geos>0);
     const tamanhos=Array.from({length:geos},()=>malha()),tipos=new Set();
     const lotes=i();assert(lotes>0);
     for(let j=0;j<lotes;j++){
       const geo=i(),tipo=i(),total=i();
       assert(geo>=0&&geo<geos&&tipo>=0&&tipo<=23&&tipo!==6&&tipo!==18&&total>=0);
       tipos.add(tipo);
       if([10,19,20,22,23].includes(tipo))assert(tamanhos[geo]>35,'Tecido sem subdivisões');
       for(let k=0;k<total;k++){for(let l=0;l<10;l++)f();p+=3}
     }
     if(id==='east-foosha')for(const t of [10,19,20,21,22,23])assert(tipos.has(t),'Falta superfície '+t);
   }
   assert.equal(p,b.length)
 }catch(e){throw Error(nome+' no byte '+p+' · '+e.message,{cause:e})}
}
for(const {id} of portos)verificar(id,false);
for(const id of atores)verificar(id,true);
console.log('Unity · '+portos.length+' portos, '+atores.length+' modelos e '+lista.length+' linhagens verificados.');
