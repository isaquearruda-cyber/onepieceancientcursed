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
const tipos={barba:['Rosto liso','Bigode','Cavanhaque','Barba curta','Barba longa'],rosto:['Angular','Suave','Quadrado'],nariz:['Curto','Reto','Fino'],boca:['Sorriso','Neutra','Séria'],especie:['Padrão','Variante II','Variante III'],altura:['Média','Baixa','Alta','Muito baixa','Muito alta'],musculos:['Leve','Definida','Forte','Máxima'],ombros:['Naturais','Estreitos','Largos'],cintura:['Natural','Fina','Larga'],quadris:['Naturais','Estreitos','Largos'],pernas:['Médias','Curtas','Longas'],bracos:['Médios','Curtos','Longos'],tronco:['Médio','Curto','Longo'],tatuagem:['Sem marca','Tinta tribal','Três cortes'],porte:['Esguio','Atlético','Robusto','Corpulento','Ampulheta','Titã'],penteado:['Rebelde','Curto','Coque','Longo','Raspado'],olhar:['Firme','Gentil','Sério'],traje:['Capitão','Corsário','Viajante','Almirante'],acessorio:['Brincos','Tapa-olho','Óculos','Cicatriz','Sem acessório'],chapeu:['Livre','Bandana','Tricórnio','Boina']};
const rotulos={barba:'Barba',rosto:'Rosto',nariz:'Nariz',boca:'Boca',especie:'Subtipo',altura:'Altura',musculos:'Musculatura',tatuagem:'Marca',pele:'Pele',cabelo:'Cor do cabelo',olhos:'Íris',roupa:'Tecido',faixa:'Faixa',porte:'Tipo de corpo',ombros:'Ombros',quadris:'Quadril',cintura:'Cintura',pernas:'Pernas',bracos:'Braços',tronco:'Tronco',penteado:'Cabelo',olhar:'Expressão',traje:'Traje',acessorio:'Detalhe',chapeu:'Cabeça'};
let dados=window.Bordo?.estado().modelo||atual?.modelo||{};
const limpar=(modelo={})=>Object.fromEntries(Object.entries({...paletas,...tipos}).map(([k,arr])=>[k,paletas[k]?arr.includes(modelo[k])?modelo[k]:arr[0]:Number.isInteger(modelo[k])&&arr[modelo[k]]?modelo[k]:k==='barba'&&modelo.acessorio===4?3:k==='porte'?1:0]));
dados=limpar(dados);
// Ombro, tórax, abdômen, pelve, profundidade, coxa, braço e proporção das pernas.
const moldes=[
 [.396,.38,.266,.311,.222,.159,.12,1.03],  // esguio
 [.499,.478,.323,.369,.268,.188,.158,1],  // atlético
 [.614,.564,.426,.439,.337,.227,.193,.96], // robusto
 [.421,.431,.428,.469,.323,.235,.154,.926], // compacto
 [.409,.377,.257,.444,.24,.211,.124,1.058], // ampulheta
 [.694,.643,.358,.423,.359,.217,.226,.99]  // titã
];
function medidas(c,info){
 const [s,t,w,q,d,l,b,f]=moldes[c.porte];
 const forte=['gigante','ancestral','buco','wotan','numan','meio','yetao'].includes(info.id);
 const a=[1,.89,1.12,.792,1.235][c.altura],u=[0,.52,1,1.38][c.musculos];
 const ajuste=k=>[1,.855,1.174][c[k]];
 const massa=forte?1.132:1,pernaLonga=info.id==='pernas',bracoLongo=info.id==='bracos';
 const ombro=(s+.047*u)*ajuste('ombros')*massa;
 const peito=Math.min(ombro*1.04,(t+.038*u)*massa*(.39+.61*ajuste('ombros')));
 const quadril=q*ajuste('quadris')*massa;
 const cintura=w*ajuste('cintura')*massa;
 const dorso=d*(1+.113*u)*(forte?1.07:1);
 const barriga=(c.porte===3?1.085:c.porte===5?.72:.858)*dorso*ajuste('cintura');
 const tamanhoPerna=info.id==='sereia'?1.61*a:1.94*(a*1.28-.28)*f*(pernaLonga?1.43:1)*(.5+.5*ajuste('pernas'));
 const coxa=tamanhoPerna*.486,canela=tamanhoPerna-coxa;
 const ombroY=1.109*(.32+.68*a)*(2-f)*(.5+.5*ajuste('tronco'));
 const pescoco=info.id==='pescoco'?.517:0;
 const compr=(.24+.76*a)*(bracoLongo?1.61:1)*(.35+.65*ajuste('bracos'));
 const perna=Math.min(quadril*.566,l*(1+.135*u)*massa*(.43+.57*ajuste('quadris')));
 const biceps=b*(1+.258*u)*massa;
 const cabeca=.51*(.76+.24*a)*(forte?1.05:1);
 const topo=tamanhoPerna+ombroY+.458+pescoco+cabeca*.87;
 return {ombro,peito,quadril,cintura,dorso,barriga,coxa,canela,base:tamanhoPerna,ombroY,pescoco,
   pescocoR:Math.min(.236,.143+.018*u+.115*(peito-.38)),braco:.601*compr,antebraco:.526*compr,
   perna,bota:perna*.61+.033,biceps,punho:.055+biceps*.442,cabeca,topo,altura:topo*info.escala/4.18,
   abertura:.124+Math.max(0,(quadril+biceps-ombro)*.87,(cintura+biceps-ombro)*1.16)}
}
function criar(config,roupa=[],info=Linhagens.atual()){
 config=Linhagens.fixar(limpar(config),info);
 if(window.Mare&&window.MareDados)return Mare.criar(config,roupa,info,medidas(config,info));
 const olhosVivos=[],mechas=[];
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
 // Medidas locais em torno das articulações. As mesmas medidas guiam a roupa e as armas.
 const veste=roupa.find(i=>i.equipado==='roupa'),arma=roupa.find(i=>i.equipado==='arma');
 const corArma=arma?.encanto?'#64ffff':branco;
 const m=medidas(config,info),{coxa,canela,quadril,cintura,peito,ombro,dorso,base,ombroY,braco,antebraco}=m;
 const {sin,cos,PI}=Math;
 tronco.position.y=base;
 cabeca.position.y=ombroY+.458+m.pescoco;
 // Uma superfície de seções elípticas interpoladas. Cada anel descreve altura, raios e centro.
 function esculpir(p,cor,aneis,dobra=0,n=20,detalhe=2){
   const xyz=[],indices=[],pontos=aneis.map(([y,x,z=x,c=0,d=0])=>[y,x,z,c,d]);
   const fim=(pontos.length-1)*detalhe;
   for(let j=0;j<=fim;j++){
      const i=Math.min(Math.floor(j/detalhe),pontos.length-2),u=j/detalhe-i;
      const [y,rx,rz,cx,cz]=pontos[i].map((b,k)=>{
         const a=pontos[Math.max(0,i-1)][k],c=pontos[i+1][k],d=pontos[Math.min(i+2,pontos.length-1)][k];
         return b+.5*u*(c-a+u*(2*a-5*b+4*c-d+u*(3*(b-c)+d-a)))
      });
      for(let l=0;l<n;l++){
         const t=2*PI*l/n,h=1+dobra*(sin(6*t+.8*y)+.32*cos(4*t+6*y));
         xyz.push(cx+sin(t)*rx*h,y,cz+cos(t)*rz*h);
         if(j){
            const a=(j-1)*n+l,b=(j-1)*n+(l+1)%n;
            indices.push(a,b,a+n,b,b+n,a+n)
         }
      }
   }
   for(let i=1;i<n-1;i++)indices.push(0,i+1,i,fim*n,fim*n+i,fim*n+i+1);
   const geo=new T.BufferGeometry();
   geo.setAttribute('position',new T.Float32BufferAttribute(xyz,3));geo.setIndex(indices);geo.computeVertexNormals();
   return mesh(p,geo,cor,0,0,0)
 }
 function cordao(p,cor,pontos,r=.011){
    const curva=new T.CatmullRomCurve3(pontos.map(v=>new T.Vector3(...v)));
    return mesh(p,new T.TubeGeometry(curva,pontos.length*3,r,5),cor,0,0,0)
 }
 const calca=traje===2?'#534044':'#25223a',bainha='#442c32',marinho='#12233d',pano=traje===2?'#fce6bf':casaco;
 const dourado=veste?.encanto?'#9bd6ff':'#ffcf6d';
 const aco='#afc8d9',fio='#fff5c7';
 const perneira=m.perna,pernaX=quadril*.51;
 for(const k of [-1,1]){
   const perna=grupo(raiz,k*pernaX,base,0);pernas.push(perna);
   perna.rotation.z=k*.056;perna.rotation.y=k*.077;
   const largura=perneira,joelho=grupo(perna,0,-coxa,.024);joelhos.push(joelho);
   esculpir(perna,calca,[
    [-coxa-.048,largura*.69,largura*.78,0,.027],[-coxa+.071,largura*.74,largura*.86,0,.032],
    [-coxa*.72,largura*.78,largura*.9,k*.014,.006],[-coxa*.42,largura,largura*1.2,k*.012,.017],
    [-coxa*.24,largura*1.08,largura*1.23,0,.003],[-.06,quadril*.506,largura*1.23,0,-.032],[.116,quadril*.471,largura*.88]
   ],.027);
   cordao(perna,bainha,[[k*largura*.71,-coxa,.021],[k*largura*1.07,-coxa*.51,.013],[k*quadril*.51,.015,0]],.013);
   bola(joelho,calca,0,0,.007,largura*.725,largura*.85,largura*.82);
   const bota=m.bota;
   esculpir(joelho,bainha,[
    [-canela+.094,bota*.8,bota*.87,0,-.044],[-canela+.22,bota*.75,bota*.86,0,-.04],
    [-canela*.62,bota*.86,bota*1.04,0,-.065],[-canela*.37,bota*1.07,bota*1.24,0,-.087],[-.12,bota,bota*1.02,0,-.058],[-.042,bota*.88,bota*.9,0,-.023]
   ],.035);
   for(const [h,r] of [[-.125,1.15],[-canela+.258,.92]]){
     tubo(joelho,couro,0,h,-.054,bota*r,bota*r*.97,.098,1.1);
     tubo(joelho,dourado,0,h+.045,-.054,bota*r*1.016,bota*r,.018,1.1);
     mesh(joelho,new T.BoxGeometry(.042,.079,.105),metal,k*bota*r,h,-.022)
   }
   esculpir(joelho,couro,[[-canela+.027,bota,.254,0,.073],[-canela+.103,bota*1.016,.243,0,.073],[-canela+.165,bota*.849,.182,0,.027],[-canela+.238,bota*.73,bota*.79,0,-.044]]);
   esculpir(joelho,preto,[[-canela,bota*1.012,.255,0,.073],[-canela+.051,bota*1.045,.262,0,.073]]);
   bola(joelho,metal,0,-canela+.079,.286,bota*.7,.043,.057);
   for(const j of [.31,.39,.47])tubo(joelho,couro,0,-canela*j,-.053,bota*1.085,bota*1.04,.049,1.24);
   for(const v of [.26,.48])tubo(joelho,metal,0,-canela*v,-.069,bota*1.11,bota*1.1,.014,1.24);
 }
 const h=ombroY,z=dorso,prof=m.barriga;
 const torso=[
    [-.135,quadril*.88,z*.87,0,-.031],[.047,quadril,z*.99,0,-.025],[.23,cintura,prof,0,.008],
    [h*.41,cintura*.987,prof*1.01,0,.012],[h*.58,(cintura+peito)*.485,(prof+z)*.493,0,.01],
    [h*.78,peito*.987,z*1.055,0,.018],[h*.913,peito,z*1.04],[h,ombro*.98,z*.81,0,-.012],
    [h+.079,ombro*.86,z*.68,0,-.02],[h+.177,m.pescocoR,z*.54]
 ];
 esculpir(tronco,pano,torso,.016,32);
 esculpir(tronco,pele,[[h+.014,m.pescocoR*1.43,m.pescocoR*1.2],[h+.197,m.pescocoR,m.pescocoR,0,-.009],[h+.411+m.pescoco,m.pescocoR*1.013,m.pescocoR*.95]]);
 const corte=traje===3?.83:traje===0?.63:.28;
 const tons=[casaco,marinho,'#876243','#234960'];
 const cauda=grupo(tronco,0,.152,-.045);
 for(const k of [-1,1]){
    // Abas abertas com dobra na costura e vivo em toda a borda.
    const aba=grupo(cauda,0,0,0);capas.push(aba);
    const panoXYZ=[],ouroXYZ=[],idx=[],picos=[];
    for(let j=0;j<12;j++){
      const v=j/11;
      for(let i=0;i<=16;i++){
         const f=i/16,t=(PI-.49-.48*v)*f+.49+.48*v;
         const y=-v*(corte+.158+.217*sin(f*PI))-.015;
         const d=.038*v*sin(18*f+.82*v),x=k*sin(t)*(quadril+.073+v*.223+d);
         const folga=Math.max(z+.13,perneira*1.35+quadril*.36+.083);
         const zz=cos(t)*(folga+v*.16+d)-.096*v;
         const n=j*17+i;panoXYZ.push(x,y,zz);
         if(i===0)picos.push([x,y,zz+.007]);
         if(j===11)ouroXYZ.push([x,y+.013,zz]);
         if(j&&i)idx.push(n-18,n-17,n,n-18,n,n-1)
      }
    }
    const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(panoXYZ,3));g.setIndex(idx);g.computeVertexNormals();
    mesh(aba,g,tons[traje],0,0,0);
    cordao(aba,dourado,ouroXYZ,.014);cordao(aba,metal,picos,.011);
    const lapela=[[.098*cintura*k,.24,prof+.01],[.184*peito*k,h*.58,(prof+z)*.508+.01],[.31*peito*k,h*.86,z*1.035+.018],[.55*ombro*k,h,z*.7],[.2*k,h+.128,z*.58]];
    cordao(tronco,marinho,lapela,.051);
    cordao(tronco,dourado,lapela.map(([x,y,v])=>[x-.024*k,y,v+.048]),.011);
    for(let j=0;j<3;j++){
       const v=(.44+j*.175);
       bola(tronco,metal,k*peito*(.31+j*.064),v*h,.96*(prof*(1-j*.5)+z*j*.5)+.012,.029,.029,.023)
    }
    const brazo=grupo(tronco,k*ombro,h,0);bracos.push(brazo);brazo.rotation.z=k*m.abertura;
    const cot=grupo(brazo,0,-braco,0);cotovelos.push(cot);
    const manga=traje===1?pele:pano,b=m.biceps,p=m.punho;
    esculpir(brazo,manga,[
      [-braco-.04,p*.936,p*1.01],[-braco+.089,b*.734,b*.79,0,.002],
      [-braco*.59,b*.95,b*1.12,0,.032],[-braco*.42,b,b*1.137,0,.018],
      [-braco*.31,b*.98,b*.989],[-.082,b*1.17,b*1.161,k*.015,-.012],[.045,b*1.12,b*1.081],
      [.116,b*.85,b*.7,-k*.034,-.014],[.16,b*.44,b*.41,-k*.041,-.014]
    ],traje===1?0:.022);
    bola(cot,manga,0,0,0,p,p,p);
    esculpir(cot,manga,[[-antebraco,p*.718,p*.709,0,.052],[-antebraco*.63,p*.913,p*.97,0,.045],[-antebraco*.34,p*1.137,p*1.26,0,.017],[-.043,p,p*1.04]]);
    esculpir(cot,marinho,[[-antebraco+.02,p*.94,p*.924,0,.05],[-antebraco+.112,p*.9,p*.99,0,.048],[-antebraco*.55,p*1.086,p*1.116,0,.036]]);
    for(const v of [.55,.88])tubo(cot,dourado,0,-antebraco*v,.04,p*(v>.6?.96:1.117),p*(v>.6?.947:1.117),.024,1.03);
    const maoY=-antebraco-.074;
    bola(cot,couro,0,maoY,.055,p*.75,.125,p*.835);
    for(let j=0;j<4;j++)bola(cot,bainha,-k*p*.32,maoY-.072,.141-j*.045,.061,.075,.031);
    bola(cot,couro,-k*p*.59,maoY,.125,.05,.087,.047).rotation.x=-.3;
    if(traje===0||traje===3||veste){
        esculpir(brazo,veste?aco:marinho,[[.016,b*1.31,b*1.45],[.11,b*1.23,b*1.37],[.172,b*.83,b*.97],[.186,b*.39,b*.49]]);
        tubo(brazo,dourado,0,.059,0,b*1.325,b*1.36,.029,1.106);
        for(let j=0;j<7;j++){
           const a=j*.41+.35;
           tira(brazo,metal,[k*sin(a)*b*1.32,.038,cos(a)*b*1.446],[k*sin(a)*b*1.354,-.146+.045*cos(a),cos(a)*b*1.464],.023,.014)
        }
    }
 }
 for(const [y,cor,rx,rz,esp] of [[.216,faixa,cintura+.041,prof+.061,.17],[.102,couro,quadril+.046,Math.max(prof,z)+.036,.127]]){
    esculpir(tronco,cor,[[y-esp/2,rx,rz],[y,rx+.01,rz+.01],[y+esp/2,rx,rz]],.009)
 }
 const frente=Math.max(prof,z);
 mesh(tronco,new T.BoxGeometry(.202,.144,.055),metal,0,.108,frente+.05);
 mesh(tronco,new T.BoxGeometry(.15,.096,.062),bainha,0,.108,frente+.063);
 bola(tronco,dourado,0,.108,frente+.099,.031);
 for(let i=0;i<3;i++){
   const anillo=aro(tronco,faixa,0,h+.109+i*.047,0,m.pescocoR+.105-i*.006,.07-i*.012);
   anillo.scale.y=.91;anillo.rotation.x=1.4+i*.141;
 }
 const echarpe=grupo(tronco,-m.pescocoR,h+.143,-m.pescocoR*.74);
 esculpir(echarpe,faixa,[[-.91,.014,.014,-.89,-.48],[-.754,.129,.025,-.73,-.521],[-.42,.164,.03,-.44,-.39],[-.17,.117,.036,-.32,-.242],[0,.076,.063]],.047);
 aro(tronco,metal,0,h*.851,z*1.079+.054,.074,.018);
 bola(tronco,'#50c5d7',0,h*.851,z*1.079+.054,.044);
 // Bordado das costas, acompanha o tronco durante o combate.
 const costas=-z*1.11;
 const ins=grupo(tronco,0,h*.758,costas);
 aro(ins,dourado,0,0,0,.156,.012);
 for(let i=0;i<4;i++){
    const a=grupo(ins,0,0,0);a.rotation.z=i*PI*.5;
    tira(a,dourado,[0,0,0],[0,i%2?.189:.243,0],.042,.003)
 }
 bola(ins,metal,0,0,-.038,.037);
 // Rosto com mandíbula e traços modelados.
 const mandibula=[.29,.328,.419][config.rosto];
 esculpir(cabeca,pele,[[-.552,.064,.092,0,.29],[-.486,mandibula*.673,.259,0,.187],[-.342,mandibula*1.25,.424,0,.087],[-.185,.516,.513,0,.031],[-.061,.589,.562,0,.014],[.156,.624,.59],[.376,.6,.565],[.611,.443,.408],[.748,.066,.068]],0,32,3);
 for(const k of [-1,1]){
   bola(cabeca,pele,.594*k,.006,-.003,.104,.162,.107);
   const olho=grupo(cabeca,k*.226,.087,.536);olho.rotation.y=k*.36;olhosVivos.push(olho);
   const serio=config.olhar===2;
   bola(olho,preto,0,.015,-.002,.165,serio?.085:.122,.04).rotation.z=k*.12;
   bola(olho,'#fff8ee',0,.001,.005,.158,serio?.08:.116,.04);
   bola(olho,preto,-k*.018,.003,.042,.078,serio?.082:.109,.021);
   bola(olho,olhos,-k*.018,.002,.052,.067,serio?.07:.099,.022);
   bola(olho,preto,-k*.018,.015,.068,.038,.059,.015);
   cordao(olho,preto,[[-k*.142,.034,.032],[k*.026,.128,.017],[k*.182,.124,-.009]],.014);
   cordao(olho,'#954331',[[-k*.14,-.051,.017],[0,-.12,.012],[k*.115,-.066,.012]],.006);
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
 for(const k of [-1,1])tira(cabeca,'#622b23',[0,-.244,.541],[k*.126,-.244+r,.508],.014,.011);
 if(config.olhar===1&&!config.boca)bola(cabeca,'#84352e',0,-.212,.507,.092,.063,.023);
 // Mechas, penteados e chapéus.
 const estilo=config.penteado;
 bola(cabeca,cabelo,0,.318,-.152,.668,.574,.597);
 bola(cabeca,cabelo,0,.546,.015,.658,.339,.559);
 if(estilo!==4){
   const luzCabelo='#'+new T.Color(cabelo).lerp(new T.Color('#dbbd9d'),.061).getHexString();
   const sombraCabelo='#'+new T.Color(cabelo).multiplyScalar(.62).getHexString();
   function madeixa(a,b,c,largura,cor,flexivel=false){
      const curva=new T.QuadraticBezierCurve3(...[a,b,c].map(v=>new T.Vector3(...v)));
      const pts=[],indices=[],eixo=new T.Vector3(),anterior=new T.Vector3(...a).normalize();
      for(let i=0;i<=9;i++){
         const f=i/9,p=curva.getPoint(f),t=curva.getTangent(f);
         eixo.crossVectors(anterior,t).normalize();
         anterior.crossVectors(t,eixo).normalize();
         const w=largura*(.72+.43*sin(PI*f))*(1-f*f)+.002;
         for(let j=0;j<8;j++){
           const phi=j*PI/4,v=p.clone().addScaledVector(eixo,w*sin(phi)).addScaledVector(anterior,w*.55*cos(phi));
           pts.push(v.x-a[0],v.y-a[1],v.z-a[2]);
           const k=i*8+j,l=i*8+(j+1)%8;
           if(i)indices.push(k-8,l-8,k,l-8,l,k)
         }
      }
      const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pts,3));geo.setIndex(indices);geo.computeVertexNormals();
      const o=mesh(cabeca,geo,cor,...a);
      if(flexivel)mechas.push([o,0])
   }
   for(let j=0;j<23;j++){
      const a=j*2*PI/23,x=sin(a),z=cos(a),frente=z>.58,lado=z>.22;
      const atraso=sin(j*32.72),h=frente?.21+.126*atraso:estilo===3?-.911:.027+.148*atraso;
      if(estilo===1){
         bola(cabeca,cabelo,.54*x,.495,.449*z,.213,.245,.203);
         if(!frente)bola(cabeca,luzCabelo,.536*x,.228,.466*z,.202);
      }else{
         madeixa([x*.185,.812,.15*z],[x*.847,.711+.083*atraso,.801*z],[x*.683-.175,h,z*.675-(lado?.007:.13)],.16,j%3===1?luzCabelo:cabelo,j%4===0);
         if(!frente){
            madeixa([x*.49,.55,z*.44],[x*.789,.248,z*.762],[x*.72-.104,h-.258,z*.771],.161,j%2?cabelo:sombraCabelo);
            if(!estilo)madeixa([x*.43,.631,z*.366],[x*.722,.414,z*.659],[x*.946,.41+.29*atraso,z*.861],.142,cabelo)
         }
      }
   }
   if(estilo!==1){
      madeixa([.12,.79,.249],[.01,.63,.786],[-.209,.051,.642],.128,cabelo,true);
      madeixa([.028,.84,.134],[-.534,.561,.704],[-.523,-.119,.412],.135,luzCabelo,true);
      madeixa([.144,.77,.241],[.512,.62,.73],[.62,.029,.352],.124,luzCabelo);
      for(let j=0;j<7;j++)madeixa([0,.68,.07],[.014+j*.083,1.008,.161-j*.11],[j*.065+.336,.852+.128*sin(j*6.99),.12-j*.138],.128,j%2?luzCabelo:cabelo)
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
      const mao=grupo(cotovelos[0],0,-antebraco-.075,.107);mao.rotation.x=1.11;
      tubo(mao,couro,0,0,0,.051,.051,.544);
      tubo(mao,metal,0,.254,0,.177,.177,.043);
      tira(mao,corArma,[0,.278,0],[0,1.88,0],.076,.011);
   }
   const eixo=grupo(tronco,-.81*peito,h*.49,-z*1.34);eixo.rotation.z=-.75;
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
 const corpo=Linhagens.montar({aro,tira,bola,tubo,grupo,T,mesh},{raiz,bracos,pernas,tronco,cabeca,echarpe,olhos:olhosVivos,mechas,joelhos,cotovelos,capas,medidas:m},config,info);
 cabeca.scale.setScalar(m.cabeca);
 corpo.medidas=m;corpo.cauda=cauda;corpo.arma=arma?.nome;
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
   render=new T.WebGLRenderer({canvas,alpha:true,antialias:!leve,powerPreference:leve?'low-power':'high-performance'});
 }catch{return null}
 const qualidade=()=>render.setPixelRatio(Math.min([1,1.3,1.8,2.5][nivel()]||1.8,Math.max(nivel()>1?1.6:1,devicePixelRatio)));qualidade();addEventListener('qualidade',qualidade);
 const luz=new T.DirectionalLight(0xffead1,2.46),borda=new T.DirectionalLight(0xffdeb1,3.78);
 luz.position.set(4,6,6);borda.position.set(-4,3,-5);
 const recorte=new T.DirectionalLight(0x83cbff,1.98);recorte.position.set(5,3,-4);
 cena.add(new T.HemisphereLight(0xfff9ff,0xa09ace,1.27),luz,borda,recorte);
 const regua=document.createElement('output');regua.className='medidor-corpo';
 const ancora=new T.Group();cena.add(ancora);
 // Um único contexto e uma única câmera mantêm a mesma escala nas duas figuras.
 const origem=limpar(config),legenda=document.createElement('div');
 legenda.className='comparacao-corpos';legenda.hidden=true;
 let comparando=false,anterior,linhagem;
 const metros=m=>(m*.474).toLocaleString('pt-BR',{minimumFractionDigits:2,maximumFractionDigits:2})+' m';
 function referencia(){
   const atual=Linhagens.atual();
   if(linhagem!==atual.id){
      if(anterior){
         cena.remove(anterior.raiz);
         if(anterior.liberar)anterior.liberar();else anterior.raiz.traverse(o=>{o.geometry?.dispose();o.material?.dispose()})
      }
      anterior=criar(origem,op.itens,atual);linhagem=atual.id;cena.add(anterior.raiz)
   }
   anterior.raiz.visible=comparando;
 }
 let boneco,alvo=op.combate?.58:-.28,passo=0,zoom=false,ultimo=0,frame,visivel=true;
 function mudar(conf,itens=op.itens){
   if(boneco){ancora.remove(boneco.raiz);if(boneco.liberar)boneco.liberar();else boneco.raiz.traverse(m=>{m.geometry?.dispose();m.material?.dispose()})}
   boneco=criar(limpar(conf),itens,op.especie);ancora.add(boneco.raiz);passo=2;ajustar();
 }
 mudar(config);
 const abrigos=[],estilhacos=[],traco=(op.combate||op.teste)&&Movimento.efeitos(cena);
 let gesto='',inicio=0,duracao=0,ritmoTeste=0,faseTeste=0,corridaTeste=false;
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
   if(!op.combate&&!op.teste)return;
   passo=2;
   if(op.teste&&tipo==='correr'){corridaTeste=!corridaTeste;return corridaTeste}
   if(tipo==='quebra'){quebrar();return}
   if(tipo==='reiniciar')abrigos.forEach(a=>a.visible=true);
   inicio=performance.now();gesto=tipo;
   if(['ataque','especial','pesado'].includes(tipo)){
     const golpe=Movimento.iniciar(boneco,inicio/1000,tipo==='especial'?'poder':tipo==='pesado'?'pesado':'leve');
     duracao=golpe?golpe.duracao*1000:480
   }else duracao=tipo==='vitoria'?1600:tipo==='impacto'?310:480;
 }
 function animarLuta(ms,parado){
   const f=parado||!duracao?1:Math.min(1,Math.max(0,(ms-inicio)/duracao));
   const pulso=Math.sin(f*Math.PI),ataque=gesto==='ataque'||gesto==='especial',salto=gesto==='especial'||gesto==='vitoria';
   const arma=ataque&&!boneco.mare?pulso:0,def=gesto==='defesa'?pulso:0,recuo=gesto==='impacto'?pulso:0;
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
 if(op.editor){
   el.append(regua,legenda);
   const comparar=document.createElement('button');
   comparar.type='button';comparar.textContent='Comparar';comparar.className='comparar-modelo';
   comparar.setAttribute('aria-pressed','false');
   comparar.onclick=()=>{
      comparando=!comparando;zoom=false;
      comparar.textContent=comparando?'Voltar':'Comparar';
      comparar.setAttribute('aria-pressed',String(comparando));
      legenda.hidden=!comparando;el.classList.toggle('duplo',comparando);
      botoes.children[1].hidden=comparando;
      referencia();ajustar()
   };
   el.append(comparar)
 }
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
   // O piso fica na mesma altura. A referência é fixa por linhagem para comparar estaturas.
   const m=boneco.medidas,escala=boneco.raiz.scale.y;
   const alto=m.topo*escala;
   let d=zoom?1.32*f:op.editor?Math.max(2.64*escala,alto*.616,(m.ombro+m.biceps+.26)*escala*h/w):Math.max(op.combate?2.55:2.45,alto*.586,(m.ombro+m.biceps+.229)*escala*h/w);
   let centro=zoom?alto-.76*f:d*(op.editor?.768:.807);
   if(comparando){
      referencia();
      const outro=anterior.medidas,alturaAntes=outro.topo*anterior.raiz.scale.y;
      const maior=Math.max(alto,alturaAntes);
      d=Math.max(d,maior*.705,2.05*escala*h/w*(Math.max(m.ombro+m.biceps,outro.ombro+outro.biceps)+.23));
      ancora.position.x=d*w/h*.5;anterior.raiz.position.x=-ancora.position.x;
      centro=maior*.49;
      legenda.innerHTML='<span>Inicial · '+metros(alturaAntes)+'</span><span>Atual · '+metros(alto)+'</span>';
   }else ancora.position.x=0;
   regua.hidden=zoom||comparando;
   if(op.editor){
      regua.textContent=metros(alto);
      regua.style.height=(alto/(2*d)*100)+'%';
      el.style.setProperty('--marca',(.5/.474/(2*d)*100)+'%');
   }
   camera.left=-d*w/h;camera.right=d*w/h;camera.top=d;camera.bottom=-d;
   camera.position.set(0,centro,12);camera.updateProjectionMatrix();render.setSize(w,h,false);passo=3;
 }
 const ro=new ResizeObserver(ajustar);ro.observe(el);
 const io=new IntersectionObserver(([i])=>{visivel=i.isIntersecting;passo=2});io.observe(el);
 ajustar();
 function animar(ms){
   frame=requestAnimationFrame(animar);
   if(!visivel||document.hidden||ms-ultimo<(op.combate||op.teste&&(corridaTeste||ritmoTeste>.001||ms-inicio<duracao+500)?6.55:[49,32,16,8][nivel()]))return;
   const parado=!(op.teste&&(corridaTeste||ritmoTeste>.0001||duracao&&ms-inicio<=duracao+950))&&(localStorage.porto_movimento==='nao'||matchMedia('(prefers-reduced-motion: reduce)').matches);
   if(parado&&passo<=0&&Math.abs(alvo-ancora.rotation.y)<.002)return;
   const delta=Math.min(.12,(ms-ultimo)/1000);ultimo=ms;passo--;
   const t=parado?0:ms*.002;
   ancora.rotation.y+=(alvo-ancora.rotation.y)*(arrasto!==null||parado?1:1-Math.exp(-delta*13));
   boneco.tronco.position.y=boneco.base+Math.sin(t)*.014;
   if(fera)fera.rotation.y=Math.sin(t*1.9)*.16;
   const piscar=parado?1:Math.min(1,Math.abs(ms%3780-1580)/87);
   for(const olho of boneco.olhos)olho.scale.y=.07+.93*piscar;
   for(const [m,angulo] of boneco.mechas)m.rotation.z=angulo+Math.sin(t*2.3)*.037;
   for(const [i,a] of boneco.asas.entries())a.rotation.y=(i?1:-1)*(.19+.115*Math.sin(t*.87));
   boneco.cabeca.rotation.y=Math.sin(t*.48)*.057;
   boneco.echarpe.rotation.y=Math.sin(t)*.16;
   boneco.cauda.rotation.x=.07+.033*Math.sin(t*1.12);
   for(const [i,aba] of boneco.capas.entries())aba.rotation.y=(i?1:-1)*.025*Math.sin(t*1.36+i);
   boneco.tronco.rotation.y=.04*Math.sin(t*.64);
   for(const a of boneco.cotovelos)a.rotation.x=-.119-.027*Math.sin(t*.75);
   boneco.bracos[0].rotation.x=-.18+Math.sin(t)*.042;
   boneco.bracos[1].rotation.x=.045+Math.sin(t)*.034;
   if(comparando){
      anterior.raiz.rotation.y=ancora.rotation.y;
      anterior.tronco.rotation.copy(boneco.tronco.rotation);
      anterior.tronco.position.y=anterior.base+Math.sin(t)*.014;
      anterior.cabeca.rotation.copy(boneco.cabeca.rotation);
      for(const olho of anterior.olhos)olho.scale.y=.07+.93*piscar;
      for(let i=0;i<2;i++){
        anterior.bracos[i].rotation.x=boneco.bracos[i].rotation.x;
        anterior.cotovelos[i].rotation.x=boneco.cotovelos[i].rotation.x
      }
   }
   if(op.combate||op.teste){
     animarLuta(ms,parado);
     if(boneco.mare&&(!parado||op.teste)){
       boneco.joelhos.forEach(j=>j.rotation.x=0);
       const alerta=op.combate?1:duracao?Math.min(1,Math.max(0,(inicio+duracao+610-ms)/440)):0;
       ritmoTeste+=(Number(corridaTeste)-ritmoTeste)*(1-Math.exp(-delta*14));
       const velocidade=8.7*ritmoTeste;
       faseTeste+=delta*Movimento.ritmo(boneco,velocidade);
       boneco.echarpe.rotation.x=-.32-.69*ritmoTeste;
       Movimento.passos(boneco,faseTeste,Math.min(1,velocidade/2.55),velocidade,0,velocidade,0,{dt:delta,tempo:t*.5,pronto:alerta,inclinacao:boneco.tronco.rotation.z,escala:.474*boneco.escalaRacial});
       Movimento.pose(boneco,ms*.001,gesto==='defesa'?Math.sin(Math.PI*Math.min(1,Math.max(0,(ms-inicio)/duracao))):0);
       traco.atualizar(boneco,ms*.001,camera,!parado&&window.Era?.mov!==false)
     }
   }
   boneco.mover?.(t*.5);if(comparando)anterior.mover?.(t*.5);
   render.render(cena,camera)
 }
 window.Mare?.cenario(local);
 animar(50);
 return {mudar,agir,destruir(){cancelAnimationFrame(frame);if(traco)traco.liberar();boneco?.liberar?.();anterior?.liberar?.();ro.disconnect();document.removeEventListener('forma',forma);removeEventListener('qualidade',qualidade);io.disconnect();render.dispose();render.forceContextLoss();el.replaceChildren()}};
}
function editor(el,salvar,teste=null){
 const inicio={...dados};
 el.innerHTML='<div class="vitrine-modelo"></div><div class="op-modelo"><button type="button" class="surpresa">✦ Sortear visual</button></div>';
 const caixa=el.lastElementChild,modelo=palco(el.firstElementChild,dados,{editor:true,teste:!!teste,itens:teste?teste.itens():window.Era?.inventario()||[]});
 if(teste&&modelo)teste.conectar(()=>atualizar(),modelo.agir);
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
   selo.textContent=info.nome+' · '+info.escala.toLocaleString("pt-BR")+'× · '+info.descricao+' · Traços permanentes';
   const travas=Linhagens.travas(info);
   const final=Linhagens.fixar(dados,info);
   el.dataset.porte=tipos.porte[final.porte];
   modelo?.mudar(final,teste?.itens());
   const sub=caixa.querySelector('[name=especie]');
   const animais=info.id==='mink'?['Felino','Coelho','Tigre']:['Recife','Tubarão','Coral'];
   sub.parentElement.hidden=!['peixe','wotan','sereia','mink'].includes(info.id);
   animais.forEach((v,i)=>sub.options[i].text=v);
   for(const [k,op] of Object.entries({...tipos,...paletas})){
      const campo=caixa.querySelector('[name="'+k+'"]');
      if(campo){
         campo.value=final[k];campo.disabled=travas.includes(k);
         campo.title=campo.disabled?'Traço permanente de '+info.nome:'';
         for(const [i,opt] of Array.from(campo.options).entries())opt.disabled=Linhagens.fixar({...dados,[k]:i},info)[k]!==i;
      }
      else caixa.querySelectorAll('[data-cor="'+k+'"]').forEach((b,i)=>{
         b.disabled=travas.includes(k);
         b.title=b.disabled?'Traço permanente de '+info.nome:'';
         const valor=b.disabled&&i===0&&!op.includes(final[k])?final[k]:b.dataset.valor;
         b.style.background=valor;b.setAttribute('aria-pressed',final[k]===valor)
      });
   }
 }
 const secoes={Físico:['porte','altura','musculos','ombros','cintura','quadris','tronco','pernas','bracos'],Rosto:['especie','rosto','olhar','nariz','boca','penteado','barba','pele','cabelo','olhos'],Traje:['traje','chapeu','acessorio','tatuagem','roupa','faixa']};
 const moldesBase=document.createElement('div');moldesBase.className='base-mare';moldesBase.dataset.grupo='Físico';
 const estilos=[
   ['Rio',{porte:0,musculos:0,penteado:2,pele:0,cabelo:0,roupa:2,olhos:0,faixa:1,barba:0,acessorio:0}],
   ['Kael',{porte:1,musculos:1,penteado:0,pele:2,cabelo:0,roupa:0,olhos:3,faixa:0,barba:0,acessorio:4}],
   ['Atlas',{porte:2,musculos:2,penteado:1,pele:3,cabelo:1,roupa:4,olhos:3,faixa:0,barba:2,acessorio:3}]
 ];
 for(const [nome,estilo] of estilos){
   const b=document.createElement('button');b.type='button';b.textContent=nome;
   b.title='Aplicar o visual de '+nome+' e manter a raça';
   b.onclick=()=>{
     for(const [k,n] of Object.entries(estilo))dados[k]=paletas[k]?.[n]??n;
     Object.assign(dados,{altura:0,ombros:0,cintura:0,quadris:0,pernas:0,bracos:0,tronco:0,chapeu:0,traje:0,tatuagem:0});
     atualizar();
   };
   moldesBase.append(b);
 }
 const abas=document.createElement("nav");abas.className='guias-corpo';
 for(const [nome,campos] of Object.entries(secoes)){
    const b=document.createElement('button');b.type='button';b.textContent=nome;b.setAttribute('aria-pressed',nome==='Físico');abas.append(b);
    b.onclick=()=>{
       for(const botao of abas.children)botao.setAttribute('aria-pressed',botao===b);
       for(const item of caixa.querySelectorAll('[data-grupo]'))item.style.display=item.dataset.grupo===nome?'':'none'
    };
 }
 caixa.append(abas,moldesBase);
 for(const k of Object.values(secoes).flat()){
   const op=tipos[k]||paletas[k];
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
   div.dataset.grupo=Object.keys(secoes).find(g=>secoes[g].includes(k));
   if(div.dataset.grupo!=='Físico')div.style.display='none';
   if(k==='porte')div.className='escolha-molde';
   caixa.append(div)
 }
 caixa.firstElementChild.onclick=()=>{for(const [k,arr] of Object.entries({...tipos,...paletas})){const i=Math.floor(Math.random()*arr.length);dados[k]=paletas[k]?arr[i]:i}atualizar()};
 const restaurar=document.createElement('button');restaurar.type='button';restaurar.className='repor';restaurar.textContent='Restaurar visual inicial';
 restaurar.onclick=()=>{dados={...inicio};atualizar()};caixa.append(restaurar);
 atualizar();
 return (confirmar=false)=>{if(confirmar)salvar?.(Linhagens.fixar(dados,Linhagens.atual()));else dados=inicio;modelo?.destruir()};
}
return {palco,editor,criar,limpar,medidas,aparencia:()=>Linhagens.fixar(dados,Linhagens.atual())};
})();
