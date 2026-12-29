// Inspeção compartilhada pelo armazém e pela mochila. Cria o modelo só quando solicitado.
window.Relicario=(()=>{
 const familias=[
  ['sabre',/espada|sabre|rapier|rapieira|adaga|katana|montante|facas|lâmina|meito/],
  ['haste',/tridente|lança|arpão|guandao|naginata|foice/],['pesada',/martelo|machado|maça |porrete|tonfa|bastão/],
  ['arco',/arco longo|arco de|besta |estilingue/],['fogo',/rifle|mosquete|pistola|canhão/],
  ['bolinho',/bolinho de arroz/],['pao',/pão de alho/],['atum',/atum grelhado/],['espeto',/espeto de javali/],
  ['banquete',/banquete dos gigantes/],['faixa',/bandagem/],['pomada',/pomada/],['kit',/kit médico/],
  ['frasco',/poção|elixir|tônico|soro|antídoto/],['fruta',/tangerina|laranja/],
  ['carne',/perna assada|pernil|espeto/],['tigela',/sopa|lámen|moqueca|caldo/],
  ['bau',/baú|cofre|arca\b|maleta/],['lente',/bússola|log pose|astrolábio|lupa|relógio|compasso/],
  ['anel',/anel\b|diadema|colar/],['escudo',/escudo|broche/],['livro',/livro|caderno|diário/],
  ['gema',/cristal|joia|núcleo|diamante/],['luneta',/luneta|telescópio/]
 ];
 const classe=i=>Equipagem.slot(i)?Equipagem.modelo(i):i.fruta?'fruta':familias.find(([,r])=>r.test(String(i.nome).toLowerCase()))?.[0];
 function escultura(item){
   if(Equipagem.slot(item))return Equipagem.vitrine(item);
   const T=THREE,grupo=new T.Group(),tipo=classe(item),n=item.nome.toLowerCase();
   const id=[...n].reduce((a,c)=>(Math.imul(a,31)+c.charCodeAt(0))>>>0,2);
   const ouro=0xffbf50,aco=0x98bdd8,prata=0xeefaff,bronze=0xb9652a,couro=0x703b2e,tinta=0x202844;
   const cor=[0x9e284a,0x4a7aee,0x682bae,0x1bada1,0xe9663a,0x2a5389][id%6];
   const pedra=item.encanto?0x7effd7:[0x18d4f9,0xfd434a,0xb27bff,0x43d899][id%4];
   const materiais=new Map();
   function criar(geo,c,x,y,z,sx=1,sy=1,sz=1,rz=0,rx=0){
      const metal=[ouro,aco,prata,bronze].includes(c);
      if(!materiais.has(c))materiais.set(c,new T.MeshStandardMaterial({color:c,metalness:metal?.54:.12,roughness:metal?.29:.5,emissive:c===pedra?pedra:0,emissiveIntensity:.4}));
      const obj=new T.Mesh(geo,materiais.get(c));
      obj.position.set(x,y,z);obj.rotation.set(rx,0,rz);obj.scale.set(sx,sy,sz);grupo.add(obj);return obj
   }
   const box=(c,...v)=>criar(new T.BoxGeometry(),c,...v);
   const tubo=(c,x,y,z,r,h,rz=0,topo=r)=>criar(new T.CylinderGeometry(topo,r,h,32),c,x,y,z,1,1,1,rz);
   const bola=(c,...v)=>criar(new T.SphereGeometry(1,32,20),c,...v);
   const aro=(c,x,y,z,r,f=.03,rx=0)=>criar(new T.TorusGeometry(r,f,10,56),c,x,y,z,1,1,1,0,rx);
   const joia=(x,y,z,r)=>criar(new T.OctahedronGeometry(r),pedra,x,y,z);
   const linha=(c,r,...pts)=>criar(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),36,r,8,false),c,0,0,0);
   const par=[-1,1],pi=Math.PI;
   function cabo(y,h,r=.082){
      tubo(tinta,0,y,0,r,h);
      for(let j=0;j<=7;j++)tubo(j===0||j===7?ouro:cor,0,y-h/2+j*h/7,0,r*1.08,.045,j===0||j===7?0:.26)
   }
   function placa(p,c,z=0,h=.07){
      const forma=new T.Shape(p.map(([x,y])=>new T.Vector2(x,y)));
      criar(new T.ExtrudeGeometry(forma,{depth:h,bevelThickness:.012,bevelSize:.013,bevelSegments:2}),c,0,0,z-h/2)
   }
   if(tipo==='sabre'){
      const l=/facas|adaga/.test(n)?1.22:2.8,w=/rapieira/.test(n)?.047:/montante/.test(n)?.205:.118;
      const d=/sabre|katana/.test(n)?.27:0;
      cabo(-.48,.85);tubo(ouro,0,-.986,0,.122,.134,0,.091);joia(0,-1.083,0,.095);
      placa([[-w,0],[-w,l*.58],[d-w,l*.94],[d+.021,l],[d+w,l*.88],[w,l*.57],[w,0]],/negro/.test(n)?tinta:aco);
      for(const k of par){
        placa([[w*.54,0],[w*.54,l*.58],[d+w*.45,l*.91],[d,l*.97],[d+w,l*.88],[w,l*.57],[w,0]],prata,k*.043,.003);
        linha(ouro,.032,[0,0,0],[k*.31,.048,0],[k*.48,.162,0]);joia(k*.48,.162,0,.057);
        for(let j=0;j<3+id%4;j++)box(ouro,0,.15+j*.092,.059*k,.044,.044,.01,.78);
      }
      tubo(ouro,0,0,0,.18,.081);bola(tinta,0,-.008,0,.158,.147,.162);joia(0,0,.16,.119);
      grupo.rotation.z=-.59
   }else if(tipo==='pesada'||tipo==='haste'){
      tubo(couro,0,0,0,.075,2.75);cabo(-.91,.82);tubo(ouro,0,1.13,0,.122,.24);
      if(/martelo/.test(n)){
         box(tinta,0,1.49,0,1.4,.67,.62);
         for(const k of par){box(aco,k*.74,1.49,0,.18,.73,.66);box(ouro,k*.51,1.49,0,.095,.69,.64);joia(0,1.49,k*.334,.214)}
      }else if(/machado|foice/.test(n)){
         placa([[0,1.68],[.84,1.93],[.98,1.45],[.84,.81],[.46,1.24],[0,1.32]],aco,0,.13);
         linha(prata,.035,[.84,.81],[.98,1.45],[.84,1.93])
      }else if(tipo==='haste'){
         placa([[-.142,1.64],[0,2.34],[.142,1.64],[0,1.32]],aco);joia(0,1.67,.069,.093);
         if(/tridente|arpão/.test(n))for(const k of par){
           linha(ouro,.046,[0,1.34,0],[k*.36,1.43,0],[k*.42,1.90,0]);tubo(aco,k*.42,2,0,.1,.37,0,0)
         }
      }else{tubo(tinta,0,.69,0,.124,1.47,0,.214);for(let j=0;j<5;j++)tubo(ouro,0,.76+j*.154,0,.19+j*.007,.04)}
      grupo.rotation.z=-.45
   }else if(tipo==='arco'){
      for(const k of par){
         linha(cor,.059,[0,0,0],[-.03,k*.54,0],[-.48,k*1.28,0],[-.54,k*1.64,0]);
         bola(ouro,-.54,k*1.64,0,.08,.099,.08)
      }
      cabo(0,.68);tubo(prata,-.54,0,0,.009,3.28);
      tubo(couro,0,0,.122,.023,1.7,pi/2);tubo(aco,.97,0,.122,.086,.311,-pi/2,0);
      if(/besta/.test(n))box(couro,-.38,-.09,.121,2,.17,.16);
      grupo.rotation.z=-.27
   }else if(tipo==='fogo'||tipo==='luneta'){
      const r=tipo==='luneta'?.275:/canhão/.test(n)?.312:.132;
      tubo(tinta,0,0,0,r,2,pi/2);
      for(const x of [-1,-.69,.22,.85,1])tubo(ouro,x,0,0,r+.035,.087,pi/2);
      tubo(tipo==='luneta'?pedra:0x070912,1.05,0,0,r*.81,.04,pi/2);
      if(tipo==='fogo'){
         box(couro,-.29,-r,0,1.55,.21,.28);box(couro,-.89,-.347-r,0,.31,.77,.275,-.3);
         aro(ouro,-.47,-r-.19,0,.161);
         if(/rifle/.test(n)){box(aco,-.32,r,0,.17,.33,.15);tubo(tinta,-.32,r+.23,0,.089,.78,pi/2)}
      }
      grupo.rotation.z=.49
   }else if(tipo==='bau'||tipo==='livro'){
      box(tipo==='livro'?prata:couro,0,0,0,1.81,1.24,.91);
      for(const k of par){
         box(tipo==='livro'?cor:tinta,0,k*.619,0,1.92,.117,1.02);
         box(ouro,.62*k,0,0,.087,1.402,1.032)
      }
      box(tinta,0,.164,0,1.89,.111,.99);box(ouro,0,.132,.546,.32,.34,.09);joia(0,.153,.6,.121)
   }else if(tipo==='escudo'||tipo==='lente'||tipo==='anel'){
      if(tipo==='anel'){
         aro(ouro,0,0,0,.82,.096);joia(0,.89,0,.25);for(const k of par)bola(aco,.28*k,.81,0,.086,.093,.086)
      }else{
         tubo(tinta,0,0,0,.89,.23).rotation.x=pi/2;
         aro(ouro,0,0,.11,.847,.064);aro(ouro,0,0,-.11,.847,.064);
         for(let j=0;j<24;j++){
            const a=j*pi/12;
            box(j%3?aco:ouro,Math.sin(a)*.693,Math.cos(a)*.693,.12,.025,j%3?.063:.141,.03,-a)
         }
         if(tipo==='lente'){
           aro(ouro,0,1.015,0,.145);
           for(const k of par)tubo(k>0?0xe82639:prata,0,.29*k,.165,.128,.57,k>0?0:pi,0)
         }else for(let j=0;j<4;j++)box(cor,0,0,.14,.63,.63,.051,pi*j/8);
         joia(0,0,.208,.144)
      }
   }else if(tipo==='fruta'){
      for(let j=0;j<9;j++){
         const a=pi*2*j/9;
         bola(item.fruta?cor:0xf98812,.44*Math.cos(a),0,.44*Math.sin(a),.46,.785,.46);
         if(item.fruta)aro(pedra,.899*Math.cos(a),0,.899*Math.sin(a),.147,.018).rotation.y=pi/2-a
      }
      linha(0x428c47,.056,[0,.58,0],[0,1,0],[.24,1.11,0]);bola(0x62ae48,-.242,.847,0,.35,.1,.167,-.44)
   }else if(tipo==='faixa'){
      tubo(0xf6ead2,0,0,0,.55,1.57).rotation.z=pi/2;
      for(let j=-2;j<3;j++)aro(0xd7c5ac,j*.395,0,0,.55,.018).rotation.y=pi/2;
      for(const k of par)for(let j=1;j<5;j++)aro(0xc7af89,k*.78,0,0,j*.123,.021).rotation.y=pi/2;
      box(0xf6ead2,0,-.52,.413,1.57,.048,1.067)
   }else if(tipo==='pomada'){
      tubo(0xf0dc92,0,0,0,.64,.83);aro(ouro,0,.41,0,.64,.052,pi/2);
      bola(0x9dbf3a,0,.427,0,.608,.198,.608);tubo(ouro,.882,-.046,.16,.661,.137,1.253);
      for(const k of par)bola(0x397c36,k*.124,.035,.634,.097,.226,.044,-k*.61)
   }else if(tipo==='kit'){
      box(couro,0,0,0,1.84,1.24,1.1);aro(couro,0,.687,0,.334,.076);
      for(const k of par){box(bronze,k*.657,0,0,.156,1.29,1.16);box(ouro,k*.657,.04,.61,.221,.174,.095)}
      box(0x3a8047,0,.107,.566,.681,.68,.057);
      box(prata,0,.108,.61,.484,.146,.078);box(prata,0,.11,.61,.146,.484,.079)
   }else if(tipo==='bolinho'){
      placa([[-.81,-.54],[-.717,.023],[-.182,.757],[.036,.803],[.25,.703],[.734,.029],[.794,-.54]],0xfff6d6,0,.922);
      for(let j=-2;j<=2;j++)for(let k=0;k<3;k++)bola(0xf5e7bf,j*.14,.093+k*.116,.472,.073,.063,.036,j+k);
      box(0x213427,0,-.272,0,.694,.643,1.01)
   }else if(tipo==='pao'||tipo==='atum'||tipo==='banquete'){
      const peixe=tipo==='atum',festa=tipo==='banquete';
      bola(festa?prata:couro,0,-.34,0,1.31,.145,.85);
      if(festa){
         bola(0xb14714,0,.224,0,.822,.661,.623);
         for(const k of par){
           bola(bronze,k*.69,.132,.293,.33,.446,.32,-k*.716);
           tubo(prata,k*.967,.452,.304,.068,.512,-k*.746)
         }
         for(let j=0;j<10;j++)bola(j%2?0xde9b34:0x722055,Math.sin(j)*1.02,-.097,Math.cos(j)*.552,.153,.164,.143)
      }else for(let j=-2;j<=2;j++){
         bola(peixe?0xb94323:0xbc662a,j*.379,.092,0,.338,.454,.594);
         bola(peixe?0xfc7672:0xf8d878,j*.379,.238,.159,.327,.331,.476);
         for(let k=-1;k<=1;k++)bola(peixe?couro:0x40892c,j*.379+k*.052,.504, .18+k*.22,.047,.075,peixe?.163:.051)
      }
   }else if(tipo==='espeto'){
      tubo(couro,0,0,0,.046,2.99);
      for(let j=-2;j<=2;j++){
        box(j%2?0xb94919:0xdf7321,0,j*.436,0,.728,.422,.68,j*.046).rotation.y=j*.32;
        aro(0x903512,0,j*.43,0,.381,.044,pi/2)
      }
      grupo.rotation.z=-.61
   }else if(tipo==='frasco'){
      const liquido=/soro/.test(n)?0x256af1:/elixir/.test(n)?0xe6a024:0xd41940;
      bola(liquido,0,-.26,0,.69,.73,.69);tubo(aco,0,.46,0,.231,.68);
      tubo(ouro,0,.68,0,.299,.122);tubo(couro,0,.88,0,.214,.224);
      aro(ouro,0,-.26,0,.691,.04,pi/2);
      for(const k of par){bola(cor,0,-.26,k*.691,.28,.28,.068);box(prata,0,-.26,k*.75,.087,.34,.04);box(prata,0,-.26,k*.75,.34,.087,.041)}
   }else if(tipo==='carne'){
      tubo(prata,0,0,0,.156,2.65);for(const k of par)for(const j of par)bola(prata,k*.13,j*1.29,0,.169,.18,.18);
      bola(bronze,0,.041,0,.734,.923,.734);
      for(let j=-1;j<=1;j++)aro(couro,0,j*.32,.0,.733-j*j*.033,.034,pi/2);
      grupo.rotation.z=-.59
   }else if(tipo==='tigela'){
      tubo(/lámen/.test(n)?0x38507a:couro,0,0,0,.58,.794,0,1.16);aro(ouro,0,.396,0,1.159,.039,pi/2);tubo(/algas/.test(n)?0x40672d:/moqueca/.test(n)?0xd95a17:bronze,0,.408,0,1.124,.017);
      if(/lámen/.test(n)){
        bola(0xfff8e7,.26,.52,.36,.327,.129,.246);bola(0xffbb40,.26,.61,.36,.169,.092,.126);
        for(let j=0;j<4;j++)aro(0xf5d897,-.18,.436,-.2,.311+j*.096,.039,pi/2)
      }
      for(let j=0;j<9;j++)bola(j%2?0x8abc42:0xf1d092,Math.cos(j)*.67,.404,Math.sin(j)*.68,.195,.132,.137,j);
      for(const k of par)tubo(couro,.69+k*.1,.873,.072*k,.021,1.69,-.39)
   }else{criar(new T.OctahedronGeometry(),pedra,0,0,0,.7,1.19,.7);aro(ouro,0,0,0,.8,.03,1.14)}
   return grupo
 }


 let janela,render,quadro;
 function abrir(item){
    if(!classe(item))return;
    if(!janela){
       janela=document.createElement('dialog');janela.id='relicario';janela.setAttribute('aria-labelledby','titulo-relicario');
       janela.innerHTML=`<form method="dialog"><small></small><button aria-label="Fechar inspeção" autofocus>×</button></form>
         <div class="referencia-item"><span></span><h2 id="titulo-relicario"></h2></div><canvas aria-label="Arraste para girar o item"></canvas>
         <p>Arraste para girar · Ajuste a distância</p>
         <footer><button aria-label="Girar à esquerda">↶</button><input aria-label="Ampliar item" type="range" min="70" max="170" value="100"><button aria-label="Girar à direita">↷</button></footer>`;
       document.body.append(janela)
    }
    const T=window.THREE,c=janela.querySelector('canvas');
    try{render??=new T.WebGLRenderer({canvas:c,antialias:true,alpha:true})}
    catch{return RpgFeedback.aviso("Inspeção 3D indisponível",["Use um navegador com aceleração gráfica."])}
    const cena=new T.Scene(),camera=new T.PerspectiveCamera(34,1,.01,50),raiz=new T.Group(),peca=escultura(item);
    const volume=new T.Box3().setFromObject(peca).getBoundingSphere(new T.Sphere());
    peca.position.sub(volume.center);
    raiz.scale.setScalar(1/volume.radius);raiz.add(peca);cena.add(raiz);
    cena.add(new T.HemisphereLight(0xfafcff,0xcbabfa,1.86));
    for(const [x,y,z,cor,f] of [[-2,3,3,0xffefc8,3.4],[1,2,-2,0x93dfff,5.1],[1,-1,1,0xc1ebff,.87]]){
       const luz=new T.DirectionalLight(cor,f);luz.position.set(x,y,z);cena.add(luz)
    }
    janela.querySelector('small').textContent='Inspeção 3D · '+(item.raridade||'Comum');
    janela.querySelector('h2').textContent=item.nome;
    janela.querySelector('.referencia-item span').innerHTML=Bordo.icone(item);
    janela.style.setProperty('--joia',['#bcd2ee','#87f0ac','#53d1ff','#c4a8ff','#ffca58'][Era.raridades.indexOf(item.raridade)]||'#bcd2ee');
    janela.showModal();
    const zoom=janela.querySelector('input');zoom.value=100;
    let x=.28,y=-.31,arraste=null,ultimo=performance.now(),auto=Era.mov;
    function pintar(){
       cancelAnimationFrame(quadro);
       const agora=performance.now();if(auto)y+=Math.min(90,agora-ultimo)*.00044;ultimo=agora;
       raiz.rotation.set(x,y,0,'XYZ');
       camera.position.z=3.83*100/+zoom.value/Math.min(camera.aspect,1);
       render.render(cena,camera);
       if(auto&&janela.open)quadro=requestAnimationFrame(pintar)
    }
    function ajustar(){
       if(!c.clientHeight||!c.clientWidth)return;
       render.setPixelRatio(Math.min(devicePixelRatio,1.95));render.setSize(c.clientWidth,c.clientHeight,false);
       camera.aspect=c.clientWidth/c.clientHeight;camera.updateProjectionMatrix();pintar()
    }
    const ro=new ResizeObserver(ajustar);ro.observe(c);ajustar();
    c.onpointerdown=e=>{auto=false;arraste=[e.clientX,e.clientY];c.setPointerCapture(e.pointerId)};
    c.onpointermove=e=>{
       if(!arraste||!c.hasPointerCapture(e.pointerId))return;
       y+=(e.clientX-arraste[0])*.018;x+=(e.clientY-arraste[1])*.015;arraste=[e.clientX,e.clientY];pintar()
    };
    c.onlostpointercapture=()=>arraste=null;
    zoom.oninput=pintar;
    janela.querySelectorAll('footer button').forEach((b,i)=>b.onclick=()=>{auto=false;y+=(i?1:-1)*Math.PI/3;pintar()});
    c.addEventListener('webglcontextrestored',ajustar);
    janela.onclose=()=>{
       cancelAnimationFrame(quadro);ro.disconnect();c.removeEventListener('webglcontextrestored',ajustar);
       const materiais=new Set();
       peca.traverse(o=>{if(o.isMesh){o.geometry.dispose();materiais.add(o.material)}});
       for(const m of materiais)m.dispose();
       render.renderLists.dispose();c.onpointerdown=c.onpointermove=c.onlostpointercapture=zoom.oninput=janela.onclose=null;
       janela.querySelectorAll('footer button').forEach(b=>b.onclick=null)
    }
 }
 return {abrir,classe,escultura}
})();
