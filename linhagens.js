// A espécie vem da ficha. A paleta e as preferências de visual nunca sobrescrevem a anatomia.
window.Linhagens=(()=>{
 const lista=[
 ['Humanos',1,'Proporções humanas','humano'],
 ['Kujas',1.04,'Insígnia de serpente','serpente'],
 ['Tribo das pernas longas',1.23,'Pernas alongadas','pernas'],
 ['Tribo do pescoco longo',1.13,'Pescoço longo e anéis','pescoco'],
 ['Tribo dos bracos longos',1.08,'Braços longos e duas articulações','bracos'],
 ['Tribo dos 3 olhos',1,'Terceiro olho','olho'],
 ['Minks',.97,'Orelhas, focinho e cauda','mink'],
 ['Tontattas',.48,'Estatura pequena, nariz e cauda','tontatta'],
 ['Kinokobitos',.53,'Coroa de cogumelo','cogumelo'],
 ['Gigante',1.6,'Grande estatura, ombros largos','gigante'],
 ['Gigante Ancestral',1.94,'Chifres, presas e porte colossal','ancestral'],
 ['Meio Gigante',1.35,'Estatura alta e ossatura larga','meio'],
 ['Ciborgues',1.09,'Braço mecânico e visor','metal'],
 ['Oni',1.26,'Dois chifres e presas','oni'],
 ['Lunarians',1.17,'Asas negras, chama dorsal e cabelo branco','lunar'],
 ['Bucaneiros',1.27,'Tronco largo e braços robustos','buco'],
 ['Skypeans',1,'Asas brancas e antenas','ceu'],
 ['Shandians',1.03,'Asas brancas e pinturas','shandia'],
 ['Birka',1.05,'Asas voltadas para baixo','birka'],
 ['Homem Peixe',1.17,'Guelras e barbatanas','peixe'],
 ['Sereianos',1.08,'Cauda com nadadeiras','sereia'],
 ['Wotan',1.52,'Gigante com guelras e barbatanas','wotan'],
 ['Yet',1.28,'Pelagem densa e juba','yet'],
 ['Yet ancestral',1.65,'Juba prateada e grandes presas','yetao'],
 ['Numans',1.68,'Ossatura imensa e chifres curvos','numan'],
 ['Stratos shadow',1.11,'Espinhos de sombra e íris de luz','sombra'],
 ['Maffeyans',.89,'Crista de coral e antenas','coral']
 ].map(([nome,escala,descricao,id])=>Object.freeze({nome,escala,descricao,id}));
 const normal=n=>String(n||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 const mapa=new Map(lista.map(i=>[normal(i.nome),i]));
 const extra={humano:0,kuja:1,'tribo das pernas longas':2,'tribo dos tres olhos':5,'tribo dos minks':6,'tribo dos tonttatas':7,kinkobitos:8,gigantes:9,'gigantes ancestrais':10,ciborgue:12,lunarian:14,lunarianos:14,'homens peixe':19,'homem-peixe':19,'homens-peixe':19,tritoes:19,sereiano:20,wotans:21,yeti:22,'yeti ancestral':23,numbers:24};
 const ler=n=>mapa.get(normal(n))||lista[extra[normal(n)]]||lista[0];
 const atual=()=>ler(document.getElementById('raca')?.value||window.Era?.p?.raca||window.Era?.p?.raça||JSON.parse(sessionStorage.getItem('personagemPendente')||'{}')?.raca);
 function montar(pecas,corpo,dados,info){
   const {aro,tira,bola,tubo,grupo,T,mesh}=pecas,{cabeca:c,tronco:b,bracos,pernas,raiz}=corpo;
   const {id,escala}=info,metal='#efb238',gelo='#eaf9ff',pelo=dados.cabelo;
   const m=corpo.medidas,f=m.altura;
   const massa=['gigante','ancestral','buco','wotan','numan','meio','yetao'].includes(id);
   const bruto=['ancestral','yetao','numan','oni'].includes(id);
   const nadador=['peixe','wotan','sereia'].includes(id);
   const asa=['lunar','ceu','birka','shandia'].includes(id);
   const base=m.base;
   raiz.scale.setScalar(escala);
   if(id==='pescoco'){
      for(let j=0;j<5;j++)tubo(b,metal,0,m.ombroY+.211+j*.092,0,m.pescocoR+.02,m.pescocoR+.021,.038)
   }
   const asas=[],olhos=corpo.olhos;
   for(const [i,k] of [-1,1].entries()){
     const a=bracos[i];

     if(id==='bracos'){

        bola(a,metal,0,-.76,.05,.178,.1,.18);bola(a,dados.pele,0,-.694,.05,.164,.107,.172)
     }
     if(asa){
       const g=grupo(b,k*.34,.77,-.27);asas.push(g);
       if(id==='birka')g.rotation.z=-k*1.18;
       const cor=id==='lunar'?'#231d36':gelo;
       g.scale.setScalar(id==='lunar'?1.16:.85);
       for(let j=0;j<7;j++){
          const pena=bola(g,cor,k*(.5+.086*j),.08+j*.111,-.1-j*.04,.15,.39+j*.058,.09);
          pena.rotation.z=-k*(.93-j*.067);
          bola(g,id==='lunar'?'#49395c':'#c9e3fc',k*(.41+.088*j),.07+j*.08,-.02-j*.037,.15,.27,.075).rotation.z=-k;
       }
     }
     if(bruto&&id!=='yetao'){
        const cor=id==='oni'?'#de6150':'#f8dfac';
        tira(c,cor,[k*.47,.4,.13],[k*.815,.638,.15],.164,.112);
        tira(c,cor,[k*.815,.638,.15],[k*.91,1.05,.14],.115,.002)
     }
     if(bruto)tira(c,gelo,[k*.152,-.287,.47],[k*.153,-.135,.557],.061,.002);
     if(id==='mink'){
        tira(c,pelo,[k*.47,.495,.15],[k*.664,1.114,.17],.239,.008);
        tira(c,'#efa58f',[k*.51,.625,.297],[k*.65,1.02,.226],.139,.003);
        bola(c,'#f8dbbd',k*.075,-.126,.54,.128,.105,.091)
     }
     if(id==='yet'||id==='yetao'){
        const cor=id==='yet'?gelo:'#abc8df';
        for(let j=0;j<6;j++){
          bola(c,cor,k*(.24+.06*j),-.36+j*.121,.35,.153);
          bola(a,cor,k*.122,-.1-j*.139,.07,.181);
        }
        tira(c,cor,[k*.27,-.46,.35],[k*.105,-.84,.33],.233,.03)
     }
     if(nadador){
        const cor=id==='wotan'?'#2467c3':'#04999f';
        for(let j=0;j<4;j++){
           tira(c,cor,[k*.542,-.1+j*.1,.05],[k*(.88+.035*j),.065+j*.15,-.13],.134,.003);
           if(j<3)tira(c,'#166873',[k*.402,-.088-j*.073,.44],[k*.522,-.039-j*.073,.301],.018)
        }
        if(id==='sereia'){
           pernas[i].visible=false;
           bola(raiz,cor,k*.268,.247,.12,.17,.446,.088).rotation.z=-k*1.17
        }
     }
     if(id==='ceu'||id==='coral'){
       tira(c,metal,[k*.27,.6,-.11],[k*.45,1.084,.03],.026);
       bola(c,id==='coral'?'#ff8059':gelo,k*.45,1.084,.029,.095)
     }
     if(id==='sombra')for(let j=0;j<4;j++)tira(c,'#513187',[k*.52,.2+j*.1,0],[k*(1-j*.061),.3+j*.3,-.2],.15,.008);
     if(id==='shandia'||dados.tatuagem===1)for(let j=0;j<2;j++)tira(c,id==='shandia'?'#953325':'#342742',[k*.37,-.051-j*.074,.473],[k*.269,-.13-j*.074,.505],.019);
   }
   if(id==='metal'){
     tubo(bracos[1],'#6583aa',0,-.58,.07,.257,.274,1.03);
     for(let j=0;j<6;j++)tubo(bracos[1],'#313753',0,-.2-j*.14,.06,.278,.278,.053);
     bola(c,'#667b9f',.26,.095,.511,.24,.224,.136);bola(c,'#ec343b',.26,.09,.647,.116,.112,.066)
   }
   if(id==='sereia'){
      tubo(raiz,'#1abaac',0,(base+.44)/2,0,m.quadril,.131,base-.23);
      for(let j=0;j<6;j++)tubo(raiz,'#116b97',0,.518+(.156*j)*(base-.45),0,.157+(m.quadril-.14)*j/6,.142+(m.quadril-.14)*j/6,.06)
   }
   if(id==='serpente'){
      aro(b,metal,0,.64,.436,.18,.046);bola(b,'#76ef8a',.15,.587,.46,.084,.061,.068);
      for(const k of [-1,1])tubo(bracos[k===1?1:0],metal,0,-.44,0,.206,.21,.134);
   }
   if(id==='olho'){
      bola(c,dados.pele,0,.39,.533,.18,.169,.098);bola(c,gelo,0,.39,.611,.143,.109,.045);
      bola(c,dados.olhos,0,.39,.658,.073);bola(c,'#141125',0,.39,.718,.039)
   }
   if(id==='mink'||id==='tontatta'){
      bola(c,id==='mink'?'#432835':dados.pele,0,-.079,.625,.092,.067,id==='mink'?.071:.192);
      const cor=id==='mink'?pelo:'#efc995';
      tira(b,cor,[0,.12,-.3],[.67,-.27,-.95],.091,.124);
      tira(b,cor,[.67,-.27,-.95],[1.11,.264,-1.02],.114,.091);
      bola(b,cor,1.11,.27,-1.03,.165,.243,.16)
   }
   if(id==='cogumelo'){
      bola(c,'#da3429',0,.731,0,.986,.43,.811);
      for(let i=0;i<10;i++)bola(c,gelo,Math.sin(i*.628)*.868,.837,Math.cos(i*.628)*.713,.109)
   }
   if(id==='lunar'){
      for(let j=0;j<7;j++)tira(b,j%2?'#ffe057':'#fa5712',[.14,.92,-.42],[.46+.123*j,1.65+.19*(j%4),-.61],.221,.006)
   }
   if(dados.tatuagem===2)for(let i=0;i<3;i++)tira(c,'#922926',[-.37+i*.053,.126,.59],[-.214+i*.051,-.18,.558],.009);
   corpo.asas=asas;corpo.altura=f;corpo.base=base;corpo.centro=f*2.13;
   return corpo;
 }
 const travas=({id})=>({lunar:['pele','cabelo'],sombra:['olhos'],cogumelo:['chapeu'],olho:['chapeu','penteado'],yetao:['cabelo']})[id]||[];
 function fixar(dados,info){
   let v={...dados};
   if(info.id==='lunar'){v.cabelo='#f4e9d0';v.pele='#945132'}
   if(info.id==='yetao')v.cabelo='#f4e9d0';
   if(['gigante','ancestral','numan','yetao'].includes(info.id)&&[1,3].includes(v.altura))v.altura=0;
   if(info.id==='tontatta'&&[2,4].includes(v.altura))v.altura=0;
   if(info.id==='cogumelo'||info.id==='olho')v.chapeu=0;
   if(info.id==='olho')v.penteado=4;
   if(info.id==='sombra')v.olhos='#6eecff';
   if(['mink','oni','ancestral','numan','ceu','coral'].includes(info.id)&&v.chapeu===2)v.chapeu=0;
   return v;
 }
 return {lista,atual,ler,montar,fixar,travas}
})();
