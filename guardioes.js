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
    const ouro=0xffb935,osso=0xffe6bd,escuro=0x202138,olho=0xff5538;
    const pele=({escorpiao:estilo==='deserto'?0xa34b2a:0x4b4761,serpente:0x19758d,saurio:0x387058,colosso:estilo==='tumulo'?0x594065:0x425878,ave:estilo==='neve'?0x82b9d7:0x3a3564})[familia];
    const b=(...args)=>objeto(o,'bola',...args);
    const grupo=(x,y,z)=>{
       const g=new T.Group();g.position.set(x,y,z);o.add(g);return g
    };
    const ponta=(pai,c,x,y,z,r,h)=>objeto(pai,'pico',c,x,y,z,r,h,r);
    const lados=[-1,1],asas=[],cauda=[],bracos=[],pernas=[];
    let altura=1.3,frente=.75;
    if(familia==='ave'){
       b(pele,0,.85,0,.51,.64,.72);b(osso,0,.92,.24,.4,.51,.54);
       b(pele,0,1.42,.44,.44,.42,.47);frente=.79;altura=1.49;
       ponta(o,ouro,0,1.32,1,.21,.6).rotation.x=1.73;
       for(const k of lados){
          const asa=grupo(k*.38,1.14,.05);asas.push(asa);
          objeto(asa,'bola',pele,k*.33,0,-.1,.6,.2,.38);
          for(let i=0;i<6;i++){
             const pena=ponta(asa,i%2?pele:0x8973a2,k*(.35+i*.2),.12+i*.074,-.47+i*.09,.186,1.48-i*.068);
             pena.rotation.z=-k*(.72+.09*i);pena.rotation.x=-.74;
          }
          ponta(o,ouro,k*.25,1.77,.3,.11,.65).rotation.z=-k*.42;
          for(let i=0;i<3;i++)ponta(o,i===1?ouro:pele,k*(i+.1)*.11,.71,-.94,.16,1.18).rotation.x=-1.75
       }
    }else if(familia==='escorpiao'){
       altura=.82;frente=1;
       b(pele,0,.62,0,.63,.44,.96);b(escuro,0,.64,.64,.54,.31,.42);
       for(const k of lados){
         const pinca=grupo(k*.52,.74,.19);bracos.push(pinca);
         objeto(pinca,'bola',escuro,k*.3,-.08,.06,.46,.17,.18);
         objeto(pinca,'bola',pele,k*.65,.11,.44,.32,.36,.46);
         for(const s of lados)ponta(pinca,ouro,k*.65+s*.15,.17,.93,.14,.72).rotation.x=1.57;
         for(let j=0;j<3;j++){
           objeto(o,'poste',escuro,k*.69,.49,-.56+.38*j,.09,.73,.09).rotation.z=k*1.15;
           ponta(o,pele,k, .25,-.56+.38*j,.125,.69).rotation.z=k*3.38
         }
       }
       for(let j=0;j<8;j++){
          const t=j*.43;
          cauda.push(b(j%2?escuro:pele,0,1.17-.62*Math.cos(t),-.69-.58*Math.sin(t),.225,.225,.23))
       }
       ponta(o,0xff7544,0,1.51,-.34,.14,.62).rotation.x=2.48
    }else if(familia==='serpente'){
       altura=1.66;frente=1.05;
       for(let j=0;j<11;j++){
         const t=j/10;
         cauda.push(b(j%3===1?0x379ea0:pele,0,.24+1.14*t**3,-1.44+1.79*t,.18+.32*t,.19+.28*t,.31+.13*t))
       }
       b(pele,0,1.53,.6,.55,.44,.56);b(osso,0,1.29,.77,.45,.16,.49);
       for(const k of lados){
         for(let j=0;j<4;j++)ponta(o,j%2?0x68deda:0x35697c,k*(.58+j*.04),1.64-j*.22,.32,.18,1.04).rotation.z=-k*(.84+j*.41);
         ponta(o,osso,k*.28,1.23,1.13,.087,.38).rotation.z=3.14;
         ponta(o,ouro,k*.3,1.99,.32,.14,.54).rotation.x=-.68
       }
    }else if(familia==='saurio'){
       altura=1.54;frente=1.17;
       b(pele,0,.87,-.1,.57,.64,1.02);b(osso,0,.71,.14,.47,.44,.8);
       b(pele,0,1.19,.54,.45,.59,.51);b(pele,0,1.45,1,.5,.39,.72);
       b(escuro,0,1.28,1.32,.43,.16,.42);b(pele,0,1.12,1.28,.4,.1,.48);
       for(const k of lados)for(let i=0;i<5;i++)ponta(o,osso,k*(.39-.017*i),1.3,1.07+i*.132,.06,.22).rotation.z=3.14;
       for(let j=0;j<8;j++){
          cauda.push(b(pele,0,.81-.032*j,-.83-j*.25,.394-.041*j,.31-.031*j,.38));
          ponta(o,ouro,0,1.57-.095*j,.37-j*.28,.14,.43)
       }
    }else{
       altura=1.81;frente=.4;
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
       const dist=familia==='saurio'?.44:.188;
       b(escuro,k*dist,altura,frente,.115,.105,.105);
       b(olho,k*dist,altura,frente+.055,.074,.068,.076);
       if(['escorpiao','serpente'].includes(familia))continue;
       const perna=grupo(k*(familia==='saurio'?.46:.31),.72,-.09);pernas.push(perna);
       objeto(perna,'bola',pele,0,-.23,0,.21,.43,.25);
       objeto(perna,'bola',familia==='ave'?ouro:escuro,0,-.59,.12,.22,.14,.33);
    }
    return {familia,animar(t,fase,preparo){
       const carga=preparo?Math.min(1,Math.max(0,1-(preparo-t))):0;
       asas.forEach((g,i)=>g.rotation.z=(i?1:-1)*(.26*Math.sin(t*5)+carga*.73));
       cauda.forEach((g,i)=>g.position.x=.25*Math.sin(t*2-i*.55)*(1-i/cauda.length));
       pernas.forEach((g,i)=>g.rotation.x=(i?1:-1)*.51*Math.sin(fase));
       bracos.forEach((g,i)=>g.rotation.x=-1.54*carga+.18*Math.sin(fase)*(i?1:-1));
       o.rotation.x=-carga*.24
    }}
 }
 return {criar}
})();
