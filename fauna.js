// Fauna costeira. Um desenho por espécie, uma malha por indivíduo.
// Coordenadas em repouso no espaço do animal, com o focinho em +Z.
window.Fauna=(()=>{
 'use strict';
 const T=window.THREE,{PI,cos,sin,min,max,abs}=Math;
 const lados=[-1,1],marfim=0xffedc7,tinta=0x151226,ouro=0xffb333;
 const moldes=new Map(),lim=x=>max(0,min(1,x));
 const vetor=(...p)=>new T.Vector3(...p);
 function desenhar(tipo){
   const pontos=[],cores=[],faces=[],indices=[],pesos=[],camadas=[],juntas=[],nomes={};
   const paleta=new Map();
   const camada=tipo==='lobo'?1:tipo==='javali'||tipo==='montaria'?2:tipo==='saurio'||tipo==='serpente'?3:
     tipo==='gaivota'?4:tipo.startsWith('peixe')?5:6;
   let detalhe=0;
   function cor(c){
     if(!paleta.has(c))paleta.set(c,new T.Color(c));
     return paleta.get(c)
   }
   function osso(nome,pai,x,y,z){
     nomes[nome]=juntas.length;juntas.push({nome,pai,x,y,z});return nome
   }
   osso('corpo',null,0,0,0);
   // Anéis perpendiculares à espinha. A largura e a espessura variam
   // separadamente, inclusive nas pontas das penas e nas dobras das patas.
   function perfil(junta,pele,secoes,n=12,transversal=false){
     // Suavizar os perfis longos no desenho, sem subdividir a cada quadro.
     if(n>=12&&secoes.length>=5){
       const anel=(a,b,c,d)=>b.slice(0,5).map((_,j)=>
         .5*(b[j]+c[j])+.0625*(b[j]+c[j]-a[j]-d[j]));
       const elo=v=>Array.isArray(v)?v:[v,v,0];
       const base=secoes;secoes=[];
       for(let i=0;i<base.length-1;i++){
         const a=base[max(0,i-1)],b=base[i],c=base[i+1],d=base[min(i+2,base.length-1)];
         const meio=anel(a,b,c,d);
         meio[5]=b[5];
         meio[6]=[...elo(b[6]||junta),...elo(c[6]||junta)];
         secoes.push(b,meio)
       }
       secoes.push(base.at(-1))
     }
     const centros=secoes.map(s=>vetor(s[0],s[1],s[2]));
     let eixo=transversal?vetor(0,0,1):vetor(1,0,0);
     for(let i=0;i<secoes.length;i++){
       const [x,y,z,rx,ry,tonalidade,ligacao]=secoes[i],base=pontos.length/3;
       const tangente=centros[min(i+1,centros.length-1)].clone().sub(centros[max(i-1,0)]).normalize();
       if(abs(eixo.dot(tangente))>.999)eixo.set(0,1,0);
       const normal=vetor().crossVectors(tangente,eixo).normalize();
       eixo=vetor().crossVectors(normal,tangente);
       const elo=ligacao||junta;
       const [a,b,f,d=a,e=b,g=f]=Array.isArray(elo)?elo:[elo,elo,0];
       const m=Array.isArray(elo)&&elo.length===6 ? .5 : 0;
       for(let l=0;l<n;l++){
         const u=cos(2*PI*l/n),v=sin(2*PI*l/n),p=centros[i].clone().addScaledVector(eixo,rx*u).addScaledVector(normal,ry*v);
         const pintar=tonalidade??pele;
         const pigmento=typeof pintar==='function'?pintar(p.x,p.y,p.z,u,v):pintar;
         const c=cor(pigmento);
         camadas.push(detalhe||(pigmento===marfim||pigmento===tinta||pigmento===ouro?7:camada));
         const luz=.90+.10*(normal.y*v+eixo.y*u);
         pontos.push(p.x,p.y,p.z);cores.push(c.r*luz,c.g*luz,c.b*luz);
         indices.push(nomes[a],nomes[b],nomes[d],nomes[e]);
         pesos.push((1-f)*(1-m),f*(1-m),(1-g)*m,g*m);
         if(!i)continue;
         const k=base+l,r=base+(l+1)%n;
         faces.push(k-n,r-n,k,k,r-n,r)
       }
       if(!i||i===secoes.length-1)for(let l=2;l<n;l++)
          faces.push(base,base+l-(i?1:0),base+l-(i?0:1))
     }
   }
   function oval(j,c,x,y,z,w,h,d,n=10){
     const s=[];
     for(let i=0;i<=6;i++){
       const a=PI*i/6,r=max(.014,sin(a));s.push([x,y,z-d*cos(a),w*r,h*r])
     }
     perfil(j,c,s,n)
   }
   function olho(j,k,x,y,z,r,ang,iris=ouro){
     detalhe=8;
     const camada=(cor,w,h,d,l,dy=0,dx=0)=>oval(j,cor,k*(x+r*(l*sin(ang)+dx)),y+dy*r,z+r*l*cos(ang),w*r,h*r,d*r);
     camada(tinta,1.18,.94,1,0);camada(iris,.93,.836,.83,.436);
     camada(0x140f1d,.409,.574,.483,.918);camada(0xffffff,.171,.171,.171,1.357,.244,-.085);detalhe=0
   }
   const corpo='corpo',cabeca='cabeca',queixo='queixo';
   function feras(lobo,sela){
     const costa=lobo?0x455378:0x412139,pele=lobo?0x879fc3:0x96462a;
     const luz=lobo?0xd2ebf7:0xc6733e,peito=lobo?0xfff8e9:0x71332a;
     const sombra=lobo?0x324162:0x321a28,rosado=lobo?0x996377:0xb36152;
     const pelo=(x,y,z,u,v)=>v<-.39?peito:v>.56+.09*cos(23*z)?costa:v>.27?pele:luz;
     perfil(corpo,pelo,lobo?[
       [0,.91,-.94,.06,.05],[0,.91,-.86,.24,.24],[0,.93,-.66,.34,.34],[0,.94,-.35,.307,.32],
       [0,.94,-.08,.31,.31],[0,.92,.21,.354,.405],[0,.94,.48,.414,.469],[0,.98,.68,.356,.42],[0,1.03,.82,.12,.18]
     ]:[
       [0,.72,-1.04,.024,.026],[0,.72,-.978,.28,.27],[0,.73,-.8,.41,.421],[0,.762,-.56,.475,.49],
       [0,.79,-.17,.508,.54],[0,.794,.19,.532,.581],[0,.82,.428,.514,.61],[0,.84,.598,.47,.565],
       [0,.82,.818,.343,.411],[0,.8,.96,.14,.24]
     ],20);
     const y=lobo?1.39:.86;
     osso(cabeca,corpo,0,y-.155,.59);
     osso(queixo,cabeca,0,y-.122,.914);
     if(lobo){
       // Juba, garganta clara e máscara em V.
       perfil([corpo,cabeca,.45],(x,y,z,u,v)=>v<-.06?peito:v<.42?luz:pele,[
         [0,1,.25,.24,.21],[0,1.11,.435,.429,.382],[0,1.187,.621,.404,.42],[0,1.33,.781,.357,.395],[0,1.395,.967,.274,.248]
       ],18);
       perfil(cabeca,(x,y,z,u,v)=>v<.12+abs(u)*.23?peito:v>.68*abs(u)+.13?costa:pele,[
         [0,1.37,.678,.221,.23],[0,1.414,.84,.366,.341],[0,1.425,1,.356,.324],[0,1.403,1.137,.294,.28],
         [0,1.38,1.22,.237,.202],[0,1.35,1.265,.19,.142]
       ],20);
       perfil(cabeca,(x,y,z,u,v)=>v>.58?pele:peito,[
         [0,1.339,1.126,.234,.155],[0,1.345,1.305,.193,.124],[0,1.314,1.471,.15,.097],[0,1.32,1.526,.122,.078]
       ],16);
       oval(cabeca,0x212739,0,1.353,1.524,.144,.083,.067);
       for(const k of lados){
         oval(cabeca,tinta,k*.071,1.364,1.578,.036,.022,.011,8);
         // Mechas sobrepostas na região da nuca e na transição para as patas.
         for(let i=0;i<7;i++){
           const y=1.537-.122*i,x=.233+.169*sin(i*PI/7),z=.597+.081*sin(i*1.5);
           const raiz=i<3?pele:i===3?luz:peito;
           perfil([corpo,cabeca,.34],raiz,[[k*(x-.071),y+.037,z+.137,.069,.08],
             [k*x,y,z,.094,.112],[k*(x+.081),y-.073,z-.162,.066,.071],
             [k*(x+.12),y-.195,z-.342,.003,.002,i<3?costa:luz]],8)
         }
         for(let i=0;i<3;i++){
           const x=k*(.033+.083*i);
           perfil(corpo,peito,[[x,1.122,.853,.08,.063],[x,.911,.853-i*.023,.114,.067],
             [x,.755+.023*i,.877-i*.024,.074,.042],[x*1.19,.583+.061*i,.93-i*.023,.002,.003]],9)
         }
       }
       oval(queixo,peito,0,1.189,1.25,.178,.083,.238);
       oval(queixo,tinta,0,1.223,1.29,.174,.046,.225);
     }else{
       perfil(cabeca,(x,y,z,u,v)=>v>.7?costa:v<-.37?peito:pele,[
          [0,.86,.457,.426,.45],[0,.861,.694,.481,.499],[0,.866,.918,.45,.431],[0,.847,1.107,.347,.332],
          [0,.778,1.242,.283,.235],[0,.755,1.413,.239,.182],[0,.794,1.558,.213,.153]
       ],20);
       oval(cabeca,0x5c2830,0,.795,1.564,.247,.184,.086,16);
       oval(cabeca,rosado,0,.814,1.608,.219,.142,.056,16);
       oval(queixo,peito,0,.54,1.157,.243,.107,.342);
       oval(queixo,sombra,0,.59,1.185,.229,.061,.332);
       for(const k of lados){
         for(let i=0;i<7;i++){
           const z=.731-.106*i,x=k*.244,h=1.305-.059*i;
           perfil(corpo,i%2?costa:peito,[[x,h-.17,z+.129,.062,.074],[x*1.225,h-.044,z-.002,.089,.096],
              [x*1.54,h+.028,z-.144,.051,.053],[x*1.92,h+.101,z-.28,.002,.003]],8)
         }
       }
       // Cerdas inclinadas da nuca até a garupa.
       for(let i=0;i<14;i++){
          const z=.966-i*.129,h=1.44-.17*(z-.37)**2-.23*max(0,z-.54),r=(sela&&z<.35&&z>-.53)?.018:.16+.06*sin(i*1.7);
          perfil(z>.65?cabeca:corpo,costa,[[0,h-.18,z,.113,.14],[0,h,z-.054,.12,.108],[0,h+r*.65,z-.135,.081,.071,sombra],[0,h+r,z-.257,.002,.002,sombra]],8)
       }
     }
     for(const k of lados){
       const orelha=osso('orelha'+k,cabeca,k*.235,y+.187,.868);
       const a=lobo?.21:.27;
       perfil(orelha,costa,[[k*a,y+.118,.88,.148,.136],[k*(a+.047),y+.236,.871,.168,.116],
           [k*(a+.112),y+.421,.833,.105,.078],[k*(a+(lobo?.166:.26)),y+(lobo?.608:.507),.77,.009,.007]],12);
       perfil(orelha,rosado,[[k*(a+.028),y+.217,.981,.044,.021],[k*(a+.063),y+.301,.973,.087,.026],
           [k*(a+.114),y+.41,.91,.05,.019],[k*(a+.153),y+.521,.843,.003,.002]],8);
       if(lobo){
         for(let j=0;j<3;j++){
           const h=1.452-.092*j;
           perfil(cabeca,j===0?pele:peito,[[k*.201,h,1.167,.075,.077],[k*.301,h-.013,1.019,.123,.103],
             [k*.381,h-.041,.902,.081,.09],[k*(.457+.024*j),h-.136,.755,.002,.002]],9);
         }
         olhoLobo(k);
         perfil(cabeca,marfim,[[k*.136,1.269,1.389,.033,.035],[k*.137,1.182,1.389,.027,.023],[k*.125,1.147,1.362,.002,.002]],8);
       }else{
         oval(cabeca,tinta,k*.096,.827,1.654,.044,.064,.022);
         olhoJavali(k);
         // A presa nasce na mandíbula e recurva para fora do focinho.
         perfil(queixo,marfim,[[k*.162,.554,1.245,.089,.096,0xbe874a],[k*.283,.532,1.322,.101,.101],
             [k*.401,.589,1.36,.092,.087],[k*.48,.714,1.363,.068,.061],[k*.522,.844,1.315,.039,.035],[k*.528,.959,1.219,.002,.002]],12);
         for(let j=0;j<3;j++){
           const h=.655+j*.145;
           perfil(cabeca,j===2?pele:peito,[[k*.32,h,1.047,.11,.089],[k*.416,h,.835,.081,.126],[k*.512,h-.123,.594,.003,.003]],8)
         }
       }
     }
     function olhoLobo(k){
       olho(cabeca,k,.206,1.444,1.211,.072,.48,0xffb12a);
       perfil(cabeca,sombra,[[k*.109,1.479,1.289,.018,.013],[k*.211,1.513,1.231,.069,.037],[k*.318,1.524,1.112,.014,.031]],9)
     }
     function olhoJavali(k){
       olho(cabeca,k,.306,.951,1.12,.079,.76);
       perfil(cabeca,costa,[[k*.191,.964,1.22,.021,.021],[k*.318,1.015,1.151,.072,.06],[k*.434,1.059,.944,.056,.045]],9)
     }
     for(let i=0;i<4;i++){
       const frente=i<2,k=i%2?1:-1,x=k*(lobo?.236:.29),z=frente?.508:-.586;
       const pata=osso('pata'+i,corpo,x,.87,z);
       const dobra=frente?-.055:.126;
       const junta=osso('junta'+i,pata,x,.436,z+dobra);
       const pe=osso('pe'+i,junta,x,.119,z);
       const c=lobo?luz:pele,r=lobo?.17:.209;
       perfil(pata,c,[[x,.94,z,r*.83,r],[x,.809,z+.011,r,r*1.27],
         [x,.608,z+dobra*.58,r*.83,r],[x,.445,z+dobra,r*.73,r*.79,null,[pata,junta,.48]],
         [x,.306,z+(frente?-.064:-.086),r*.52,r*.55,peito,junta],
         [x,.169,z-.011,r*.45,r*.463,lobo?peito:sombra,junta],
         [x,.081,z+.015,r*.497,r*.48,lobo?peito:sombra,pe]],12);
       oval(pe,lobo?peito:sombra,x,.098,z+.057,.12,.094,.154);
       const dedos=lobo?3:2;
       for(let j=0;j<dedos;j++){
          const px=x+(j-(dedos-1)/2)*.078;
          oval(pe,lobo?luz:0x231c29,px,.064,z+.133,lobo?.05:.069,.059,.099,8);
          if(lobo)oval(pe,sombra,px,.049,z+.221,.017,.017,.033,6)
       }
     }
     osso('cauda',corpo,0,.994,-.794);
     osso('ponta','cauda',0,.67,-1.294);
     if(lobo){
       for(const k of lados)for(let j=0;j<4;j++){
         const y=.931-.112*j,z=-.984-j*.157;
         perfil(j<2?'cauda':'ponta',j<2?pele:luz,[[k*.102,y,z,.062,.071],[k*.147,y-.01,z-.103,.062,.055],
           [k*.196,y-.092,z-.265,.002,.003]],8)
       }
       perfil('cauda',pele,[[0,1.03,-.662,.084,.105],[0,.993,-.896,.128,.127,costa],
          [0,.871,-1.119,.175,.165],[0,.688,-1.274,.192,.188,null,['cauda','ponta',.42]],
          [0,.513,-1.412,.15,.145,luz,'ponta'],[0,.436,-1.588,.105,.095,peito,'ponta'],[0,.431,-1.808,.003,.003,peito,'ponta']],14)
     }else{
       perfil('cauda',peito,[[0,.906,-.879,.042,.046],[0,.986,-1.07,.038,.041],[0,1.133,-1.127,.03,.03],[0,1.128,-1.259,.025,.026],
          [0,1.008,-1.274,.02,.023],[0,.913,-1.212,.041,.04,sombra],[0,.811,-1.185,.003,.003,sombra]],8)
     }
     if(sela){
       detalhe=7;
       perfil(corpo,0x166079,[[0,.838,-.474,.469,.513,ouro],[0,.838,-.405,.49,.536],[0,.828,.13,.535,.567],[0,.823,.211,.531,.574,ouro]],20);
       oval(corpo,0x5d2831,0,1.326,-.089,.367,.106,.435);
       for(const k of lados){
         perfil(corpo,0x4a2225,[[k*.154,1.387,-.145,.049,.014],[k*.438,1.179,-.19,.06,.016],
           [k*.536,.864,-.249,.061,.018],[k*.445,.531,-.222,.037,.016]],9,true);
         oval(corpo,ouro,k*.536,.874,-.252,.029,.086,.084);
         oval(corpo,0x174456,k*.559,.874,-.252,.017,.063,.06)
       }
       detalhe=0;
     }
   }
   function gaivota(){
     const branco=0xfff8ec,cinza=0x8ca1bf;
     perfil(corpo,(x,y,z,u,v)=>v>.38&&z<.09?cinza:branco,[
       [0,.04,-.298,.032,.044],[0,.016,-.147,.094,.086],[0,0,.015,.124,.111],
       [0,.008,.132,.105,.098],[0,.051,.21,.068,.074],[0,.089,.258,.046,.052]
     ]);
     osso(cabeca,corpo,0,.065,.203);
     oval(cabeca,branco,0,.114,.231,.084,.083,.101);
     perfil(cabeca,ouro,[[0,.106,.294,.049,.037],[0,.107,.359,.034,.023],[0,.101,.411,.021,.021,0xf17726],[0,.077,.431,.003,.002]],8);
     for(const k of lados){
       oval(cabeca,tinta,k*.067,.131,.275,.018,.018,.017,8);
       const asa=osso('asa'+k,corpo,k*.079,.039,.038);
       const ponta=osso('ponta'+k,asa,k*.476,.071,.071);
       perfil(asa,cinza,[[k*.047,.037,.037,.096,.051],[k*.241,.063,.008,.153,.04],
         [k*.409,.082,.035,.128,.026],[k*.487,.074,.077,.087,.023,branco,[asa,ponta,.5]],
         [k*.695,.025,.019,.063,.014,null,ponta],[k*.864,-.032,-.097,.002,.002,tinta,ponta]],10,true);
       for(let i=0;i<9;i++){
         const f=i/8,x=.106+.44*f,z=-.202+.109*f;
         perfil(i<6?asa:ponta,i<5?0xc6d0dd:tinta,[[k*x,.048,.033,.029,.018],[k*(x+.061+.074*f),.033,z+.114,.059,.014],
            [k*(x+.132+.176*f),-.034*f,z,.033,.009],[k*(x+.157+.206*f),-.041*f,z-.061,.002,.002,i===8?branco:null]],7,true)
       }
       for(let i=0;i<3;i++)perfil(corpo,branco,[[0,.028,-.143,.027,.013],[k*.029*i,.058,-.291,.044,.01],[k*(.059*i+.014),.066,-.439+.032*i,.024,.006]],7)
     }
   }
   function peixe(){
     const variante=Number(tipo.at(-1)),pele=[0xff8820,0x1176b9,0xffc127][variante];
     const faixa=variante===0?marfim:variante===1?tinta:0xe26326;
     osso('cauda',corpo,0,0,-.093);
     const lista=[];
     for(let i=0;i<=24;i++){
       const f=i/24,z=-.22+.434*f,r=.17+.86*sin(PI*f)**.81;
       const padrao=[6,14,20].some(n=>abs(i-n)<1.5);
       lista.push([0,.009*cos(f*PI),z,r*.072,r*.113,padrao?faixa:pele,['cauda',corpo,lim((z+.173)*9)]])
     }
     perfil(corpo,pele,lista);
     for(const k of lados){
       oval(corpo,tinta,k*.055,.024,.144,.021,.022,.021,8);
       oval(corpo,marfim,k*.073,.031,.147,.005,.006,.005,6);
       perfil('cauda',faixa,[[0,0,-.174,.019,.035],[0,0,-.233,.013,.043],[0,k*.034,-.299,.01,.05,pele],[0,k*.093,-.345,.002,.002]],8);
       perfil(corpo,pele,[[k*.053,0,.071,.018,.021],[k*.102,-.026,0,.028,.029],[k*.134,-.051,-.042,.003,.003]],8)
     }
     perfil(corpo,faixa,[[0,.083,.097,.016,.021],[0,.121,.017,.019,.041],[0,.114,-.078,.014,.032],[0,.081,-.151,.002,.002]],8)
   }
   function reptil(serpente){
     const pele=serpente?0x0c8493:0x358357,sombra=serpente?0x0d3454:0x153e40;
     const brilho=serpente?0x35d6c1:0x9cca59,ventre=0xffd685;
     const escamas=(x,y,z,u,v)=>v<-.39?ventre:v>.78?brilho:v>.12+.62*cos(z*17)?sombra:pele;
     const h=serpente?1.39:1.413;
     if(serpente){
       // Pescoço e corpo contínuos desde a base do crânio até o fim da cauda.
       const aneis=[];
       let pai=corpo;
       for(let i=0;i<=30;i++){
          const f=i/30,z=.577-3.07*f,a=lim(1-f*3.5),y=.116+.10*(1-f)+1.13*a*a;
          const x=.47*sin(f*2.6*PI)*sin(f*PI);
          const r=.011+.234*(1-f**2.6);
          if(i%3===0)pai=osso('elo'+i/3,pai,x,y,z);
          aneis.push([x,y,z,r,r*.93,(x,y,z,u,v)=>v>.49?ventre:i%6<2?sombra:v<-.76?brilho:pele,i>27?pai:[pai,'elo'+(Math.floor(i/3)+1),i%3/3]])
       }
       perfil(corpo,pele,aneis,16);
       for(const k of lados){
         perfil(corpo,sombra,[[k*.133,.449,.087,.11,.15],[k*.31,.816,.224,.172,.149,pele],
             [k*.451,1.19,.343,.168,.121,brilho],[k*.434,1.429,.448,.042,.043]],14);
         oval(corpo,ouro,k*.402,1.134,.451,.101,.165,.039);
         oval(corpo,sombra,k*.402,1.142,.48,.053,.113,.025)
       }
     }else{
        perfil(corpo,escamas,[[0,.882,-1.128,.18,.213],[0,.938,-.742,.343,.364],[0,.95,-.39,.456,.491],
           [0,.943,-.14,.467,.493],[0,.927,.11,.438,.474],[0,.942,.34,.341,.382],[0,1.147,.547,.289,.391],
           [0,1.331,.639,.296,.279],[0,1.434,.851,.222,.203]],18);
        osso('cauda',corpo,0,.935,-.657);
        osso('ponta','cauda',0,.747,-1.573);
        perfil('cauda',escamas,[[0,.935,-.55,.359,.385],[0,.93,-.925,.28,.273],[0,.846,-1.21,.22,.206],
           [0,.747,-1.513,.161,.155,null,['cauda','ponta',.4]],[0,.688,-1.81,.12,.117,pele,'ponta'],
           [0,.699,-2.19,.077,.069,brilho,'ponta'],[0,.852,-2.646,.004,.004,brilho,'ponta']],14);
        for(let j=0;j<11;j++){
          const z=.543-.227*j,y=1.426-.47*max(0,-z-.42),r=.112-.006*j;
          perfil(z>-.66?corpo:z>-1.52?'cauda':'ponta',0xd05229,[[0,y-.12,z,r,r],[0,y+.057,z-.041,r*.61,r*.86,0xff852e],[0,y+.252-j*.012,z-.184,.004,.004,ouro]],8)
        }
        for(let i=0;i<2;i++){
          const k=lados[i],x=k*.334;
          const coxa=osso('pata'+i,corpo,x,.931,-.284);
          const canela=osso('junta'+i,coxa,x,.448,-.044);
          const pe=osso('pe'+i,canela,x,.15,-.275);
          perfil(coxa,pele,[[x,.984,-.378,.154,.186],[x,.837,-.233,.284,.319],[x,.647,-.125,.249,.266],
             [x,.471,-.043,.168,.171,brilho,[coxa,canela,.5]],[x,.346,-.226,.128,.12,pele,canela],[x,.252,-.342,.108,.119,pele,canela],[x,.083,-.24,.102,.114,ventre,pe]]);
          for(let d=-1;d<2;d++)perfil(pe,ventre,[[x,.112,-.342,.075,.071],[x+.091*d,.094,-.18,.088,.079],[x+.134*d,.087,.017-.06*abs(d),.058,.062,tinta],[x+.177*d,.036,.182-.071*abs(d),.002,.002,tinta]],9);
          const mao=osso('mao'+k,corpo,k*.264,1.02,.38);
          perfil(mao,pele,[[k*.274,1.02,.346,.111,.106],[k*.392,.7,.37,.082,.077],[k*.404,.779,.599,.064,.059],[k*.353,.707,.711,.062,.057,ventre],[k*.349,.602,.753,.003,.003,tinta]],10);
          for(let j=0;j<2;j++)perfil(mao,ventre,[[k*(.371+.043*j),.736,.673,.035,.035],[k*(.368+.039*j),.683,.783,.027,.027,tinta],[k*(.342+.04*j),.577,.794,.002,.002,tinta]],8)
        }
     }
     osso(cabeca,corpo,0,h,.512);osso(queixo,cabeca,0,h-.144,.736);
     const r=serpente?.91:1;
     perfil(cabeca,(x,y,z,u,v)=>v>.63?brilho:v<-.45?sombra:pele,[
        [0,h,.443,.15,.216],[0,h+.042,.651,.351,.31],[0,h+.05,.833,.417,.325],[0,h+.019,1.022,.382,.273],
        [0,h+.002,1.182,.316,.204],[0,h+.011,1.403*r,.327,.198],[0,h,1.552*r,.266,.157],[0,h-.043,1.616*r,.167,.093]],18);
     oval(cabeca,0x45152c,0,h-.16,1.113,.314,.067,.45*r);
     oval(queixo,ventre,0,h-.303,1.09,.292,.091,.5*r);
     oval(queixo,0xa93149,0,h-.246,1.105,.266,.072,.444*r);
     for(const k of lados){
       olhoEscama(k);
       for(let j=0;j<4;j++){
          const z=.681+.138*j;
          oval(cabeca,j%2?brilho:sombra,k*(.372-.013*j),h-.044+.026*sin(j),z,.023,.019,.033,8)
       }
       oval(cabeca,sombra,k*.194,h+.049,1.537*r,.054,.037,.037);
       perfil(cabeca,sombra,[[k*.292,h+.129,1.17,.039,.028],[k*.371,h+.205,.968,.077,.069],[k*.361,h+.306,.657,.15,.123],[k*.481,h+.469,.412,.002,.002,serpente?ouro:0xff6425]],10);
       for(let j=0;j<(serpente?1:6);j++){
          const x=k*(serpente?.212:.298-.011*j),z=serpente?1.309:.874+.107*j;
          const l=serpente?.323:.096+.044*(j%2);
          perfil(cabeca,marfim,[[x,h-.142,z,.037,.043],[x,h-.171,z+.014,.042,.041],[x,h-.158-l*.54,z+.012,.024,.026],[x*.92,h-.15-l,z-.04,.002,.002]],9)
       }
       if(serpente)perfil(queixo,0xef2859,[[0,h-.185,1.259,.039,.013],[0,h-.212,1.621,.028,.014],[k*.104,h-.221,1.841,.002,.002]],7)
     }
     function olhoEscama(k){olho(cabeca,k,.352,h+.092,1.026,.088,1,0xff7f10)}
   }
   function escorpiao(){
     const pele=tipo==='obsidiana'?0x493355:0xa33624, borda=tipo==='obsidiana'?0xa579dc:0xf37a26;
     for(let i=0;i<6;i++){
       const z=-.827+i*.241,r=.269+.155*sin(i*.6);
       perfil(corpo,pele,[[0,.425,z-.197,r*.75,.157,tinta],[0,.425,z-.099,r,.226,borda],[0,.414,z+.096,r,.228],[0,.41,z+.178,r*.73,.174,tinta]],14)
     }
     perfil(corpo,pele,[[0,.45,.14,.36,.209],[0,.445,.34,.43,.253,borda],[0,.439,.537,.371,.23],[0,.414,.693,.239,.146,tinta]]);
     for(const k of lados){
       for(let j=0;j<3;j++)olho(corpo,k,.083+.103*j,.585-.023*j,.631-.051*j,.061-j*.008,.51,0xff5329);
       perfil(corpo,tinta,[[k*.078,.389,.568,.109,.087],[k*.133,.439,.74,.092,.104],[k*.109,.371,.873,.071,.063,borda],[k*.04,.312,.881,.002,.002]],8);
       for(let i=0;i<4;i++){
         const z=.348-.296*i,d=.347-.225*i,x=k*(.791+.103*sin(i));
         const perna=osso('perna'+k+'_'+i,corpo,k*.302,.409,z);
         perfil(perna,pele,[[k*.244,.402,z,.086,.084],[k*.538,.39,z+d*.5,.066,.068,tinta],[x,.625,z+d,.081,.08,borda],
          [x+k*.112,.437,z+d*1.21,.062,.052],[x+k*.222,.143,z+1.42*d,.041,.04,tinta],[x+k*.224,.014,z+1.53*d,.003,.003,tinta]],9,true)
       }
       const braco=osso('garra'+k,corpo,k*.288,.412,.404);
       const dedo=osso('dedo'+k,braco,k*.852,.512,1.223);
       perfil(braco,pele,[[k*.247,.413,.341,.145,.161],[k*.6,.421,.514,.135,.126,borda],[k*.802,.399,.756,.13,.146,tinta],
         [k*.819,.486,.994,.229,.203],[k*.812,.529,1.171,.237,.216,borda],[k*.753,.536,1.279,.143,.139],
         [k*.62,.53,1.419,.109,.081],[k*.475,.554,1.65,.006,.006,tinta]],12);
       perfil(dedo,pele,[[k*.913,.531,1.183,.1,.084],[k*.944,.537,1.348,.105,.107,borda],[k*.87,.531,1.517,.094,.089],[k*.702,.547,1.635,.048,.053,tinta],[k*.589,.552,1.697,.002,.002,tinta]],10)
     }
     let pai=corpo;
     const arco=[[-.705,.42],[-1.089,.572],[-1.221,.921],[-1.19,1.301],[-.99,1.602],[-.68,1.764],[-.334,1.761],[-.043,1.654]];
     for(let j=1;j<arco.length;j++){
       const [z,y]=arco[j-1],[w,h]=arco[j],r=.17-j*.007;
       pai=osso('elo'+j,pai,0,y,z);
       perfil(pai,pele,[[0,y,z,r*.74,r*.74,tinta],[0,y*.65+h*.35,z*.65+w*.35,r,r],[0,y*.15+h*.85,z*.15+w*.85,r*1.08,r*1.08,borda],[0,h,w,r*.77,r*.77,tinta]],10)
     }
     perfil(pai,tinta,[[0,1.705,-.152,.084,.08],[0,1.633,.052,.167,.162,borda],[0,1.526,.166,.143,.14],[0,1.392,.19,.067,.056],[0,1.218,.086,.003,.003]])
   }
   if(tipo==='gaivota')gaivota();
   else if(tipo.startsWith('peixe'))peixe();
   else if(tipo==='serpente'||tipo==='saurio')reptil(tipo==='serpente');
   else if(tipo==='escorpiao'||tipo==='obsidiana')escorpiao();
   else feras(tipo==='lobo',tipo==='montaria');
   const geometria=new T.BufferGeometry();
   geometria.setAttribute('position',new T.Float32BufferAttribute(pontos,3));
   geometria.setAttribute('color',new T.Float32BufferAttribute(cores,3));
   geometria.setAttribute('skinIndex',new T.Uint16BufferAttribute(indices,4));
   geometria.setAttribute('skinWeight',new T.Float32BufferAttribute(pesos,4));
   geometria.setIndex(faces);geometria.computeVertexNormals();geometria.computeBoundingSphere();
   const material=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});
   const sombras=window.Mare?.oclusao(tipo,camadas.length);
   const cobertura=new Float32Array(camadas.length*2);
   for(let i=0;i<camadas.length;i++){
     cobertura[2*i]=(sombras?.[i]||0)/255;
     cobertura[2*i+1]=camadas[i]
   }
   geometria.setAttribute('cobertura',new T.BufferAttribute(cobertura,2));
   material.userData.fauna=true;
   window.Mare?.tinta(material,true);
   return {juntas,geometria,material}
 }
 function curva(f){
   f=lim(f);return f*f*(3-2*f)
 }
 // A extensão termina no contato, em sincronia com o aviso no terreno.
 function carga(t,preparo){
   if(!preparo)return 0;
   const u=t-preparo;
   return curva((u+1)/.817)*(1-curva((u+.183)/.166))
 }
 function impacto(t,preparo,instante){
   return preparo?curva((t-preparo+.156)/.156):1-curva((t-instante)/.377)
 }
 function criar(tipo,grupo){
   if(!moldes.has(tipo))moldes.set(tipo,desenhar(tipo));
   const {geometria,material,juntas}=moldes.get(tipo);
   const mesh=new T.SkinnedMesh(geometria,material);
   const ossos={},lista=[];
   for(const {nome,pai,x,y,z} of juntas){
     const o=new T.Bone();ossos[nome]=o;lista.push(o);o.name=nome;
     const anterior=ossos[pai];
     o.position.set(x,y,z);
     if(anterior)o.position.sub(anterior.userData.repouso);
     o.userData.repouso=vetor(x,y,z);
     (anterior||mesh).add(o)
   }
   mesh.name='Fauna · '+tipo;
   mesh.bind(new T.Skeleton(lista));
   mesh.boundingSphere=geometria.boundingSphere.clone();
   mesh.boundingSphere.radius*=1.52;
   mesh.castShadow=mesh.receiveShadow=true;
   grupo.add(mesh);
   const familia=tipo==='obsidiana'?'escorpiao':tipo;
   const {corpo,cabeca,queixo,cauda,ponta}=ossos;
   const saurio=tipo==='saurio',lobo=tipo==='lobo';
   let passo=0,marcha=0,instante=-5;
   function animar(t,fase=0,preparo=0,ataque=false,vel=0,dt=1/60){
     if(tipo==='gaivota'){
       const a=t*5.17,bater=.34+.66*(.5+.5*cos(t*1.49));
       for(const k of lados){
          ossos['asa'+k].rotation.z=k*(.10+.594*sin(a)*bater);
          ossos['ponta'+k].rotation.z=k*(-.13+.422*sin(a-1.283)*bater)
       }
       cabeca.rotation.y=sin(t*1.34)*.23;corpo.rotation.x=sin(a-.43)*.04;
       return
     }
     if(tipo.startsWith('peixe')){
       cauda.rotation.y=.57*sin(t*9.62);
       corpo.rotation.y=.129*sin(t*9.62+1.14);
       corpo.rotation.z=.106*cos(t*4);return
     }
     if(ataque)instante=t;
     const golpe=impacto(t,preparo,instante),preparar=carga(t,preparo);
     marcha+=(lim(abs(vel)/1.72)-marcha)*-Math.expm1(-15*dt);
     // O comprimento da passada depende da distância percorrida no espaço local.
     const galope=lim((abs(vel)-3.6)/3.6);
     passo+=vel*dt*(saurio?3.69:lobo?4.46:5.03)/(1+.22*max(0,abs(vel)-3.6));
     const ar=.011*sin(2.84*t),balanco=sin(passo*2)*marcha;
     corpo.position.y=ar-.075*preparar+.061*golpe;
     corpo.rotation.x=.082*golpe-.046*preparar;
     if(familia==='escorpiao'){
       for(let j=1;j<=7;j++){
         const r=ossos['elo'+j].rotation;
         r.x=.027*sin(2*t-j*.4)-.058*preparar+.108*golpe;
         r.z=.037*cos(1.7*t-j*.29)
       }
       for(const k of lados){
         ossos['garra'+k].rotation.y=k*(.117*sin(t*3+k)+.53*preparar-.382*golpe);
         ossos['dedo'+k].rotation.y=k*(.126+.171*cos(4*t)+.425*preparar-.248*golpe);
         for(let i=0;i<4;i++){
           const a=passo+k*.5*PI+i*PI*.78;
           const r=ossos['perna'+k+'_'+i].rotation;
           r.y=k*.269*sin(a)*marcha;r.z=k*.354*max(0,cos(a))*marcha
         }
       }
       return
     }
     cabeca.rotation.x=.054*cos(t*2.82)+.059*balanco-.242*preparar+.248*golpe;
     cabeca.rotation.y=.159*sin(t*1.73)*(1-preparar)*(1-marcha);
     cabeca.position.z=cabeca.userData.repouso.z+.202*golpe-.084*preparar;
     queixo.rotation.x=(saurio||tipo==='serpente'?.117:.021)+.033*sin(t*3)+.644*preparar+.179*golpe;
     if(tipo==='serpente'){
        for(let j=0;j<=10;j++)ossos['elo'+j].rotation.y=(.115+.15*marcha)*sin(3*t+passo*.38-j*.87);
        corpo.rotation.z=.093*sin(t*2.41);return
     }
     corpo.position.y+=.029*balanco+galope*(.055+.069*sin(passo));
     corpo.rotation.x+=galope*.092*cos(passo);
     corpo.rotation.z=.038*marcha*sin(passo);
     cauda.rotation.y=(lobo?.472:.247)*sin(t*3.26)+.122*sin(passo)*marcha;
     cauda.rotation.x=.109*cos(t*3.5)+(lobo?.357*marcha:0);
     ponta.rotation.y=.301*sin(t*3.26-.8);
     for(const k of lados){
       if(saurio)ossos['mao'+k].rotation.x=k*.33*marcha*sin(passo)+.231*preparar;
       else ossos['orelha'+k].rotation.z=k*(.117*sin(t*3.78+k)**7-.41*preparar)
     }
     for(let i=0;i<(saurio?2:4);i++){
       const a=passo+(i===0||i===3?0:PI)+(i>1?.24:0)+(i===1?-2.61:i===3?2.61:0)*galope;
       const frente=!saurio&&i<2;
       const flexion=(frente?1:-1)*marcha*max(0,sin(a))**2*(saurio?.81:.93);
       const rotacion=(.485+.223*galope)*marcha*cos(a)-flexion*.47;
       ossos['pata'+i].rotation.x=rotacion;
       ossos['junta'+i].rotation.x=flexion;
       ossos['pe'+i].rotation.x=-rotacion-.69*flexion
     }
   }
   return {familia,animar,mesh,desnivel:()=>corpo.position.y,liberar(){mesh.skeleton.dispose();mesh.removeFromParent()}}
 }
 return {criar,carga,impacto}
})();
