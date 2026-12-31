// Formas e movimentos dos guardiões regionais. O eixo +Z aponta para a presa.
window.Guardioes=(()=>{
 const familias={
   deserto:'escorpiao',cacto:'escorpiao',dual:'escorpiao',fabrica:'escorpiao',
   coral:'serpente',canal:'serpente',agua:'serpente',barco:'serpente',mangue:'serpente',baleia:'serpente',
   ossos:'saurio',arvore:'saurio',pomar:'saurio',
   forte:'colosso',arena:'colosso',pagode:'colosso',mansao:'colosso',tumulo:'colosso',branca:'colosso',
   moinho:'ave',nuvem:'ave',farol:'ave',balao:'ave',neve:'ave'
 };
 function criar(T,o,estilo,id,objeto){
    const familia=id==='amazon-lily'?'serpente':familias[estilo];
    if(!familia)return;
    if(familia==='saurio'||familia==='serpente')return Fauna.criar(familia,o);
    if(familia==='escorpiao')return Fauna.criar(estilo==='deserto'?'escorpiao':'obsidiana',o);
    const ouro=0xffb935,osso=0xffe6bd,escuro=0x202138,olho=0xff5538;
    const pele=({colosso:estilo==='tumulo'?0x594065:0x425878,ave:estilo==='neve'?0x82b9d7:0x3a3564})[familia];
    const b=(...args)=>objeto(o,'bola',...args);
    const grupo=(x,y,z)=>{
       const g=new T.Group();g.position.set(x,y,z);o.add(g);return g
    };
    const ponta=(pai,c,x,y,z,r,h)=>objeto(pai,'pico',c,x,y,z,r,h,r);
    const lados=[-1,1],asas=[],bracos=[],pernas=[];
    // Perfis de seção elíptica ao longo da curva. Uma crista em relevo
    // acompanha o eixo de cada pena, do cálamo à ponta.
    function perfil(pai,c,secoes,n=10){
       const v=[],faces=[],cores=[],cor=new T.Color();
       for(const [i,[x,y,z,w,h,luz=1]] of secoes.entries()){
         for(let j=0;j<n;j++){
           const a=j/n*2*Math.PI,k=i*n+j;
           v.push(x+Math.sin(a)*w,y+Math.cos(a)*h,z);
           cor.set(typeof c==='function'?c(a,z):c);
           const l=luz*(.88+.12*Math.cos(a));
           cores.push(cor.r*l,cor.g*l,cor.b*l);
           if(i){const r=i*n+(j+1)%n;faces.push(k-n,k,r,r,r-n,k-n)}
         }
       }
       const g=new T.BufferGeometry();
       g.setAttribute('position',new T.Float32BufferAttribute(v,3));
       g.setAttribute('color',new T.Float32BufferAttribute(cores,3));
       g.setIndex(faces);g.computeVertexNormals();
       const m=new T.Mesh(g,material);pai.add(m);return m
    }
    const material=new T.MeshLambertMaterial({side:T.DoubleSide,vertexColors:true});
    window.Mare?.tinta(material,true);
    const plumagem=0x253364,profundo=0x121830,azul=0x477ac5,marfim=0xffe4ac;
    const cabeca=familia==='ave'?grupo(0,1.376,.423):null;
    if(familia==='ave'){
       // Um peito contínuo com transição do dorso para o papo.
       perfil(o,(a,z)=>z>.292+.124*Math.cos(a)?marfim:z>.183?plumagem:pele,[
         [0,.842,-.946,.008,.008],[0,.844,-.742,.199,.222],[0,.874,-.521,.386,.389],
         [0,.876,-.29,.493,.531],[0,.878,-.058,.542,.606],[0,.91,.147,.542,.618],
         [0,.93,.237,.515,.58],[0,.943,.321,.483,.55],[0,.952,.412,.444,.504],
         [0,.964,.522,.364,.416],[0,.987,.63,.248,.313],[0,1,.708,.009,.013]
       ],24);
       const oval=(...args)=>objeto(cabeca,'bola',...args);
       oval(plumagem,0,.031,-.04,.427,.412,.461);
       // Bico com ponta recurvada e mandíbula inferior independente.
       perfil(cabeca,0xb75e20,[[0,-.109,.26,.194,.123],[0,-.158,.481,.151,.074],[0,-.171,.604,.052,.041],[0,-.17,.628,.002,.002]]);
       perfil(cabeca,ouro,[[0,-.015,.276,.186,.151],[0,-.023,.433,.175,.148,1.34],[0,-.053,.576,.136,.083,1.14],[0,-.13,.673,.054,.042,.96],[0,-.218,.68,.003,.002,.56]]);
       for(const k of lados){
          oval(profundo,k*.208,.074,.316,.166,.121,.08).rotation.z=k*.36;
          oval(0xff8e20,k*.205,.073,.36,.092,.081,.053);
          oval(0x150e25,k*.197,.065,.397,.037,.062,.024);
          oval(0xffffe8,k*.193-.017,.099,.417,.017,.017,.013);
          oval(0x9d4817,k*.102,.038,.539,.021,.014,.012);
          const sobrancelha=oval(marfim,k*.218,.194,.346,.232,.052,.064);
          sobrancelha.rotation.set(.08,k*.29,k*.39);
          for(let j=0;j<4;j++){
             const x=k*(.291+.024*j),y=.136-j*.091;
             perfil(cabeca,[ouro,marfim,azul,plumagem][j],[
               [k*.18,y,.304,.055,.038],[x,y,.216,.107,.094],[x+k*.107,y-.046,.013,.081,.079],[x+k*.247,y-.105,-.302,.003,.003]
             ]);
          }
          for(let i=0;i<3;i++){
             const x=k*(.049+i*.11),h=.35-.052*i;
             perfil(cabeca,i===0?ouro:i===1?azul:pele,[
               [x,.211,.29,.046,.048],[x,h,.12,.098,.118],[x*1.31,h+.11,-.14,.082,.067],[x*1.82,h+.232,-.53,.002,.002]
             ])
          }
          const asa=grupo(k*.38,1.164,.016);asas.push(asa);
          objeto(asa,'bola',plumagem,k*.312,0,-.134,.545,.228,.377);
          for(let camada=0;camada<3;camada++)for(let i=0;i<8;i++){
             const f=i/7,largura=.105+.041*f;
             const cor=camada===0?(i%2?0x263c72:profundo):camada===1?(i%2?azul:0x82bdef):i%2?pele:plumagem;
             const pena=perfil(asa,cor,[
               [0,0,0,.066,.074,.61],[0,.053,.206,largura,.099,.95],
               [0,.064,.491,largura,.069,1.28],[0,.073,.731,.093,.041,1.11],
               [0,.115,.87,.057,.031,camada===0?1.8:1.21],[0,.195,1,.001,.001,1.5]]);
             pena.position.set(k*(.038+.681*f),f*.129+camada*.079-.061,.036+.071*camada);
             pena.rotation.order='YXZ';pena.rotation.y=k*(2.948-1.485*f);
             pena.rotation.x=.269-.417*f-.04*camada;
             pena.scale.z=(.741+.743*f)*(1-.26*camada)
          }
          for(let j=0;j<4;j++){
             const t=j/3;
             const punta=perfil(asa,j===2?ouro:azul,[[0,0,0,.07,.11],[0,.02,.31,.124,.095],[0,.131,.62,.002,.002]]);
             punta.position.set(k*(.085+t*.635),.092+.102*t,.194);
             punta.rotation.y=k*(1.5+.54*t);
          }
          for(let j=0;j<5;j++){
             const x=k*(.033+j*.074),z=.707-j*.054,h=1.22+j*.013;
             perfil(o,j%2?0xffd07a:osso,[[x*.75,h,.274,.084,.106],[x,h,z-.09,.112,.157],[x*1.21,h-.18,z,.067,.092],[x*1.33,h-.39,z-.054,.001,.001]])
          }
          for(let j=0;j<4;j++){
             const pena=perfil(o,j===2?azul:plumagem,[[0,0,0,.11,.082],[0,.06,.48,.148,.071],[0,.33,1,.002,.002]]);
             pena.position.set(k*.122,.771,-.42);pena.rotation.y=k*(3.094-.168*j);pena.scale.z=1.36-j*.105
          }
       }
       b(ouro,0,1.093,.71,.114,.126,.069);b(0x27e7f0,0,1.096,.767,.062,.079,.035);
    }else{
       b(escuro,0,1.05,0,.52,.68,.34);
       objeto(o,'bloco',pele,0,1.3,0,1.28,.67,.76);
       objeto(o,'bloco',ouro,0,1.34,.404,.43,.43,.09).rotation.z=.785;
       b(pele,0,1.83,0,.39,.41,.41);b(escuro,0,1.8,.23,.39,.19,.23);
       for(const k of lados){
          const braco=grupo(k*.77,1.44,0);bracos.push(braco);
          objeto(braco,'bola',pele,0,0,0,.34,.33,.41);
          objeto(braco,'poste',escuro,0,-.41,0,.22,.66,.24);
          objeto(braco,'poste',ouro,0,-.65,.03,.32,.15,.32);
          objeto(braco,'bloco',pele,0,-.86,.13,.53,.47,.55);
          ponta(o,ouro,k*.33,2.17,0,.13,.5).rotation.z=-k*.42
       }
    }
    for(const k of lados){
       if(!cabeca){
         b(escuro,k*.188,1.81,.4,.115,.105,.105);
         b(olho,k*.188,1.81,.455,.074,.068,.076);
       }
       const perna=grupo(k*.31,.72,-.09);pernas.push(perna);
       objeto(perna,'bola',pele,0,-.23,0,.21,.43,.25);
       objeto(perna,'bola',cabeca?ouro:escuro,0,-.59,.12,.195,.122,.245);
       if(cabeca){
         objeto(perna,'poste',ouro,0,-.452,0,.142,.212,.134);
         for(let i=-1;i<2;i++){
           const x=.108*i;
           perfil(perna,ouro,[[x,-.562,.126,.053,.061],[x*1.2,-.581,.298,.071,.066],[x*1.5,-.624,.429,.051,.046]]);
           perfil(perna,profundo,[[x*1.46,-.623,.403,.053,.052],[x*1.53,-.644,.469,.036,.032],[x*1.57,-.704,.501,.002,.002]])
         }
       }
    }
    // Uma chamada por articulação. As peças sem movimento próprio são
    // unidas uma vez, e as demais preservam seus pivôs.
    const fixos=[o,...asas,...bracos,...pernas,cabeca].filter(Boolean);
    for(const grupo of fixos){
       const partes=grupo.children.filter(p=>p.isMesh);
       if(!partes.length)continue;
       const v=[],n=[],c=[],idx=[],vert=new T.Vector3(),normais=new T.Matrix3();
       for(const parte of partes){
         parte.updateMatrix();normais.getNormalMatrix(parte.matrix);
         const {position,normal,color}=parte.geometry.attributes,base=v.length/3;
         for(let i=0;i<position.count;i++){
           vert.fromBufferAttribute(position,i).applyMatrix4(parte.matrix).toArray(v,v.length);
           vert.fromBufferAttribute(normal,i).applyNormalMatrix(normais).toArray(n,n.length);
           if(color)vert.fromBufferAttribute(color,i).toArray(c,c.length);
           else parte.material.color.toArray(c,c.length)
         }
         const indices=parte.geometry.index;
         for(let i=0;i<(indices?.count??position.count);i++)idx.push(base+(indices?indices.getX(i):i));
         parte.removeFromParent();
         if(parte.material===material)parte.geometry.dispose()
       }
       const g=new T.BufferGeometry();
       for(const [s,data] of [['position',v],['normal',n],['color',c]])g.setAttribute(s,new T.Float32BufferAttribute(data,3));
       g.setIndex(idx);
       const malha=new T.Mesh(g,material);malha.castShadow=malha.receiveShadow=true;grupo.add(malha)
    }
    let arrancada=-1,marcha=0;
    return {familia,animar(t,fase,preparo,ataque,vel=0,dt=1/60){
       marcha+=(Math.min(1,Math.abs(vel)) - marcha)*-Math.expm1(-14*dt);
       const carga=Fauna.carga(t,preparo);
       if(ataque)arrancada=t;
       const impacto=Fauna.impacto(t,preparo,arrancada);
       const bater=Math.sin(t*3.82);
       if(cabeca){
         cabeca.rotation.x=.054*bater-.22*carga+.31*impacto;
         cabeca.rotation.y=.106*Math.sin(t*1.78)*(1-carga);
         cabeca.position.z=.423+.217*impacto;
       }
       asas.forEach((g,i)=>{
          g.rotation.z=(i?1:-1)*(.107+.19*bater+carga*.49-impacto*.4);
          g.rotation.y=(i?1:-1)*(.196+.06*Math.sin(t*3.82-.6)-.3*impacto);
       });
       pernas.forEach((g,i)=>g.rotation.x=(i?1:-1)*.38*Math.sin(fase)*marcha);
       bracos.forEach((g,i)=>g.rotation.x=-1.54*carga+.18*Math.sin(fase)*(i?1:-1)*marcha-.75*impacto);
       o.rotation.x=-carga*.115+.167*impacto+.018*bater
    }}
 }
 return {criar}
})();
