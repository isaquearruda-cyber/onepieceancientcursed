// Catálogo visual único para a ficha, o armazém, o provador e as cenas de ação.
window.Equipagem=(()=>{
 const nome=i=>String(i?.nome||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
 // O armazém e o provador usam a mesma lista, inclusive a ordem de raridade.
 const catalogo=[
   ["armamentos","Adaga de convés|Sabre curvo|Rapieira|Katana da aurora|Montante negro|Porrete|Machado de abordagem|Martelo de guerra|Maça do vulcão|Guandao do trovão|Lança|Arpão farpado|Tridente|Foice de corrente|Naginata lunar|Estilingue|Arco longo|Besta de repetição|Pistola dupla|Rifle de precisão|Soqueira|Tonfa|Bastão de aço|Manoplas de impacto|Canhão portátil",450],
   ["vestimentas","Jaqueta de couro|Peitoral de escamas|Armadura de placas|Manto da névoa|Armadura do leviatã",390],
   ["equipamentos","Luvas náuticas|Botas de ferro|Colar de jade|Anel de obsidiana|Diadema solar",380],
   ["navegacao","Sextante|Bússola polar|Log Pose triplo|Vela de seda|Leme de carvalho",480],
   ["tecnologicos","Visor de vigia|Comunicador de bolso|Braço mecânico|Escudo de pressão|Propulsor de pulso",520],
   ["ferramentas","Estojo de cartas|Compasso de leme|Astrolábio|Maleta de cirurgia|Facas de chef|Martelo de forja|Kit de costura|Bandolim de bordo|Pincel de escavação|Lupa de campo|Plaina naval|Microscópio|Prensa botânica|Livro-caixa|Gravador de depoimentos|Máscara de carcereiro|Caderno cifrado|Mesa de estratégia|Enciclopédia|Lente de disfarce|Mira balística|Picareta de campo|Balança mercante",420]
 ];
 const categorias={armas:'arma',acessorios:'acessorio',armamentos:'arma',vestimentas:'roupa',equipamentos:'acessorio',tecnologicos:'acessorio',ferramentas:'acessorio',
   tesouros:'reliquia',especiais:'reliquia',navegacao:'naval',nauticos:'naval'};
 function slot(i){
   if(!i||i.fruta||window.Bordo?.cura?.(i))return '';
   const n=nome(i);
   return categorias[i.tipo]||categorias[i.categoria]||
    (/armadura|peitoral|roupa|jaqueta|casaco|manto|capa\b|uniforme/.test(n)?'roupa':
     /espada|\barma\b|pistola|rifle|katana|meito|canhao|sabre|arpao|punhal|adaga|lanca\b|tridente|tonfa/.test(n)?'arma':
     /anel\b|colar|den den|luva|bota|oculos|diadema|escudo/.test(n)?'acessorio':
     /trofeu|reliquia|nucleo|cristal/.test(n)?'reliquia':/mapa|log pose|bussola|navio/.test(n)?'naval':'')
 }
 // Mantém a peça já válida se uma ficha antiga contiver duas no mesmo encaixe.
 function normalizar(lista){
   const ativos=new Set(lista.filter(i=>i.equipado&&i.equipado===slot(i)).map(i=>i.equipado));
   for(const i of lista)if(i.equipado){
     const s=slot(i);
     if(s&&s!==i.equipado){
       if(ativos.has(s))delete i.equipado;
       else{i.equipado=s;ativos.add(s)}
     }
   }
   return lista
 }
 const armas=[
   ['punho',/soqueira|manopla|luva|punho|garra/],['tonfa',/tonfa/],['estilingue',/estilingue/],
   ['besta',/besta\b/],['arco',/\barco\b/],['pistola',/pistola|revolver|garrucha/],
   ['rifle',/rifle|mosquete|fuzil/],['canhao',/canhao/],['martelo',/martelo/],['maca',/\bmaca\b/],
   ['machado',/machado/],['foice',/foice/],['tridente',/tridente/],['arpao',/arpao/],
   ['guandao',/guandao|naginata|bisento/],['lanca',/lanca|haste/],['bastao',/bastao|jitte|porrete|clava/],
   ['adaga',/punha|faca|adaga/],['rapieira',/rapier|rapieira/],['katana',/katana/],['montante',/montante/]
 ];
 const perfil=i=>{
   const n=nome(i),tipo=i?(armas.find(([,r])=>r.test(n))?.[0]||'sabre'):'punho';
   const longo=['pistola','arco','rifle','besta','canhao','estilingue'].includes(tipo);
   const haste=['lanca','guandao','arpao','tridente','bastao'].includes(tipo);
   const pesado=['maca','martelo','machado','foice','montante'].includes(tipo);
   return {tipo,longo,haste,pesado,par:tipo==='punho'||tipo==='tonfa'||/dupl|par de|punhais|espadas|facas/.test(n),
     classe:longo?tipo==='arco'||tipo==='estilingue'?'arco':'tiro':haste?'haste':pesado?'pesada':tipo==='punho'||tipo==='tonfa'?'punho':'lamina'}
 };
 const G=0xf7bc47,O=0xba6b23,M=0x26334d,A=0x91a4bb,P=0xe9f4ff,C=0x713820,B=0x302333,R=0xa72539,V=0x642797,T=0x1dbac4,J=0x16835f;
 function tecido(i){
   const n=nome(i);
   return /leviata/.test(n)?[0x10394a,0x239189,0x90eee6]:/escama/.test(n)?[0x0e7959,0x3bbd85,G]:
     /placa|armadura/.test(n)?[0x788ba5,0xcbd9e2,G]:/manto|nevoa/.test(n)?[0x482169,0x8439ae,0xe7b657]:
     /capa|marinh|capita/.test(n)?[0x18346b,0x3455a5,G]:/uniforme/.test(n)?[0xd9e2ee,0x345681,G]:[0x65331f,0x994527,G]
 }
 // Funde detalhes rígidos no espaço do encaixe para manter uma chamada de desenho por peça.
 function oficina(){
   const D=window.THREE,g=new D.Group(),pi=Math.PI;
   function m(geo,c,x,y,z,w=1,h=1,d=1,rz=0,rx=0,ry=0){
      const o=new D.Mesh(geo);o.position.set(x,y,z);o.rotation.set(rx,ry,rz);o.scale.set(w,h,d);
      o.userData.tom=c;g.add(o);return o
   }
   const caixa=(c,...xs)=>m(new D.BoxGeometry(),c,...xs);
   const bola=(c,...xs)=>m(new D.SphereGeometry(1,12,8),c,...xs);
   const aro=(c,x,y,z,r,f,rx=0)=>m(new D.TorusGeometry(r,f,6,24),c,x,y,z,1,1,1,0,rx);
   const tubo=(c,x,y,z,r,h,t=r,rz=0,rx=0)=>m(new D.CylinderGeometry(t,r,h,14),c,x,y,z,1,1,1,rz,rx);
   function linha(c,p,q,r,f=r){
      const a=new D.Vector3(...p),v=new D.Vector3(...q).sub(a);
      const o=tubo(c,...a.addScaledVector(v,.5).toArray(),r,v.length(),f);
      o.quaternion.setFromUnitVectors(new D.Vector3(0,1,0),v.normalize());return o
   }
   function placa(c,p,z=0,d=.06){
      const forma=new D.Shape(p.map(([x,y])=>new D.Vector2(x,y)));
      return m(new D.ExtrudeGeometry(forma,{depth:d,bevelSegments:1,bevelThickness:.005,bevelSize:.005}),c,0,0,z-d*.5)
   }
   function unir(){
      const p=[],n=[],t=[],i=[],v=new D.Vector3(),mat=new D.Matrix3(),color=new D.Color();
      for(const o of g.children){
        o.updateMatrix();mat.getNormalMatrix(o.matrix);color.set(o.userData.tom);
        const geo=o.geometry,a=geo.attributes,k=p.length/3;
        for(let j=0;j<a.position.count;j++){
          v.fromBufferAttribute(a.position,j).applyMatrix4(o.matrix).toArray(p,p.length);
          v.fromBufferAttribute(a.normal,j).applyNormalMatrix(mat).toArray(n,n.length);
          color.toArray(t,t.length)
        }
        if(geo.index)for(const j of geo.index.array)i.push(j+k);else for(let j=0;j<a.position.count;j++)i.push(j+k);
        geo.dispose();o.material.dispose()
      }
      const geo=new D.BufferGeometry();
      for(const [key,arr] of [['position',p],['normal',n],['color',t]])geo.setAttribute(key,new D.Float32BufferAttribute(arr,3));
      geo.setIndex(i);
      const material=new D.MeshStandardMaterial({vertexColors:true,metalness:.22,roughness:.49,side:D.DoubleSide});
      window.Mare?.tinta(material,true);
      const malha=new D.Mesh(geo,material);malha.castShadow=true;malha.userData.equipamento=true;
      return malha
   }
   return {m,caixa,tubo,bola,aro,placa,linha,unir,pi}
 }
 // Armas no eixo +Y com punho na origem. Armas de tiro apontam para +Z.
 function arma(i){
   const n=nome(i),{tipo:k,haste}=perfil(i),{caixa,tubo,bola,aro,placa,linha,unir,pi}=oficina();
   const fio=i.encanto?0x61ffff:k==='katana'?0xd7a6ff:P,par=[-1,1],jade=0x44ffe3;
   const cabo=/lunar|aurora/.test(n)?V:k==='lanca'||k==='tridente'?M:/sabre|montante|maca|adaga/.test(k)?R:C;
   if(k==='punho'){
     if(/soque/.test(n)){
       for(let j=0;j<4;j++)aro(G,(j-1.5)*.069,.012,.071,.034,.012);
       caixa(O,0,-.048,.066,.242,.054,.053);bola(G,0,-.054,.1,.051,.033,.013)
     }else{
       bola(M,0,0,0,.147,.167,.153);
       for(let j=0;j<4;j++)bola(G,(j-1.5)*.061,-.047,.108,.035,.079,.047);
       tubo(A,0,.155,-.028,.147,.164,.162);for(let s of par)tubo(G,0,.15+s*.073,-.028,.166,.029);
       aro(0x65dcff,0,.139,.135,.062,.016);bola(0x548fff,0,.139,.132,.047,.047,.018)
     }
   }else if(['rifle','canhao','besta','pistola'].includes(k)){
     const r=k==='canhao'?.141:k==='pistola'?.041:.06,l=k==='rifle'?1.06:k==='pistola'?.47:.68;
     caixa(C,0,0,0,.106,.282,.11,0,.29);
     caixa(C,0,.099,l*.18,2*r,.109,l*.77);
     if(k!=='pistola')caixa(C,0,.083,-.27,.114,.154,.394,0,.12);
     tubo(M,0,.157,l*.46,r,l,r,0,pi/2);
     for(const z of [0,.25,.92])tubo(G,0,.157,l*z,r+.012,.035,r+.012,0,pi/2);
     tubo(0x101323,0,.157,l*.968,r*.84,.02,r*.84,0,pi/2);
     if(k==='rifle'){
       caixa(O,0,.232,.159,.049,.115,.22);tubo(M,0,.298,.17,.046,.47,.069,0,pi/2);
       for(const z of [-.054,.378])tubo(G,0,.298,z,.078,.058,.078,0,pi/2)
     }
     if(k==='besta')for(const s of par){
       linha(O,[0,.174,.505],[s*.446,.174,.318],.044,.022);
       linha(P,[s*.446,.174,.318],[0,.181,.02],.006);
       linha(A,[0,.214,.026],[0,.214,.805],.017)
     }
   }else if(k==='arco'||k==='estilingue'){
     tubo(C,0,0,0,.044,.37);if(k==='arco'){
       for(let s of par){
         linha(M,[0,s*.122,0],[0,s*.58,-.093],.055,.039);
         linha(G,[0,s*.58,-.093],[0,s*.953,-.298],.039,.012);
         linha(P,[0,s*.953,-.298],[0,0,-.32],.006)
       }
       linha(C,[.045,.03,-.32],[.045,.03,.68],.013);
       linha(A,[.045,.03,.64],[.045,.03,.81],.047,.002)
     }else for(let s of par){
       linha(C,[0,.108,0],[s*.185,.378,0],.063,.045);
       bola(G,s*.185,.378,0,.056,.065,.056);linha(R,[s*.185,.378,0],[.01,.24,-.227],.012)
     }
   }else{
     const longa=haste||k==='foice',alto=longa?1.33:k==='adaga'?.24:.665;
     tubo(longa?cabo:C,0,(alto-.277)*.5,0,.049,alto+.277);
     tubo(cabo,0,-.034,0,.059,.416);
     for(let j=0;j<6;j++)tubo(j===0||j===5?G:B,0,-.235+j*.08,0,.063,.019,.063,j&&j<5?.15:0);
     tubo(G,0,alto-.043,0,.071,.08);
     if(k==='bastao'||k==='tonfa'){
       const pau=/porrete/.test(n);
       tubo(pau?C:k==='tonfa'?C:A,0,alto*.64,0,.056,alto*.88,pau?.14:.06);
       if(pau)for(let s of par)for(let j=0;j<3;j++)linha(A,[0,.4+j*.114,0],[.168*s,.43+j*.114,0],.06,0);
       if(k==='tonfa')linha(C,[0,.03,0],[.263,.03,0],.052);
       tubo(G,0,alto,0,pau?.148:.066,.056)
     }else if(k==='martelo'){
       caixa(M,0,.657,0,.74,.329,.29);
       for(let s of par){caixa(A,s*.355,.657,0,.08,.34,.32);caixa(G,s*.235,.657,0,.04,.357,.3)}
       for(let s of par)aro(G,0,.657,s*.15,.098,.016)
     }else if(k==='maca'){
       bola(0x391f2a,0,.733,0,.234,.231,.233);
       for(let j=0;j<9;j++){
         const a=j*2*pi/9;linha(M,[.18*Math.sin(a),.733+.18*Math.cos(a),0],[.351*Math.sin(a),.733+.351*Math.cos(a),0],.066,.002)
       }
       for(let j=-1;j<=1;j++)aro(0xfe5215,0,.733,j*.111,j?.203:.229,.012)
     }else if(k==='machado'||k==='foice'){
       const y=alto;
       placa(A,[[0,y+.13],[.22,y+.132],[.412,y+.217],[.49,y-.073],[.414,y-.326],[.256,y-.405],[.19,y-.14],[0,y-.092]],0,.1);
       placa(fio,[[.4,y+.202],[.494,y-.074],[.419,y-.339],[.26,y-.407],[.36,y-.213],[.411,y-.034]],.059,.013);
       if(k==='foice')for(let j=0;j<14;j++)aro(O,-.17*Math.sin(j*pi/16),.956-j*.079,0,.048,.011,j%2*1.17)
     }else if(haste){
       const tr=k==='tridente',a=alto,cor=tr?G:A;
       if(k==='guandao'){
         placa(M,[[-.062,a],[.081,a],[.191,a+.255],[.137,a+.49],[.037,a+.593],[.042,a+.412],[-.084,a+.202]]);
         linha(fio,[.084,a,0],[.19,a+.255,0],.018);linha(fio,[.19,a+.255,0],[.06,a+.586,0],.018,.001)
       }else{
         placa(cor,[[-.064,a],[0,a-.068],[.064,a],[.029,a+.225],[.102,a+.196],[0,a+.474],[-.102,a+.196],[-.029,a+.225]]);
         if(tr){
           for(const y of [-.272,.276,.76,1.164])tubo(G,0,y,0,.061,.056);
           for(const y of [.306,.798,1.127])tubo(O,0,y,0,.063,.025);
           tubo(G,0,1.231,0,.07,.162,.119);tubo(O,0,1.258,0,.113,.027);
           for(let j=0;j<4;j++)tubo(G,0,.38+j*.082,0,.051,.013,.051,-.475);
           bola(G,0,-.293,0,.084,.077,.087);
           for(const s of par){
             aro(O,0,a,s*.074,.078,.018);
             bola(0x57decb,0,a,s*.073,.064,.064,.022)
           }
         }
         if(tr)for(let s of par){
           linha(G,[0,a,0],[s*.213,a+.119,0],.037);linha(G,[s*.213,a+.119,0],[s*.213,a+.308,0],.027);
           tubo(G,s*.213,a+.34,0,.062,.179,.003)
         }
         if(k==='arpao')for(let s of par)linha(M,[0,a+.16,0],[s*.143,a-.017,0],.058,.001)
       }
       bola(tr?jade:G,0,a,.055,.042,.048,.015)
     }else{
       const l=k==='adaga'?.562:k==='montante'?1.78:1.416,w=k==='rapieira'?.033:k==='montante'?.154:k==='katana'?.047:.084;
       const d=k==='katana'?.12:k==='sabre'?.236:0;
       const y=.203;
       placa(k==='montante'?0x232031:k==='katana'?0x853ec5:A,[[-w,y],[-w,y+l*.53],[d-w,y+l*.91],[d,y+l],[d+w,y+l*.86],[w,y+l*.52],[w,y]]);
       for(const s of par)placa(fio,[[w*.59,y],[w*.59,y+l*.53],[d,y+l],[d+w,y+l*.87],[w,y+l*.52],[w,y]],s*.033,.008);
       tubo(G,0,.174,0,k==='montante'?.243:.148,.044);
       if(/sabre|rapieira/.test(k))aro(G,.025,-.022,.017,.202,.023);
       if(k==='rapieira')bola(G,0,.19,0,.21,.064,.21);
       bola(G,0,-.265,0,.079,.064,.078);
       if(k==='katana'||k==='montante'||k==='sabre')placa(cabo,[[-.036,-.204],[.039,-.219],[.14,-.499],[.05,-.448],[.006,-.479]],0,.022)
     }
   }
   const mesh=unir();mesh.name=i.nome;return mesh
 }
 const par=[-1,1];
 function vestir(i,parte='torso'){
   const {tubo,bola,placa,linha,aro,unir}=oficina(),n=nome(i),[fundo,tom,borda]=tecido(i);
   const capa=/manto|capa/.test(n),couro=/couro|jaqueta|uniforme/.test(n),escamas=/escamas|leviata/.test(n);
   if(parte==='ombro'){
     bola(fundo,0,0,0,.235,.206,.226);
     for(let j=0;j<(couro?1:3);j++){
       const y=.102-j*.105;
       tubo(j%2?fundo:tom,0,y,0,.244,.133,.193);tubo(borda,0,y-.068,0,.246,.015)
     }
     if(/leviata/.test(n))linha(borda,[0,.126,0],[.181,.43,0],.085,.004)
   }else if(capa){
     // As dobras da capa deixam as pernas livres.
     for(let j=-5;j<=5;j++){
       const x=j*.092;
         const pano=tubo(j%2?fundo:tom,x*1.3,-.46,-.363+.047*Math.abs(j),.17,1.69,.083,j*.053);
         pano.scale.z=.69;pano.rotation.x=.237
     }
     aro(fundo,0,.348,0,.276,.107,Math.PI/2);
     for(const k of par){
       bola(fundo,k*.257,.304,.006,.293,.123,.236);
       linha(borda,[0,.214,.343],[k*.318,.314,.231],.016);
       for(let h=0;h<3;h++)bola(tom,k*(.251+.072*h),.335-h*.026,.044,.168,.099,.217)
     }
     bola(borda,0,.205,.343,.082,.082,.028);bola(tom,0,.205,.368,.053,.053,.021)
   }else{
     for(let j=0;j<5;j++){
       const w=.35+.026*j,y=-.394+j*.147;
       tubo(fundo,0,y,0,w,.172,w+.025).scale.z=.716;
       if(!couro&&!escamas&&j<3)for(const s of par){
          // Acompanhar a curva das placas para o detalhe não sumir dentro do peito.
          const ponto=(a,d)=>[s*w*Math.sin(a),y-.074+a*.127+d,(w+.039)*.73*Math.cos(a)];
          for(let u=0;u<5;u++){
             const a=u*.21;
             linha(tom,ponto(a,0),ponto(a+.21,0),.029,.03);
             linha(borda,ponto(a,-.031),ponto(a+.21,-.031),.009)
          }
       }
       tubo(borda,0,y-.079,0,w+.007,.016).scale.z=.72
     }
     for(let k of par){
       bola(fundo,k*.198,.155,.097,.259,.226,.213);
       if(!couro&&!escamas){
          bola(fundo,k*.158,.142,.168,.24,.197,.184);
          linha(tom,[k*.23,.26,.336],[k*.322,.185,.283],.011,.004)
       }
         linha(borda,[0,couro?-.13:.036,.339],[k*.253,.342,.225],.022);
         if(couro){
           placa(tom,[[k*.236,.345],[k*.31,.22],[k*.049,-.037]],.327,.023);
           for(let j=0;j<4;j++)bola(G,k*.147,-.023-j*.105,.306,.024,.024,.022)
         }
     }
     if(escamas)for(let j=0;j<5;j++)for(let u=-3;u<=3;u++){
       const x=(u+(j%2)*.33)*.097,y=.12-j*.111;
       bola((u+j)%2?fundo:tom,x,y,.331-.46*x*x,.064,.09,.038)
     }
     if(!couro){
       tubo(fundo,0,.345,0,.224,.142,.205);tubo(G,0,.417,0,.214,.018);
       if(escamas){
          placa(borda,[[-.087,.214],[0,.298],[.087,.214],[0,.068]],.381,.016);
          bola(T,0,.203,.4,.047,.06,.022)
       }else{
          aro(borda,0,.252,.379,.03,.011);linha(borda,[0,.226,.389],[0,.048,.389],.013);
          linha(borda,[-.057,.186,.389],[.057,.186,.389],.012);
          for(const s of par){
            linha(borda,[0,.045,.389],[s*.094,.114,.389],.014);
            linha(borda,[s*.094,.114,.389],[s*.054,.114,.389],.016,.002)
          }
       }
     }else{
       tubo(B,0,-.324,0,.381,.094).scale.z=.82;
       aro(G,0,-.324,.322,.068,.015)
     }
   }
   return unir()
 }
 const familias=[
   ['sextante',/sextante/],['cartas',/estojo de cartas/],['maleta',/maleta de cirurgia/],['prensa',/prensa botanica/],
   ['costura',/kit de costura/],['lupa',/lupa/],['microscopio',/microscopio/],['monoculo',/lente de disfarce/],
   ['balanca',/balanca/],['luneta',/mira balistica/],['tabuleiro',/mesa de estrategia/],['plaina',/plaina/],
   ['luva',/luva|braco mecanico/],['bota',/bota/],['colar',/colar|broche/],['anel',/anel\b/],
   ['coroa',/diadema|coroa/],['visor',/visor|oculos/],['escudo',/escudo/],
   ['pulso',/log pose|propulsor|bracelete/],['lente',/bussola|astrolabio|compasso/],
   ['leme',/leme/],['livro',/livro|caderno|enciclopedia|mapa|carta/],['comunicador',/comunicador|gravador/],
   ['ferramenta',/picareta|faca|martelo|pincel/],['vela',/vela de/],['bandolim',/bandolim/],['mascara',/mascara/]
 ];
 function modelo(i){
   const s=i.equipado||slot(i);
   if(s==='roupa'||s==='arma')return s;
   return familias.find(([,r])=>r.test(nome(i)))?.[0]||(s==='reliquia'?'reliquia':s==='naval'?'lente':'bolsa')
 }
 function objeto(i,k){
   const {tubo,bola,aro,caixa,linha,placa,unir,pi}=oficina(),n=nome(i);
   const cor=/jade/.test(n)?J:/obsidiana/.test(n)?0x191324:/solar/.test(n)?0xff9a11:/leviata/.test(n)?T:0x49cbff;
   if(k==='luva'){
     const metal=/mecanico/.test(n);
     bola(metal?A:0xffe6ad,0,-.02,0,.127,.183,.13);tubo(M,0,.129,0,.158,.175,.186);
     tubo(G,0,.211,0,.19,.025);
     for(let j=0;j<4;j++)bola(metal?A:M,(j-1.5)*.05,-.163,.006,.033,.1,.097);
     bola(G,0,.103,.172,.056,.045,.018)
   }else if(k==='bota'){
     tubo(A,0,.118,0,.158,.361,.198);
     bola(A,0,-.096,.168,.209,.153,.368);
     bola(B,0,-.211,.168,.214,.062,.366);
     for(let y of [.002,.15,.265]){
       tubo(y>.25?G:M,0,y,0,.201,.041);caixa(G,.085,y,.18,.062,.061,.045)
     }
   }else if(k==='visor'||k==='mascara'){
     aro(C,0,0,0,.24,.022,pi/2);
     for(let s of par){bola(0x117c80,s*.095,0,.224,.087,.081,.058);aro(G,s*.095,0,.25,.082,.014);bola(0x94ffff,s*.095-.016,.027,.277,.023,.017,.009)}
     if(k==='mascara')bola(M,0,-.092,.206,.167,.103,.055)
   }else if(k==='coroa'){
     aro(G,0,0,0,.274,.017,pi/2);
     for(let j=-3;j<=3;j++)linha(G,[j*.054,0,.269-.008*j*j],[j*.077,.122-.015*Math.abs(j),.274-.008*j*j],.036,.001);
     bola(cor,0,.024,.293,.06,.06,.025)
   }else if(k==='colar'||k==='reliquia'){
     for(let s of par)linha(G,[s*.186,.259,-.107],[0,.049,0],.014);
     aro(G,0,0,0,.081,.016);bola(cor,0,0,0,.07,.082,.037);bola(P,-.026,.022,.034,.014,.019,.007)
   }else if(k==='anel'){
     aro(G,0,0,0,.042,.012,pi/2);bola(cor,0,.004,.05,.035,.035,.022)
   }else if(k==='escudo'||k==='lente'||k==='leme'){
     const leme=k==='leme',a=k==='escudo';
     if(!leme)bola(a?0x2176ad:0xffdda1,0,0,0,.236,.236,.066);
     aro(leme?C:G,0,0,0,.236,.024);
     for(let j=0;j<8;j++){
       const x=Math.cos(j*pi/4),y=Math.sin(j*pi/4);
       linha(leme?C:a?T:G,[0,0,.041],[x*(leme?.32:.212),y*(leme?.32:.212),.047],leme?.017:.007);
       bola(G,x*.212,y*.212,.045,.019,.019,.017)
     }
     if(/bussola|compasso/.test(n)){
       bola(G,0,.396,-.092,.234,.19,.071);
       bola(/polar/.test(n)?M:C,0,.396,-.043,.211,.173,.043);
       for(let j=-3;j<=3;j++)bola(P,j*.041,.416+.073*Math.sin(j*4),.001,.009,.009,.005)
     }
     if(/astrolabio/.test(n)){
        aro(O,0,0,.078,.137,.013);aro(G,0,.285,0,.05,.012);
        linha(G,[-.19,-.082,.103],[.19,.082,.103],.016);
     }else if(!a&&!leme){linha(R,[0,0,.087],[.064,.176,.087],.041,0);linha(M,[0,0,.087],[-.064,-.176,.087],.042,0)}
     bola(G,0,0,.071,.064,.064,.034);
   }else if(k==='sextante'){
     for(const s of par)linha(G,[0,.208,0],[s*.21,-.111,0],.024);
     for(let j=0;j<15;j++){
        const a=(j-7)*.086;
        linha(G,[.388*Math.sin(a),.208-.388*Math.cos(a),0],[.388*Math.sin(a+.087),.208-.388*Math.cos(a+.087),0],.026);
        bola(M,.387*Math.sin(a),.208-.387*Math.cos(a),.025,.006,.013,.004)
     }
     linha(O,[0,.207,.045],[.088,-.198,.045],.018);
     linha(G,[-.047,.108,.048],[.24,.16,.048],.024,.06);bola(T,.239,.16,.048,.016,.04,.041);
     aro(G,0,.21,0,.052,.014)
   }else if(k==='cartas'){
     for(const s of par){
       tubo(0xffe2a3,s*.061,0,0,.06,.484);tubo(C,s*.061,.249,0,.041,.007)
     }
     caixa(C,0,0,0,.261,.284,.163);
     for(const y of [-.123,.123])caixa(O,0,y,0,.276,.026,.17);
     aro(G,0,0,.084,.058,.009)
   }else if(k==='costura'){
     for(const s of par){
       tubo(s>0?R:V,s*.107,-.04,0,.09,.195);
       for(let j=-1;j<=1;j+=2)tubo(G,s*.107,-.04+j*.102,0,.107,.018);
       aro(G,s*.044,.19,.093,.036,.009);
       linha(P,[s*.044,.152,.095],[-s*.052,-.13,.096],.014,.003)
     }
   }else if(k==='balanca'){
     tubo(C,0,-.2,0,.153,.058,.107);tubo(G,0,.024,0,.024,.43);
     linha(G,[-.202,.18,0],[.202,.18,0],.015);bola(G,0,.23,0,.038,.046,.036);
     for(const s of par){
       tubo(G,s*.187,-.064,0,.047,.052,.113);
       for(const l of par)linha(G,[s*.187,.18,0],[s*.187+l*.107,-.04,0],.004)
     }
   }else if(k==='prensa'||k==='tabuleiro'){
     const mesa=k==='tabuleiro';
     for(const s of par){
       caixa(C,0,s*.053,0,.395,.043,.36);
       for(const l of par){
         tubo(G,s*.164,.028,l*.143,.012,.247);
         tubo(O,s*.164,.165,l*.143,.031,.046)
       }
     }
     caixa(mesa?M:0xffe8b6,0,.084,0,.373,.018,.311);
     if(mesa)for(let j=-2;j<=2;j++){
       caixa(G,j*.06,.095,0,.004,.004,.302);caixa(G,0,.095,j*.062,.335,.004,.004);
       tubo([R,G,A,J,M][j+2],j*.052,.128,j%2*.093,.027,.071,.012)
     }else for(let j=-2;j<=2;j++)bola(J,j*.028,.101,j*.038,.048,.014,.045)
   }else if(k==='microscopio'){
     tubo(M,0,-.201,0,.17,.041);
     tubo(O,-.117,-.03,0,.045,.337);
     caixa(A,0,-.074,0,.266,.043,.225);
     linha(M,[.05,-.031,0],[-.052,.281,0],.062);
     for(let j=0;j<3;j++)tubo(G,.04-j*.04,j*.12,0,.076,.024,.076,.334);
     bola(G,-.109,.139,.038,.064,.073,.057)
   }else if(k==='plaina'){
     caixa(C,0,-.041,0,.444,.117,.17);caixa(A,0,-.112,0,.456,.032,.179);
     linha(A,[-.074,-.092,0],[.071,.14,0],.061);
     bola(O,-.156,.057,0,.045,.066,.052);aro(C,.144,.072,0,.058,.03)
   }else if(k==='maleta'){
     caixa(C,0,0,0,.433,.243,.189);aro(C,0,.133,0,.076,.018);
     for(let s of par)caixa(O,s*.151,0,0,.023,.259,.195);
     caixa(P,0,.017,.096,.167,.156,.014);
     for(const [w,h] of [[.1,.03],[.03,.1]])caixa(R,0,.017,.106,w,h,.009);
     caixa(G,0,-.079,.105,.054,.045,.023)
   }else if(k==='luneta'){
     tubo(C,0,0,0,.066,.452,.108);
     for(let j=0;j<4;j++)tubo(G,0,-.211+j*.139,0,.081+j*.014,.033);
     bola(T,0,.227,0,.096,.028,.096)
   }else if(k==='lupa'||k==='monoculo'){
     aro(G,0,.11,0,.136,.019);
     bola(0x84bdd5,0,.11,0,.127,.127,.036);bola(P,-.047,.17,.026,.028,.022,.006);
     if(k==='lupa'){
       tubo(C,0,-.161,0,.042,.268,.032);for(let s of par)tubo(G,0,-.161+s*.115,0,.048,.031)
     }else for(let j=0;j<13;j++)aro(G,.137+.047*Math.sin(j*.38),.11-j*.025,0,.017,.006,(j%2)*1.21)
   }else if(k==='vela'){
     for(let j=0;j<6;j++){
       caixa(0xf3dcaa,0,0,j*.017,.394,.288,.016);
       linha(0xe5c998,[-.192,0,j*.017],[.192,0,j*.017],.024)
     }
     for(let j=-3;j<=3;j++)cabo(j);
     function cabo(j){caixa(O,-.103,j*.042,.048,.024,.046,.127,j%2?.15:-.15)}
     placa(O,[[.02,-.053],[.11,.088],[.11,-.068]],.11,.009);
     caixa(C,.08,-.073,.114,.147,.017,.008)

   }else if(k==='pulso'){
     tubo(C,0,0,0,.168,.231);
     if(/log pose/.test(n))for(let j=-1;j<=1;j++){
       const x=Math.sin(j*.76)*.178,z=Math.cos(j*.76)*.18;
       bola(G,x,0,z,.078,.078,.06);bola(0xffefb2,x,0,z+.023,.065,.064,.051);
       linha(R,[x,0,z+.077],[x+j*.028,.057,z+.075],.008)
     }else for(let s of par){
       tubo(A,s*.091,0,.175,.067,.297);tubo(G,s*.091,.095,.175,.071,.046);tubo(T,s*.091,-.203,.175,.003,.155,.057)
     }
   }else if(k==='ferramenta'){
     if(/faca/.test(n))for(const s of par){
        tubo(C,s*.067,.156,0,.033,.241);tubo(G,s*.067,.049,0,.036,.031);
        placa(A,[[s*.067-.016,.028],[s*.067+.072,.028],[s*.067+.051,-.15],[s*.067-.017,-.23-.061*s]])
     }else{
        tubo(C,0,0,0,.034,.613);for(const s of par)tubo(G,0,s*.218,0,.039,.037);
        if(/pincel/.test(n))tubo(0xfce8bc,0,.294,0,.042,.141,.104);
        else if(/picareta/.test(n))for(const s of par)linha(A,[0,.25,0],[s*.263,.13,0],.064,0);
        else{caixa(A,0,.24,0,.374,.135,.131);aro(G,0,.24,.073,.04,.009)}
     }
   }else if(k==='bandolim'){
     bola(C,0,-.112,0,.202,.239,.091);caixa(O,0,.185,0,.054,.437,.064);bola(B,0,-.05,.086,.065,.065,.014)
   }else{
     const c=/caderno/.test(n)?0xb6794c:/enciclopedia/.test(n)?M:C;
     caixa(c,0,0,0,.329,.357,.138);caixa(G,0,-.122,0,.337,.027,.148);
     if(k==='livro'){
        caixa(0xffdea6,.019,0,0,.31,.314,.144);caixa(c,.004,0,.078,.328,.351,.017);
        for(const s of par)caixa(G,0,s*.148,.089,.292,.012,.008);
        caixa(O,-.143,0,.089,.032,.321,.014);aro(/caderno/.test(n)?R:G,0,0,.092,/enciclopedia/.test(n)?.097:.061,.012)
     }
     if(/gravador/.test(n))for(const s of par){aro(A,s*.079,.116,.106,.06,.019);bola(G,s*.079,.116,.102,.024,.024,.019)}
     else if(k==='comunicador'){caixa(T,0,.079,.078,.247,.096,.023);tubo(G,.126,.23,0,.019,.21)}
     if(k==='bolsa')aro(C,0,.168,0,.074,.016);
     caixa(G,0,0,.082,.069,.065,.027)
   }
   return unir()
 }
 function colocar(i,montar){
   const k=modelo(i),p=perfil(i);
   if(k==='arma')for(let lado of p.par?par:[-1])montar(arma(i),'arma',lado);
   else if(k==='roupa'){
     montar(vestir(i),'torso',0);
     if(!/capa|manto/.test(nome(i)))for(const lado of par)montar(vestir(i,'ombro'),'ombro',lado)
   }else for(let lado of (k==='luva'||k==='bota')&&!/mecanico/.test(nome(i))?par:[1])montar(objeto(i,k),k,lado)
 }
 function vitrine(i){
   const D=window.THREE,g=new D.Group(),p=perfil(i);
   colocar(i,(o,k,s)=>{
     if(k==='ombro')o.position.set(s*.447,.21,0);
     else if(k==='arma'){
       if(p.longo&&p.classe==='tiro')o.rotation.y=1.35;
       if(p.par)o.position.set(s*.168,s*(p.longo?.21:.03),.01);
       else if(!p.longo)o.rotation.z=-.48
     }else if(k==='luva'||k==='bota')o.position.x=s*.22;
     else if(k==='tabuleiro'||k==='prensa'||k==='luneta')o.rotation.x=.76;
     g.add(o)
   });return g
 }
 function equipar(itens,b){
   const {juntas:j,m,braco,Y,pontos,id}=b,visuais=[],maos=[];
   for(const i of itens.filter(a=>a.equipado)){
     const f=perfil(i);
     colocar(i,(o,k,s)=>{
       const lado=s<0?'R':'L',mao=j['Hand'+lado],cot=j['Forearm'+lado],peito=j.Chest;
       let pai=peito;
       if(k==='arma'){
         pai=mao;o.position.set(.02*s,-.138*braco,.083);
         o.rotation.x=f.classe==='punho'&&f.tipo==='punho'?0:f.longo?.24:.78;
         o.rotation.z=f.longo||f.tipo==='punho'?0:-s*.49;maos.push(o)
       }else if(k==='torso'){
         o.position.set(0,Y-pontos[3].y-.276,-.039);
         o.scale.set(Math.max(m.peito/.494,m.cintura/.353),m.ombroY/1.105,m.dorso/.24)
       }else if(k==='ombro'){
         pai=j['UpperArm'+lado];o.scale.setScalar(.82+m.biceps*1.43)
       }else if(k==='luva'){pai=mao;o.position.set(0,-.111*braco,.082)}
       else if(k==='bota'){
         if(id==='sereia'){pai=j.Pelvis;o.scale.setScalar(.57);o.position.set(.34*s,.191,.23)}
         else{pai=j['Foot'+lado];o.position.set(0,.038,.036);o.scale.set(1,m.canela,1.145)}
       }else if(k==='visor'||k==='mascara'||k==='coroa'){
         pai=j.Head;o.position.set(0,k==='coroa'?.298:.149,.076);o.scale.setScalar(m.cabeca/.51)
       }else if(k==='anel'){pai=mao;o.position.set(.029,-.223*braco,.161)}
       else if(k==='colar'||k==='reliquia'){
         o.position.set(k==='reliquia'?-.16:0,k==='reliquia'?-.148:.048,m.dorso*1.48+.032)
       }else if(k==='escudo'||k==='pulso'){
         pai=cot;o.position.set(k==='escudo'?.263:.043,-.316*braco,.169);
         if(k==='escudo'){o.scale.setScalar(1.72);o.rotation.y=.91}
       }else{
         pai=j.Pelvis;const naval=i.equipado==='naval';
         o.position.set((naval?-1:1)*m.quadril*1.04,.146,m.dorso*.882);o.rotation.y=naval?-.59:.59;
         o.scale.setScalar(k==='leme'?.52:k==='lente'?.66:.81)
       }
       if(k==='tabuleiro'||k==='prensa'||k==='luneta')o.rotation.x=1.24;
       o.name=i.nome;o.userData.slot=i.equipado;pai.add(o);visuais.push(o)
     })
   }
   return {visuais,maos,perfil:perfil(itens.find(i=>i.equipado==='arma'))}
 }
 // A rede recebe apenas o índice da arte pública e o encaixe. Nenhum nome
 // digitado pelo jogador, atributo da ficha ou item guardado entra no pacote.
 const campos={arma:'vArma',roupa:'vRoupa',acessorio:'vAcessorio',reliquia:'vReliquia',naval:'vNaval'};
 function compartilhar(visual,itens){
    const v={...visual};
    for(const i of itens){
      const chave=campos[i.equipado],arte=window.Bordo?.artes?.get(i.nome);
      if(!chave||!arte||arte[0]<1||arte[0]>8||arte[1]>24)continue;
      v[chave]=arte[0]*100+arte[1]
    }
    return v
 }
 let nomes;
 function observar(visual){
    if(!visual||!window.Bordo?.artes)return [];
    if(!nomes)nomes=new Map([...Bordo.artes].map(([nome,[folha,i]])=>[100*folha+i,nome]));
    const pecas=[];
    for(const [equipado,chave] of Object.entries(campos)){
       const codigo=visual[chave];
       if(!Number.isInteger(codigo)||codigo<100||!nomes.has(codigo))continue;
       pecas.push({equipado,nome:nomes.get(codigo)})
    }
    return pecas
 }
 return {slot,normalizar,perfil,modelo,tecido,equipar,vitrine,compartilhar,observar,catalogo}
})();
