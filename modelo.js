// Modelo articulado compartilhado pela criação, pelo porto e pela confirmação.
window.Estaleiro=(()=>{
const T=window.THREE;
const atual=window.Era?.p||JSON.parse(sessionStorage.getItem("personagemPendente")||'{}');
const paletas={
 pele:['#f8c093','#ffdbbc','#cb8254','#945132','#673526','#74bcc1','#b681ca'],
 cabelo:['#32253a','#f4e9d0','#743327','#c83e33','#148686','#fcb94a','#5d66b3'],
 olhos:['#129d98','#6e4228','#2867a2','#d97322','#824dac','#252037'],
 roupa:['#203c6a','#9f2338','#0a6365','#392758','#282833','#dcbd85','#faf8ea'],
 faixa:['#d7363e','#50bfc1','#ffad2f','#462050','#e9edf7','#56803f']
};
const tipos={rosto:['Angular','Suave','Quadrado'],nariz:['Curto','Reto','Fino'],boca:['Sorriso','Neutra','Séria'],especie:['Padrão','Variante II','Variante III'],altura:['Média','Baixa','Alta'],musculos:['Leve','Forte','Potente'],tatuagem:['Sem marca','Tinta tribal','Três cortes'],porte:['Ágil','Atlético','Robusto'],penteado:['Rebelde','Cacheado','Coque','Longo','Raspado'],olhar:['Firme','Gentil','Sério'],traje:['Capitão','Corsário','Viajante','Almirante'],acessorio:['Brincos','Tapa-olho','Óculos','Cicatriz','Barba'],chapeu:['Livre','Bandana','Tricórnio','Boina']};
const rotulos={rosto:'Rosto',nariz:'Nariz',boca:'Boca',especie:'Subtipo',altura:'Altura',musculos:'Musculatura',tatuagem:'Marca',pele:'Pele',cabelo:'Cor do cabelo',olhos:'Íris',roupa:'Casaco',faixa:'Lenço',porte:'Porte',penteado:'Cabelo',olhar:'Expressão',traje:'Traje',acessorio:'Detalhe',chapeu:'Cabeça'};
let dados=window.Bordo?.estado().modelo||atual?.modelo||{};
const limpar=modelo=>Object.fromEntries(Object.entries({...paletas,...tipos}).map(([k,arr])=>[k,paletas[k]?arr.includes(modelo[k])?modelo[k]:arr[0]:Number.isInteger(modelo[k])&&arr[modelo[k]]?modelo[k]:0]));
dados=limpar(dados);
function criar(config,roupa=[],info=Linhagens.atual()){
 config=Linhagens.fixar(config,info);const olhosVivos=[],mechas=[];
 const grupo=(pai,x=0,y=0,z=0)=>{const g=new T.Group();pai?.add(g);g.position.set(x,y,z);return g};
 const joelhos=[],cotovelos=[],capas=[];
 const raiz=grupo(),tronco=grupo(raiz,0,1.58),cabeca=grupo(tronco,0,1.67),bracos=[],pernas=[];
 const {pele,cabelo,olhos,faixa,traje}=config,casaco=config.roupa,metal='#efb238',preto='#191427',branco='#fff4d6',couro='#532c2a';
 const materiais=new Map();
 function mesh(p,g,c,x,y,z){
    if(!materiais.has(c))materiais.set(c,new T.MeshStandardMaterial({color:c,roughness:c===metal?.28:.82,metalness:c===metal?.5:0,side:T.DoubleSide}));
    const m=new T.Mesh(g,materiais.get(c));m.position.set(x,y,z);p.add(m);return m
 }
 function bola(p,c,x,y,z,w,h=w,d=w){
    const m=mesh(p,new T.SphereGeometry(1,20,14),c,x,y,z);m.scale.set(w,h,d);return m
 }
 function tubo(p,c,x,y,z,r,b,h,f=1){
    const m=mesh(p,new T.CylinderGeometry(r,b,h,24),c,x,y,z);m.scale.z=f;return m
 }
 function aro(p,c,x,y,z,r,t){return mesh(p,new T.TorusGeometry(r,t,7,30),c,x,y,z)}
 function tira(p,c,a,b,r,s=r){
   const v=new T.Vector3(...a),u=new T.Vector3(...b),dir=u.clone().sub(v);
   const m=tubo(p,c,...v.lerp(u,.5).toArray(),s,r,dir.length());
   m.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir.normalize());return m;
 }
 const veste=roupa.find(i=>i.equipado==='roupa'),arma=roupa.find(i=>i.equipado==='arma');
 const corArma=arma?.encanto?'#64ffff':branco;
 const porte=[.96,1.08,1.22][config.porte];
 tronco.scale.x=porte;
 // Botas, fivelas e abas traseiras.
 for(const k of [-1,1]){
   const perna=grupo(raiz,k*.199,1.59,0);pernas.push(perna);
   perna.rotation.z=k*.087;perna.rotation.y=k*.12;
   tubo(perna,preto,0,-.46,0,.208,.167,.9);
   bola(perna,preto,0,-.81,0,.178,.213,.18);
   const joelho=grupo(perna,0,-.81);joelhos.push(joelho);
   tubo(perna,couro,0,-1.16,0,.184,.142,.64);
   tubo(perna,couro,0,-.926,0,.226,.199,.185);
   tubo(perna,metal,0,-.86,0,.231,.23,.04);
   bola(perna,couro,0,-1.43,.085,.192,.165,.31);
   bola(perna,preto,0,-1.53,.09,.197,.076,.315);
   aro(perna,metal,0,-1.17,.16,.068,.016);
   for(const parte of perna.children.slice(perna.children.indexOf(joelho)+1)){parte.position.y+=.81;joelho.add(parte)}
   if(traje!==2){
     const pano=mesh(tronco,new T.CylinderGeometry(.4,.77,traje===1?.54:1.15,19,1,true,k<0?Math.PI:1.02,2.13),casaco,0,traje===1?-.18:-.46,0);
     pano.rotation.x=.23;pano.scale.z=.8;capas.push(pano);
     const orla=pano.clone();orla.geometry=new T.CylinderGeometry(.75,.77,.05,19,1,true,k<0?Math.PI:1.02,2.13);orla.material=materiais.get(metal);orla.position.y=traje===1?-.425:-1;orla.position.z=traje===1?-.06:-.13;tronco.add(orla);
   }
 }
 tubo(tronco,preto,0,.08,0,.382,.421,.31,.72);
 tubo(tronco,traje===1?preto:branco,0,.675,0,.512,.326,.92,.68);
 tubo(tronco,casaco,0,.66,-.06,.532,.368,.98,.65);
 for(const k of [-1,1]){
   tira(tronco,casaco,[k*.195,.22,.172],[k*.367,1.08,.179],.138,.206);
   tira(tronco,metal,[k*.111,.24,.276],[k*.213,1.05,.372],.021);
   tira(tronco,traje===3?branco:metal,[k*.16,.76,.38],[k*.39,1.17,.205],.038,.11);
   for(let i=0;i<3;i++)bola(tronco,metal,k*(.24+i*.034),.422+i*.18,.32+i*.029,.04);
   const bra=grupo(tronco,k*.484,1.02,0);bracos.push(bra);bra.rotation.z=k*.215;
   const manga=traje===2?branco:casaco;
   bola(bra,manga,0,-.05,0,.192,.2,.217);
   tubo(bra,manga,0,-.31,0,.18,.138,.49);
   bola(bra,manga,0,-.56,0,.139,.151,.145);
   const cot=grupo(bra,0,-.56);cotovelos.push(cot);
   tubo(bra,traje===1?pele:manga,0,-.732,.036,.15,.132,.386).rotation.x=-.18;
   tubo(bra,traje===2?couro:casaco,0,-.86,.055,.168,.151,.24);
   for(const h of [-.75,-.907])tubo(bra,metal,0,h,.056,.173,.167,.037);
   bola(bra,pele,0,-1.092,.09,.126,.167,.135);
   bola(bra,pele,-k*.08,-1.043,.17,.079,.093,.07);
   for(const parte of bra.children.slice(bra.children.indexOf(cot)+1)){parte.position.y+=.56;cot.add(parte)}
   if(traje===0||traje===3||veste){
     bola(bra,veste?'#76cfd7':metal,0,.071,0,.253,.098,.257);
     bola(bra,casaco,0,.119,0,.214,.057,.217);
     for(let j=0;j<7;j++){
       const a=j*.45;
       tubo(bra,metal,k*Math.sin(a)*.212,-.007,Math.cos(a)*.204,.025,.038,.188);
     }
   }
 }
 tubo(tronco,faixa,0,.306,0,.406,.422,.18,.8);
 tubo(tronco,couro,0,.16,0,.432,.43,.15,.792);
 mesh(tronco,new T.BoxGeometry(.234,.164,.068),metal,0,.16,.352);
 mesh(tronco,new T.BoxGeometry(.142,.085,.08),couro,0,.16,.36);
 bola(tronco,faixa,.329,.26,.205,.122);
 tira(tronco,faixa,[.346,.265,.2],[.51,-.43,.295],.068,.119);
 tubo(tronco,pele,0,1.23,0,.222,.192,.372);
 for(let i=0;i<2;i++)aro(tronco,faixa,0,1.133+i*.083,0,.313,.094).rotation.x=1.51+i*.146;
 const echarpe=grupo(tronco,-.22,1.18,-.25);
 tira(echarpe,faixa,[0,0,0],[-.71,-.44,-.47],.089,.15);
 tira(echarpe,faixa,[-.71,-.44,-.47],[-1.13,-.47,-.35],.147,.015);
 bola(tronco,metal,0,1.046,.383,.077);
 aro(tronco,metal,0,.92,.39,.064,.018);
 // Rosto com mandíbula e traços modelados.
 const cara=bola(cabeca,pele,0,.095,0,.632,.649,.589);
 const pos=cara.geometry.attributes.position;
 for(let i=0;i<pos.count;i++)if(pos.getY(i)<-.2)pos.setX(i,pos.getX(i)*(1+(pos.getY(i)+.2)*[.39,.29,.15][config.rosto]));
 cara.geometry.computeVertexNormals();
 for(const k of [-1,1]){
   bola(cabeca,pele,.594*k,.006,-.003,.104,.162,.107);
   const olho=grupo(cabeca,k*.226,.087,.536);olho.rotation.y=k*.36;olhosVivos.push(olho);
   const serio=config.olhar===2;
   bola(olho,preto,0,.015,-.002,.165,serio?.085:.122,.04).rotation.z=k*.12;
   bola(olho,'#fff8ee',0,.001,.005,.158,serio?.08:.116,.04);
   bola(olho,preto,-k*.018,.003,.042,.078,serio?.082:.109,.021);
   bola(olho,olhos,-k*.018,.002,.052,.067,serio?.07:.099,.022);
   bola(olho,preto,-k*.018,.015,.068,.041,.067,.015);
   bola(olho,'#ffffff',-.043,.049,.081,.023);
   tira(olho,cabelo,[-k*.14,config.olhar===1?.18:.145,-.008],[k*.13,.216,-.038],.032,.019);
   tira(olho,preto,[-k*.14,.066,.026],[k*.155,.117,.003],.019,.021);
   tira(olho,preto,[k*.125,.098,.01],[k*.215,.146,-.034],.022,.001);
   bola(olho,'#fffbe9',k*.025,-.058,.076,.011);
   aro(cabeca,metal,k*.629,-.148,.047,.076,.017);
   if(config.acessorio===2)aro(olho,metal,0,0,.078,.188,.019);
 }
 if(config.acessorio===1){
   bola(cabeca,preto,.226,.099,.556,.196,.161,.078).rotation.y=.35;
   tira(cabeca,preto,[.267,.1,.623],[-.495,.31,.409],.023);
 }else if(config.acessorio===2)tira(cabeca,metal,[-.096,.08,.648],[.096,.08,.648],.013);
 else if(config.acessorio===3)tira(cabeca,'#853e30',[.34,-.12,.456],[.214,-.28,.463],.016);
 else if(config.acessorio===4)bola(cabeca,cabelo,0,-.393,.224,.32,.214,.22);
 tira(cabeca,pele,[0,.014,.56],[0,-.096,.586],[.046,.064,.032][config.nariz],.032);
 bola(cabeca,pele,0,-.095,.58,.044,.037,[.044,.071,.037][config.nariz]);
 const r=[.042,0,-.03][config.boca];
 for(const k of [-1,1])tira(cabeca,'#622b23',[0,-.221,.521],[k*.132,-.212+r,.508],.014,.011);
 if(config.olhar===1&&!config.boca)bola(cabeca,'#84352e',0,-.212,.507,.092,.063,.023);
 // Mechas, penteados e chapéus.
 const estilo=config.penteado;
 bola(cabeca,cabelo,0,.318,-.152,.668,.574,.597);
 bola(cabeca,cabelo,0,.546,.015,.658,.339,.559);
 if(estilo!==4){
   for(let j=0;j<16;j++){
     const a=j*Math.PI/8,x=Math.sin(a),z=Math.cos(a),frente=z>.5;
     const h=frente?.25+Math.sin(j*12)*.09:estilo===3?.94:.438;
     const p=[.497*x,.628,.443*z-.02],u=[.615*x-.135,.51-h,.565*z-.055];
     if(estilo===1){
       bola(cabeca,cabelo,.54*x,.495,.449*z,.213,.245,.203);
       if(!frente)bola(cabeca,cabelo,.536*x,.228,.466*z,.202);
     }else{
       const mecha=tira(cabeca,cabelo,p,u,.204,.004);
       mecha.scale.z=.66;
       if(estilo===0&&frente&&j%2===0)tira(cabeca,cabelo,[p[0],.61,p[2]],[u[0]-.075,u[1]-.13,u[2]+.108],.159,.003);mechas.push([mecha,mecha.rotation.z]);
       if(estilo===0&&!frente)tira(cabeca,cabelo,p,[.862*x,.463+.169*Math.cos(j*11),.728*z],.165,.012);
     }
   }
   if(estilo===2){bola(cabeca,cabelo,0,.734,-.448,.324);aro(cabeca,faixa,0,.691,-.369,.246,.051).rotation.x=1.2}
 }
 if(config.chapeu===1)tubo(cabeca,faixa,0,.485,0,.694,.71,.207,.924);
 if(config.chapeu===2){
    const chap=grupo(cabeca,0,.77,0);chap.rotation.z=-.1;
    bola(chap,casaco,0,.089,0,.674,.395,.649);
    for(let j=0;j<3;j++){
      const lado=grupo(chap);lado.rotation.y=j*2*Math.PI/3;
      bola(lado,metal,0,.084,.499,.917,.317,.125);
      bola(lado,casaco,0,.069,.516,.888,.289,.125);
    }
    aro(chap,metal,0,.098,.638,.126,.025);bola(chap,metal,0,.098,.645,.066);
 }
 if(config.chapeu===3)bola(cabeca,faixa,0,.794,0,.746,.26,.689).rotation.z=.153;
 if(roupa.some(i=>i.equipado==="reliquia")){
   aro(tronco,metal,0,.875,.426,.093,.015);
   bola(tronco,"#37d9e7",0,.874,.43,.075);
 }
 if(roupa.some(i=>i.equipado==="acessorio")){
   tubo(bracos[0],metal,0,-.927,.055,.176,.176,.087);
   bola(bracos[0],"#ffde58",0,-.93,.219,.059);
 }
 if(arma){
   if(/espada|sabre|katana|lâmina|adaga/i.test(arma.nome)){
      const mao=grupo(cotovelos[0],0,-.62,.13);mao.rotation.x=1.11;
      tubo(mao,couro,0,0,0,.051,.051,.544);
      tubo(mao,metal,0,.254,0,.177,.177,.043);
      tira(mao,corArma,[0,.278,0],[0,1.88,0],.076,.011);
   }
   const eixo=grupo(tronco,-.377,.552,-.348);eixo.rotation.z=-.75;
   tubo(eixo,/espada|sabre|katana|lâmina|adaga/i.test(arma.nome)?preto:corArma,0,.23,0,.07,.085,1.85);
   tubo(eixo,couro,0,1.45,0,.064,.064,.58);
   if(/arco|besta/i.test(arma.nome)){
       mesh(eixo,new T.TorusGeometry(1.05,.047,6,24,2.44),couro,-.283,.39,0).rotation.z=-1.22;
       tira(eixo,branco,[.073,-.59,0],[.073,1.374,0],.012);
   }else if(/martelo|machado|porrete|maça/i.test(arma.nome)){
       tubo(eixo,metal,0,1.18,0,.248,.225,.63).rotation.z=1.57;
   }else if(/lança|arpão|tridente|naginata/i.test(arma.nome)){
       tira(eixo,metal,[0,1.14,0],[0,1.914,0],.178,.006);
   }else if(/arma|pistola|rifle|canhão/i.test(arma.nome))tubo(eixo,preto,0,1.52,0,.13,.122,.639);
   else tubo(eixo,metal,0,1.176,0,.235,.235,.058);
 }
 // Modelagem articulada, com as proporções de cada linhagem aplicadas por último.
 const corpo=Linhagens.montar({aro,tira,bola,tubo,grupo,T,mesh},{raiz,bracos,pernas,tronco,cabeca,echarpe,olhos:olhosVivos,mechas,joelhos,cotovelos,capas},config,info);
 cabeca.scale.multiplyScalar(.736);cabeca.position.y-=.075;
 tronco.scale.x*=.91;tronco.scale.z*=.91;
 if(info.id!=='sereia'){
    pernas.forEach(p=>{p.scale.y*=1.12;p.position.y*=1.12});
    corpo.base*=1.12;tronco.position.y=corpo.base
 }
 const variante=config.especie;
 if(info.id==='mink'&&variante){
   for(const k of [-1,1]){
     if(variante===1)bola(cabeca,cabelo,k*.55,1.046,.113,.157,.52,.125).rotation.z=-k*.178;
     else for(let i=0;i<3;i++)tira(cabeca,'#472539',[k*.54,.14-i*.12,.356],[k*.341,.09-i*.134,.46],.039,.004)
   }
 }
 if(['peixe','wotan','sereia'].includes(info.id)&&variante){
   for(let j=0;j<(variante===1?1:5);j++)tira(cabeca,variante===1?'#176283':'#ea665a',[(j-2)*.19*(variante-1),.5,.02],[(j-2)*.32*(variante-1),1.29-Math.sin(j)*.09,-.18],.207,.008)
 }
 return corpo;
}
function palco(el,config,op={}){
 if(!el||!T)return null;
 const canvas=document.createElement('canvas');
 const cena=new T.Scene(),camera=new T.OrthographicCamera(-2,2,2,-2,.01,50);
 const nivel=()=>Number(localStorage.onda_grafico||(localStorage.onda_leve==='1'?'0':'2')),leve=nivel()===0;
 let render;
 try{
   render=new T.WebGLRenderer({canvas,alpha:true,antialias:!leve,powerPreference:'low-power'});
 }catch{return null}
 const qualidade=()=>render.setPixelRatio(Math.min([1,1.3,1.8,2.5][nivel()]||1.8,devicePixelRatio));qualidade();addEventListener('qualidade',qualidade);
 const luz=new T.DirectionalLight(0xffe4c0,2.05),borda=new T.DirectionalLight(0xffdca2,3.1);
 luz.position.set(4,6,6);borda.position.set(-4,3,-5);
 cena.add(new T.HemisphereLight(0xfff6ee,0xb9acdc,1.72),luz,borda);
 const ancora=new T.Group();cena.add(ancora);
 let boneco,alvo=op.combate?.58:-.28,passo=0,zoom=false,ultimo=0,frame,visivel=true;
 function mudar(conf,itens=op.itens){
   if(boneco){ancora.remove(boneco.raiz);boneco.raiz.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})}
   boneco=criar(limpar(conf),itens,op.especie);ancora.add(boneco.raiz);passo=2;ajustar();
 }
 mudar(config);
 const abrigos=[],estilhacos=[];
 let gesto='',inicio=0,duracao=0;
 const local=new T.Group();cena.add(local);
 if(op.combate){
   local.rotation.y=.39;
   function tabua(p,cor,x,y,z,w,h,d){
      const m=new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshStandardMaterial({color:cor}));
      m.position.set(x,y,z);p.add(m);return m;
   }
   for(const k of [-1,1]){
      const abrigo=new T.Group();local.add(abrigo);abrigos.push(abrigo);
      abrigo.position.set(k*1.19,.39,.44);
      for(let i=0;i<4;i++)tabua(abrigo,i%2?'#af5f32':'#c98044',0,i*.185-.278,0,.685,.172,.635);
      for(let i of [-1,1]){
         tabua(abrigo,'#71402b',.33*i,0,.29,.087,.78,.11);
         tabua(abrigo,'#d7a24a',0,.327*i,0,.769,.075,.714)
      }
      tabua(abrigo,'#e6a35a',0,0,.348,.085,.855,.066).rotation.z=-.78;
   }
 }
 function quebrar(){
   const bloco=abrigos.find(a=>a.visible);
   if(!bloco)return;
   bloco.visible=false;
   if(Era.mov)for(const p of bloco.children){
      const pedaco=p.clone();local.add(pedaco);pedaco.position.add(bloco.position);
      estilhacos.push({p:pedaco,inicio:performance.now(),v:new T.Vector3(4*Math.random()-2,2+Math.random()*3,Math.random()-.5),base:pedaco.position.clone()});
   }
 }
 function agir(tipo){
   if(!op.combate)return;
   passo=2;
   if(tipo==='quebra'){quebrar();return}
   if(tipo==='reiniciar')abrigos.forEach(a=>a.visible=true);
   inicio=performance.now();gesto=tipo;duracao=tipo==='vitoria'?1600:tipo==='impacto'?310:480;
 }
 function animarLuta(ms,parado){
   const f=parado||!duracao?1:Math.min(1,Math.max(0,(ms-inicio)/duracao));
   const pulso=Math.sin(f*Math.PI),ataque=gesto==='ataque'||gesto==='especial',salto=gesto==='especial'||gesto==='vitoria';
   const arma=ataque?pulso:0,def=gesto==='defesa'?pulso:0,recuo=gesto==='impacto'?pulso:0;
   const levantar=salto?pulso:0;
   const {bracos,pernas,tronco,cabeca,raiz}=boneco;
   raiz.position.x=arma*.62-recuo*.29;raiz.position.y=levantar*.52-def*.09;
   tronco.rotation.y=arma*.72+def*.2;tronco.rotation.z=-arma*.19+recuo*.32;
   cabeca.rotation.x=def*.24-recuo*.24;
   bracos[0].rotation.x-=arma*1.91+def*1.86+levantar*1.05;
   bracos[1].rotation.x+=arma*.7-def*1.64-levantar*2.33;
   bracos[0].rotation.z=-.22+def*.75-levantar*.48;
   bracos[1].rotation.z=.22-def*.76+levantar*.66;
   pernas[0].rotation.x=arma*.63+def*.2;pernas[1].rotation.x=-arma*.45-levantar*.38;
   for(let i=estilhacos.length-1;i>=0;i--){
      const e=estilhacos[i],a=Math.max(0,(ms-e.inicio)/1000);
      e.p.position.copy(e.base).addScaledVector(e.v,a);e.p.position.y-=9.81*a*a;
      e.p.rotation.z=a*e.v.x*4;e.p.rotation.x=a*6;
      if(a>.7){local.remove(e.p);estilhacos.splice(i,1)}
   }
 }
 el.replaceChildren(canvas);canvas.tabIndex=0;canvas.setAttribute("aria-label","Gire com o dedo ou com as setas esquerda e direita");
 el.classList.add("fig3d");
 let arrasto=null;
 canvas.onpointerdown=e=>{arrasto=e.clientX;canvas.setPointerCapture(e.pointerId)};
 canvas.onpointermove=e=>{if(arrasto===null)return;alvo+=(e.clientX-arrasto)*.018;arrasto=e.clientX;passo=2};
 canvas.onlostpointercapture=canvas.onpointerup=canvas.onpointercancel=()=>arrasto=null;
 canvas.onkeydown=e=>{if(['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();alvo+=(e.key==='ArrowLeft'?-1:1)*Math.PI/2;passo=2}};
 const botoes=document.createElement('div');botoes.className='girar';
 botoes.innerHTML='<button type="button" aria-label="Girar à esquerda">↶</button><button type="button" aria-label="Aproximar ou afastar">360°</button><button type="button" aria-label="Girar à direita">↷</button>';
 if(!op.combate)el.append(botoes);
 [...botoes.children].forEach((b,i)=>b.onclick=()=>{if(i===1)zoom=!zoom;else alvo+=(i-1)*Math.PI/2;ajustar()});
 let fera;
 function forma(e){
   if(!op.combate)return;
   if(fera){fera.parent.remove(fera);fera.traverse(o=>{if(o.isMesh){o.geometry.dispose();o.material.dispose()}});fera=null}
   if(!e.detail){passo=5;return}
   fera=new T.Group();boneco.tronco.add(fera);
   const ave=e.detail==='Condor';
   function peca(x,y,z,w,h,d,ang,cor){
      const o=new T.Mesh(new T.ConeGeometry(w,h,9),new T.MeshStandardMaterial({color:cor}));
      o.position.set(x,y,z);o.rotation.z=ang;o.scale.z=d;fera.add(o)
   }
   for(const k of [-1,1]){
     if(ave){
       for(let j=0;j<7;j++)peca(k*(.64+j*.16),.65+j*.135,-.3,.205,1.7,.64,-k*.97,j%2?0x71bfd3:0x27476c)
     }else{
       peca(k*.53,2.36,.235,.264,.91,.81,-k*.38,0xffb44f);
       for(let j=0;j<3;j++)peca(k*(.51+j*.067),-.42,.31,.063,.63,1,3,0xffedba)
     }
   }
   passo=12;
 }
 if(op.combate)document.addEventListener('forma',forma);
 function ajustar(){
   if(!el.clientHeight||!el.clientWidth)return;
   const w=el.clientWidth,h=el.clientHeight;
   const f=boneco.altura;
   const d=zoom?1.55*f:Math.max(op.combate?2.55:2.65,2.49*f,Math.max(op.combate?1.87:1.46,1.15*f)*h/w);
   camera.left=-d*w/h;camera.right=d*w/h;camera.top=d;camera.bottom=-d;
   camera.position.set(0,zoom?3.34*f:Math.max(d*.77,f*2.115),9);camera.updateProjectionMatrix();render.setSize(w,h,false);passo=3;
 }
 const ro=new ResizeObserver(ajustar);ro.observe(el);
 const io=new IntersectionObserver(([i])=>{visivel=i.isIntersecting;passo=2});io.observe(el);
 ajustar();
 function animar(ms){
   frame=requestAnimationFrame(animar);
   if(!visivel||document.hidden||ms-ultimo<[58,39,32,16][nivel()])return;
   const parado=localStorage.porto_movimento==='nao'||matchMedia('(prefers-reduced-motion: reduce)').matches;
   if(parado&&passo<=0&&Math.abs(alvo-ancora.rotation.y)<.002)return;
   ultimo=ms;passo--;
   const t=parado?0:ms*.002;
   ancora.rotation.y+=(alvo-ancora.rotation.y)*(arrasto!==null||parado?1:.22);
   boneco.tronco.position.y=boneco.base+Math.sin(t)*.014;
   if(fera)fera.rotation.y=Math.sin(t*1.9)*.16;
   const piscar=parado?1:Math.min(1,Math.abs(ms%3780-1580)/87);
   for(const olho of boneco.olhos)olho.scale.y=.07+.93*piscar;
   for(const [m,angulo] of boneco.mechas)m.rotation.z=angulo+Math.sin(t*2.3)*.037;
   for(const [i,a] of boneco.asas.entries())a.rotation.y=(i?1:-1)*(.19+.115*Math.sin(t*.87));
   boneco.cabeca.rotation.y=Math.sin(t*.48)*.057;
   boneco.echarpe.rotation.y=Math.sin(t)*.16;
   boneco.bracos[0].rotation.x=-.18+Math.sin(t)*.042;
   boneco.bracos[1].rotation.x=.045+Math.sin(t)*.034;
   if(op.combate)animarLuta(ms,parado);
   render.render(cena,camera)
 }
 animar(50);
 return {mudar,agir,destruir(){cancelAnimationFrame(frame);ro.disconnect();document.removeEventListener('forma',forma);removeEventListener('qualidade',qualidade);io.disconnect();render.dispose();render.forceContextLoss();el.replaceChildren()}};
}
function editor(el,salvar){
 const inicio={...dados};
 el.innerHTML='<div class="vitrine-modelo"></div><div class="op-modelo"><button type="button" class="surpresa">✦ Sortear visual</button></div>';
 const caixa=el.lastElementChild,modelo=palco(el.firstElementChild,dados,{itens:window.Era?.inventario()||[]});
 if(!modelo)el.firstElementChild.innerHTML='<p>Prévia 3D indisponível neste dispositivo. As escolhas ainda serão salvas.</p>';
 const selo=document.createElement("small");selo.className="selo-raca";el.prepend(selo);
 const escolha=document.getElementById('raca');
 if(escolha){
   const grupo=escolha.parentElement;
   grupo.querySelector("label").textContent="Raça · permanente após o cadastro";
   grupo.classList.add('definir-raca');el.prepend(grupo);
   escolha.addEventListener('change',atualizar)
 }
 function atualizar(){
   const info=Linhagens.atual();
   selo.textContent=info.nome+' · '+info.escala.toLocaleString("pt-BR")+'× · '+info.descricao;
   const travas=info.id==='lunar'?['pele','cabelo']:info.id==='sombra'?['olhos']:info.id==='cogumelo'?['chapeu']:info.id==='olho'?['chapeu','penteado']:[];
   const final=Linhagens.fixar(dados,info);
   modelo?.mudar(final);
   const sub=caixa.querySelector('[name=especie]');
   const animais=info.id==='mink'?['Felino','Coelho','Tigre']:['Recife','Tubarão','Coral'];
   sub.parentElement.hidden=!['peixe','wotan','sereia','mink'].includes(info.id);
   animais.forEach((v,i)=>sub.options[i].text=v);
   for(const [k,op] of Object.entries({...tipos,...paletas})){
      const campo=caixa.querySelector('[name="'+k+'"]');
      if(campo){
         campo.value=final[k];campo.disabled=travas.includes(k);
         if(k==='chapeu')campo.options[2].disabled=Linhagens.fixar({...dados,chapeu:2},info).chapeu!==2;
      }
      else caixa.querySelectorAll('[data-cor="'+k+'"]').forEach(b=>{b.disabled=travas.includes(k);b.setAttribute('aria-pressed',final[k]===b.dataset.valor)});
   }
 }
 for(const [k,op] of Object.entries({...tipos,...paletas})){
   const div=document.createElement('div');div.textContent=rotulos[k];
   if(tipos[k]){
     const select=document.createElement('select');select.name=k;select.setAttribute('aria-label',rotulos[k]);
     op.forEach((v,i)=>select.add(new Option(v,i)));div.append(select);
     select.onchange=()=>{dados[k]=+select.value;atualizar()};
   }else{
     div.className="tintas";
     op.forEach((v,i)=>{
       const b=document.createElement("button");b.type='button';b.dataset.cor=k;b.dataset.valor=v;b.style.background=v;b.setAttribute('aria-label',rotulos[k]+' '+(i+1));b.onclick=()=>{dados[k]=v;atualizar()};div.append(b)
     })
   }
   caixa.append(div)
 }
 caixa.firstElementChild.onclick=()=>{for(const [k,arr] of Object.entries({...tipos,...paletas})){const i=Math.floor(Math.random()*arr.length);dados[k]=paletas[k]?arr[i]:i}atualizar()};
 atualizar();
 return (confirmar=false)=>{if(confirmar)salvar?.(Linhagens.fixar(dados,Linhagens.atual()));else dados=inicio;modelo?.destruir()};
}
return {palco,editor,criar,limpar,aparencia:()=>Linhagens.fixar(dados,Linhagens.atual())};
})();
