// Motor visual do porto e da aventura. O jogo continua dono do estado e da rede.
// A passagem JS -> WebAssembly é síncrona. Apenas malhas novas são serializadas.
(()=>{
'use strict';
const T=window.THREE, versao='oficial1';
const raiz=new URL('./',document.currentScript.src);
const classico=new URLSearchParams(location.search).get('classico')==='1';
const produto=nome=>new URL('unity/Build/Web.'+nome+'?v='+versao,raiz).href;
const nivel=()=>Math.max(0,Math.min(3,Number(localStorage.onda_grafico??(localStorage.onda_leve==='1'?0:matchMedia('(pointer:coarse)').matches?1:2))||0));
const texto=new TextEncoder();
class Pacote {
 constructor(tipo){
    this.o=0;this.reservar(4096);this.i(tipo)
 }
 reservar(n){
    if(this.o+n<=(this.data?.length||0))return;
    const tamanho=Math.max(this.o+n,(this.data?.length||0)*2);
    if(tamanho>33554432)throw Error('Modelo muito grande para a ilha');
    const bytes=new Uint8Array(tamanho);
    if(this.data)bytes.set(this.data);
    this.data=bytes;this.buf=new DataView(bytes.buffer)
 }
 i(n){this.reservar(8);this.buf.setInt32(this.o,n,true);this.o+=4}
 f(n){this.reservar(8);this.buf.setFloat32(this.o,n,true);this.o+=4}
 v(p){this.f(p.x);this.f(p.y);this.f(p.z)}
 cor(c){for(const n of [c.r,c.g,c.b])this.data[this.o++]=Math.round(255*Math.sqrt(Math.max(0,Math.min(1,n))))}
 texto(s){const b=texto.encode(s);this.i(b.length);this.reservar(b.length);this.data.set(b,this.o);this.o+=b.length}
 fim(){return this.data.subarray(0,this.o)}
}
const branco=new T.Color(0xffffff),cor=new T.Color(),v=new T.Vector3();
function empacotar(item){
 if(item.b){
    const p=new Pacote(0x4d415232);
    MalhaUnity.gravar(p,item.b,item.fera,1);
    p.i(0); // A pose vem da ação atual do jogo.
    return p.fim()
 }
 const g=item, a=g.attributes,p=new Pacote(0x4d415230);
 p.i(a.position.count);
 for(let j=0;j<a.position.count;j++){
    p.v(v.fromBufferAttribute(a.position,j));p.v(v.fromBufferAttribute(a.normal,j));
    p.cor(a.color?cor.fromBufferAttribute(a.color,j):branco);p.f(0)
 }
 const indices=MalhaUnity.triangulos(g);
 p.i(indices.length);
 for(let i=0;i<indices.length;i++)p.i(indices[i]);
 return p.fim()
}
const elenco=new WeakMap();
let chave=1;
function registrar(b,conf,perfil){
 const fera=!!b.mesh,raiz=fera?b.mesh:b.raiz;
 if(elenco.has(raiz))return elenco.get(raiz);
 if(!fera)MalhaUnity.preparar(b,Linhagens.fixar(Estaleiro.limpar(conf),perfil),'');
 const rig=(fera?b.mesh:b.malha).skeleton;
 const item={b,fera,ossos:rig.bones,id:chave++};
 elenco.set(raiz,item);
 return item
}
function ponte(ilha,estado,falha){
 const quadro=new Float32Array(131072),objetos=new Map(),vistos=new WeakSet();
 const olho=new T.Vector3(),rot=new T.Quaternion(),esc=new T.Vector3(),rumo=new T.Vector3();
 const impacto=new Float32Array(7);
 let i=0,pagina,pedido,anterior,adicionados=0;
 const vet=a=>{quadro[i++]=a.x;quadro[i++]=a.y;quadro[i++]=a.z};
 const trs=(p,q,s)=>{vet(p);vet(q);quadro[i++]=q.w;vet(s)};
 function dados(id){
    if(!id)return pagina;
    if(pedido&&id===anterior){const bytes=pedido;pedido=null;return bytes}
    const item=objetos.get(id);
    if(!item)return null;
    try{anterior=id;return pedido=empacotar(item)}
    catch(e){falha(e);return null}
 }
 function escrever(o,tempo,cam,interior){
    if(!o.visible)return;
    const item=elenco.get(o);
    if(item){
       o.matrixWorld.decompose(olho,rot,esc);
       if(olho.distanceToSquared(cam.position)>53*53)return;
       // Distribui o custo de entrada dos figurantes pelos primeiros quadros.
       if(!vistos.has(o)){
          if(adicionados)return;
          adicionados++;vistos.add(o)
       }
       const {id,ossos,ator,b}=item;
       objetos.set(id,item);
       quadro[i++]=id;trs(olho,rot,esc);
       quadro[i++]=Math.max(0,1-6*Math.abs(tempo-(ator?.tomou??-5)));
       quadro[i++]=b.kit&&b.kit.perfil.tipo!=='punho'||b.acao&&tempo-b.acao.inicio<b.acao.duracao?1:0;
       quadro[i++]=ossos.length;
       for(const osso of ossos)trs(osso.position,osso.quaternion,osso.scale);
       return
    }
    if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&o.geometry.attributes.normal&&
       !o.material.isShaderMaterial&&o.material.visible!==false&&o.material.opacity>.12){
       const g=o.geometry,id=-g.id-1;
       objetos.set(id,g);quadro[i++]=id;
       quadro.set(o.matrixWorld.elements,i);i+=16;
       const c=cor.copy(o.material.color||branco).multiplyScalar(o.material.isMeshBasicMaterial?1.35:1);quadro[i++]=c.r;quadro[i++]=c.g;quadro[i++]=c.b
    }
    for(const filho of o.children)escrever(filho,tempo,cam,interior)
 }
 function desenhar(cena,cam,{base,p,hora,tempo=0,foco=0,risco,interior=false,qualidade=nivel()}){
    i=0;objetos.clear();adicionados=0;
    quadro[i++]=interior?2:1;quadro[i++]=interior?14:hora;quadro[i++]=+(qualidade>0);
    vet(p);vet(cam.position);vet(cam.getWorldDirection(rumo));
    quadro[i++]=cam.fov;quadro[i++]=cam.aspect;quadro[i++]=foco;
    quadro[i++]=risco?.position.x||0;quadro[i++]=risco?.position.z||0;
    quadro[i++]=risco?.scale.x||0;quadro[i++]=risco?.material.uniforms.progresso.value||0;
    quadro.set(impacto,i);i+=7;
    for(const o of cena.children){
       if(!o.visible||base?.has(o))continue;
       o.updateMatrixWorld(true);
       escrever(o,tempo,cam,interior)
    }
    if(i>quadro.length)throw Error('Cena muito grande para o navegador');
    pagina=new Uint8Array(quadro.buffer,0,i*4)
 }
 function emitir(p,h){
    impacto[0]++;impacto[1]=p.x;impacto[2]=p.y+h;impacto[3]=p.z;
    impacto[4]=rumo.x;impacto[5]=.3;impacto[6]=rumo.z
 }
 return {ilha,dados,estado,desenhar,emitir}
}
function abrir(canvas,ilha,aviso,visivel,erro){
 return new Promise((resolve,reject)=>{
   let carregou=false,encerrou=false,instancia;
   const falha=motivo=>{
     if(encerrou)return;
     encerrou=true;clearTimeout(limite);
     console.error('Unity · campanha',motivo);
     if(carregou)erro(motivo);else reject(motivo)
   };
   const limite=setTimeout(()=>falha('Tempo de espera esgotado ao abrir a ilha'),120000);
   const ponteJogo=ponte(ilha,msg=>{
      if(encerrou)return;
      if(msg==='carregado'){carregou=true;clearTimeout(limite);resolve(ponteJogo)}
      else if(msg==='visivel'){
         document.body.dataset.motor='unity';
         canvas.dataset.motor='unity';
         visivel()
      }else falha(msg)
   },falha);
   window.MareOficial=ponteJogo;
   const n=nivel();
   const config={
      dataUrl:produto('data'),frameworkUrl:produto('framework.js'),codeUrl:produto('wasm'),
      streamingAssetsUrl:new URL('UnityMare/Assets/StreamingAssets',raiz).href,
      companyName:'Estudio Mare',productName:'Ancient Cursed',productVersion:'1.0',
      devicePixelRatio:Math.min([.85,1.1,1.42,1.8][n],Math.max(1,devicePixelRatio),Math.sqrt((n===3?3700000:2300000)/(innerWidth*innerHeight))),
      showBanner:(msg,tipo)=>tipo==='error'?falha(msg):console.warn(msg)
   };
   const script=document.createElement('script');
   script.src=produto('loader.js');
   script.onerror=()=>falha('Falha ao baixar o Unity');
   script.onload=async()=>{
     try{
       instancia=await createUnityInstance(canvas,config,p=>aviso(p<1?'Unity · '+Math.floor(p*100)+'%':'Preparando a ilha'));
       if(encerrou)instancia.Quit()
     }catch(e){falha(e)}
   };
   aviso('Iniciando Unity');
   document.head.append(script);
   addEventListener('pagehide',e=>{if(!e.persisted){encerrou=true;clearTimeout(limite);instancia?.Quit()}},{once:true})
 })
}
function palco(alvo,config){
 const cais=document.getElementById('cais'),status=document.createElement('output');
 const cena=new T.Scene(),cam=new T.PerspectiveCamera(35,1,.07,450);
 const canvas=document.createElement('canvas'),girar=document.createElement('div');
 canvas.id='porto-unity';canvas.setAttribute('aria-hidden','true');
 cais.querySelector('.paisagem').after(canvas);alvo.classList.add('fig3d');
 status.className='carregar-porto';alvo.append(status,girar);
 girar.className='girar';
 girar.innerHTML='<button type="button" aria-label="Girar para a esquerda">↶</button><button type="button" aria-label="Ver de perto">＋</button><button type="button" aria-label="Girar para a direita">↷</button>';
 const altitudes=window.PortosUnity,ilha=Object.hasOwn(altitudes,Era.diario().ultima)?Era.diario().ultima:'east-foosha';
 let b,angulo=-.19,desejado=angulo,zoom=0,retrato=false,toque=null,anterior=0,ponteJogo,mostrando=true;
 function mudar(modelo){
    if(b){cena.remove(b.raiz);b.liberar()}
    const perfil=Linhagens.atual();
    b=Estaleiro.criar(modelo,Era.inventario(),perfil);
    registrar(b,modelo,perfil);
    b.raiz.scale.multiplyScalar(.474);
    b.raiz.position.set(0,altitudes[ilha][0],26);
    cena.add(b.raiz)
 }
 mudar(config);
 alvo.onpointerdown=e=>{
   if(e.target.closest('button'))return;
   toque=e.clientX;alvo.setPointerCapture(e.pointerId)
 };
 alvo.onpointermove=e=>{if(toque!==null){desejado+=(e.clientX-toque)*.013;toque=e.clientX}};
 alvo.onlostpointercapture=alvo.onpointercancel=alvo.onpointerup=()=>toque=null;
 girar.children[0].onclick=()=>desejado-=Math.PI*.5;
 girar.children[2].onclick=()=>desejado+=Math.PI*.5;
 girar.children[1].onclick=e=>{
    retrato=!retrato;e.currentTarget.textContent=retrato?'−':'＋';e.currentTarget.setAttribute('aria-label',retrato?'Ver corpo inteiro':'Ver de perto')
 };
 function quadro(ms){
    const dt=Math.min(.1,(ms-anterior)/1000);anterior=ms;
    if(mostrando&&!document.hidden){
       const t=Era.mov?ms*.001:0;
       angulo+=(desejado-angulo)*(1-Math.exp(-dt*14));
       zoom+=(+retrato-zoom)*(1-Math.exp(-dt*10));
       b.raiz.rotation.y=angulo;
       b.tronco.position.y=b.base+.013*Math.sin(t*2.15);
       Movimento.passos(b,0,0,0,0,0,0,{tempo:t});
       Movimento.pose(b,t);
       b.cabeca.rotation.y=.055*Math.sin(t*.85);
       b.mover(t);
       // Manter a câmera dentro da praça. Em telas estreitas, ampliar o
       // campo de visão evita recuar para dentro do relevo atrás do cais.
       const h=b.altura*1.98,y=b.raiz.position.y,estreito=innerWidth/innerHeight<.88;
       const distancia=h*((estreito?3.34:2.38)*(1-zoom)+(estreito?1.18:.93)*zoom);
       const alcance=Math.min(4.25,distancia);
       const centro=y+h*((estreito?.26:.49)*(1-zoom)+(estreito?.742:.814)*zoom);
       cam.fov=360/Math.PI*Math.atan(Math.tan(35*Math.PI/360)*distancia/alcance);
       const solo=altitudes[ilha],j=Math.floor(alcance);
       const piso=solo[j]+(solo[j+1]-solo[j])*(alcance-j);
       const cameraY=Math.max(centro+h*.081,piso+.39);
       cam.aspect=innerWidth/innerHeight;cam.position.set(0,cameraY,26+alcance);cam.lookAt(0,centro,26);
       ponteJogo.desenhar(cena,cam,{p:b.raiz.position,hora:16.7,tempo:t,foco:alcance})
    }
    requestAnimationFrame(quadro)
 }
 function mostrar(ver){mostrando=ver;canvas.hidden=!ver}
 const erro=()=>{canvas.hidden=true;status.textContent='Unity indisponível · recarregue o porto';girar.hidden=true};
 abrir(canvas,ilha,s=>status.textContent=s,()=>{status.remove();canvas.classList.add('pronto')},erro)
    .then(p=>{ponteJogo=p;requestAnimationFrame(quadro)}).catch(erro);
 return {mudar,mostrar}
}
window.CampanhaUnity={abrir,registrar,palco,classico}
})();
