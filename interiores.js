// A cena interna usa o mesmo WebGLRenderer. O personagem externo continua na soleira,
// preservando a posição do capitão para a rede, o diário e o retorno ao exterior.
window.Interiores=({T,render,ator,atendente,animar,usar,dizer,servico,voltar,dominio})=>{
 const card=document.createElement('aside');
 card.id='recinto';card.innerHTML='<small></small><strong></strong><span></span><button aria-label="Sair do edifício">Sair ↗</button>';
 document.getElementById('paisagem').append(card);
 const detalhe=card.querySelector('span'),chao=0;
 const equipe=new Map(),clientes=[];
 function pessoa(indice){
    if(!equipe.has(indice))equipe.set(indice,atendente(indice));
    const o=equipe.get(indice);cena.add(o.o,o.sombra);
    o.o.scale.setScalar(.5*(o.b.escalaRacial||1));return o
 }
 let npc,a,local,cena,cam,paredes,coisas,luzes,perto,tempo,selos,meta,perigos,placas,fechadura;
 const ponto=(x,z,nome,fn,raio=1.85)=>coisas.push({x,z,nome,fn,raio});
 function sair(){
   if(!local)return;
   document.body.classList.remove('dentro');
   usar.hidden=true;
   cena.remove(a.o,a.sombra);
   if(npc)cena.remove(npc.o,npc.sombra);npc=null;
   for(const c of clientes)cena.remove(c.o,c.sombra);
   clientes.length=0;
   const descarte=new Set();
   cena.traverse(o=>{if(o.geometry)descarte.add(o.geometry);if(o.material)descarte.add(o.material)});
   descarte.forEach(o=>o.dispose());cena.clear();local=null;perto=null;
   voltar()
 }
 card.querySelector('button').onclick=sair;
 function entrar(dest){
   if(local)return;
   local=dest;tempo=0;selos=0;perto=null;
   coisas=[];paredes=[];placas=[];luzes=[];perigos=[];
   const gruta=!!dest.gruta,indice=dest.predio||0;
   const tipo=dest.chave;
   const taverna=tipo==='taverna',oficina=tipo==='forja',lar=tipo==='lar';
   a??=ator();a.p.set(0,0,3.7);a.vel.setScalar(0);a.y=a.vy=a.ritmo=0;a.pouso=-1;a.o.rotation.y=Math.PI;
   a.o.scale.setScalar((a.b?.escalaRacial||1)*Math.min(.474,.68/a.tam));
   cena=new T.Scene();cam=new T.PerspectiveCamera(51,1,.05,64);
   cena.background=new T.Color(gruta?0x0a1120:0x181828);
   cena.add(a.o,a.sombra);
   const madeira=gruta?0x393746:0x5c322b,ouro=0xf5b943,carvao=0x292639;
   const tapete=[0x9d2f42,0x156873,0x345689,0x873548,0x40635a][indice%5];
   const material=new Map(),geo={caixa:new T.BoxGeometry(),redondo:new T.CylinderGeometry(1,1,1,12),cristal:new T.OctahedronGeometry(),pedra:new T.DodecahedronGeometry()};
   function item(g,c,x,y,z,w,h,d,brilho=false){
     const key=c+'-'+brilho;
     if(!material.has(key))material.set(key,brilho?new T.MeshBasicMaterial({color:c}):new T.MeshStandardMaterial({color:c,roughness:.78}));
     const o=new T.Mesh(geo[g],material.get(key));o.position.set(x,y,z);o.scale.set(w,h,d);cena.add(o);return o
   }
   const bloco=(...args)=>item('caixa',...args);
   const poste=(c,x,y,z,r,h)=>item('redondo',c,x,y,z,r,h,r);
   const obst=(x,z,w,d)=>paredes.push({x,z,w:w/2,d:d/2});
   const candeeiro=(x,z,c)=>{
     bloco(carvao,x,2.54,z,.52,.72,.52);bloco(c,x,2.56,z+.08,.37,.46,.48,true);
     const l=new T.PointLight(c,7.2,6);l.position.set(x,2.52,z+.58);cena.add(l);luzes.push(l)
   };
   cena.add(new T.HemisphereLight(gruta?0xbedbff:0xffe8c1,0xa6818e,1.48));
   const sol=new T.DirectionalLight(0xffe7bd,1.64);sol.position.set(-3,8,4);cena.add(sol);
   for(let i=0;i<24;i++){
     const c=gruta?[0x383849,0x393b51]:[0xa06a48,0x945f40,0x895938];
     const piso=bloco(c[i%c.length],0,-.16,i*.5-5.75,15,.31,.48);
     if(!gruta)window.Mare?.superficie(piso,'sala');
   }
   for(const k of [-1,1]){
     bloco(madeira,k*7.5,1.2,0,.24,2.6,12);
     for(let j=0;j<5;j++)bloco(carvao,k*7.32,1.45,-5+j*2.6,.31,3,.33);
     bloco(madeira,k*4.32,.32,6,6.3,.8,.28);
     for(let j=0;j<2;j++)bloco(ouro,k*1.08,.045,5.1+j*.4,.16,.04,.35);
   }
   bloco(gruta?0x272b41:0xe2ae74,0,2.3,-6,15,4.7,.33);
   for(let j=-3;j<4;j++)bloco(madeira,j*2.38,2.3,-5.72,.23,4.6,.28);
   for(const y of [1.2,4.38])bloco(madeira,0,y,-5.67,15,.22,.28);
   candeeiro(-4.85,-5.1,gruta?0x51fcf3:0xffb158);
   candeeiro(4.85,-5.1,gruta?0x896df2:0xffb158);
   ponto(0,5.72,'Sair para a ilha',sair,1.38);
   for(let j=0;j<3;j++)bloco(0x79fff0,0,.035,5.28+j*.24,.7+j*.43,.045,.105,true);
   if(gruta){
     // O selo ativo acende em ordem. A grade e as armadilhas são obstáculos físicos.
     const variante=dest.extra!=null?1+dest.setor:dominio()%4;
     const sinal=(dominio()+Number(dest.setor||0))%2?1:-1;
     const rota=[[sinal*4.8,3.55],[-sinal*5,-.64],[sinal*4.8,-3.84]];
     for(const k of [-1,1]){
       for(let j=0;j<9;j++){
         const x=k*6.95,z=-5+j*1.23;
         item('pedra',j%2?0x393951:0x515267,x,1,z,.88,2.47+.7*Math.cos(j),1.04);
         if(j%3===0)item('cristal',0x4cb0ca,x*.93,1.88,z,.36,1.58,.55).rotation.z=k*.43;
       }
       obst(k*6.9,0,1.65,12);
       bloco(madeira,k*2.8,.7,-1.99,2.8,1.4,.56);obst(k*2.8,-1.99,2.8,.56);
       bloco(0x827286,k*2.8,1.43,-1.99,3.02,.14,.74)
     }
     if(variante===1)rota[1][0]=sinal*4.98;
     if(variante===2)rota[0]=[0,.2];
     if(variante===3)rota[2][0]=-sinal*4.9;
     for(const [x,z] of rota){
       poste(carvao,x,.036,z,.94,.12);
       placas.push(item('cristal',0x778392,x,1.04,z,.39,.86,.39,true))
     }
     for(let j=0;j<2;j++){
       const o=bloco(0xff523e,0,.24,j?-2.98:1.7,4.5,.17,.21,true);
       perigos.push(o)
     }
     fechadura=new T.Group();cena.add(fechadura);
     for(let j=-3;j<=3;j++)fechadura.add(bloco(0xac9877,j*.4,1.25,-1.96,.13,2.58,.19));
     meta=bloco(0x926444,0,.55,-4.67,1.72,1.02,1);
     for(const x of [-.56,.56])bloco(ouro,x,.58,-4.67,.12,1.16,1.08);
     bloco(ouro,0,.51,-4.1,.31,.39,.08);obst(0,-4.67,1.75,1);
     ponto(0,-3.87,'Abrir o cofre',()=>selos===3?servico(dest):dizer('Ative os três cristais primeiro.'))
   }else{
     npc=pessoa(indice%4);
     npc.p.set(-.38,0,-4.63);
     obst(-.38,-4.63,.8,.72);
     const madeiraClara=0xc18049;
     // Placas de madeira nos cantos e uma rosa dos ventos costurada no tapete.
     for(const k of [-1,1]){
       bloco(madeira,k*5.54,3.6,-5.42,3.1,.26,.21).rotation.z=k*.72;
       for(let j=0;j<3;j++)bloco(madeiraClara,k*2.02,.035,-1.37+j*3,.29,.02,.29).rotation.y=.785
     }
     for(let i=0;i<8;i++){
       const t=i*Math.PI/4;
       bloco(i%2?0xd99547:0xe6c480,.75*Math.sin(t),.048,1.57+.75*Math.cos(t),.15,.012,i%2?.63:1.22).rotation.y=t
     }
     poste(ouro,0,.054,1.57,.38,.018);poste(tapete,0,.066,1.57,.28,.014);
     for(const y of [2.18,2.42,3.92])bloco(madeira,0,y,-5.39,3.47,.13,.48);
     for(let j=-3;j<4;j++){
       poste(j%2?0x356674:0x943342,j*.41,2.73,-5.35,.13,.47);
       poste(ouro,j*.41,3.04,-5.35,.07,.16)
     }
     if(oficina){
       for(const k of [-1,1]){
         bloco(carvao,k*6.2,1,0,1.9,2,2);
         bloco(0xff7033,k*5.24,1.23,0,.05,.79,1.43,true);
         bloco(carvao,k*6.2,2.95,0,1.17,2.11,1.1);
         const fogo=new T.PointLight(0xff742e,4,5);fogo.position.set(k*5,1.42,0);cena.add(fogo);luzes.push(fogo)
       }
     }
     bloco(tapete,0,.013,1.58,4.72,.04,7.8);
     for(const k of [-1,1]){
       bloco(ouro,k*2.18,.039,1.58,.063,.03,7.65);
       bloco(0x183757,k*3.51,2.9,-5.64,1.77,2.17,.24);
       bloco(0x7ec8e0,k*3.51,2.93,-5.46,1.46,1.87,.07,true);
       bloco(madeira,k*3.51,2.9,-5.37,.08,2.12,.16);
       bloco(madeira,k*3.51,2.9,-5.37,1.72,.08,.16);
       for(let j=0;j<3;j++){
         const z=3.84-j*3.3,x=k*6.28;
         if(oficina&&j===1){obst(x,z,2.1,2.8);continue}
         if((lar||indice===5)&&k<0){
           bloco(madeira,x,.38,z,1.76,.8,2.88);
           bloco(0x94c5b6,x,.82,z,1.66,.22,2.56);bloco(0xffefca,x,.99,z-.94,1.4,.28,.62)
         }else if(taverna||oficina){
           if(taverna&&j===1){
             for(let n=0;n<3;n++){
                bloco(madeira,x,1+n*.75,z,1.54,.1,2.6);
                for(let u=-2;u<=2;u++){
                   poste(u%2?0x427e59:0xa44a26,x-k*.38,1.31+n*.75,z+u*.48,.15,.51);
                   poste(ouro,x-k*.38,1.6+n*.75,z+u*.48,.08,.17)
                }
             }
             obst(x,z,2.1,2.8);continue
           }
           poste(madeira,x,.68,z,1.06,1.33);
           for(const h of [.2,1.14])poste(carvao,x,h,z,1.09,.116);
           for(let l=0;l<3;l++)poste(l?verde():ouro,x+(l-1)*.44,1.5,z,.14,.35)
         }else{
           bloco(madeira,x,1.24,z,1.42,2.53,2.72);
           for(let v=0;v<3;v++)for(let u=-2;u<=2;u++)
             bloco([0xf9c95e,0x913637,0x427082,0xb0cc97][(v+u+indice+4)%4],x-k*.72,.52+.72*v,z+.46*u,.3,.56,.38);
         }
         obst(x,z,2.1,2.8)
       }
     }
     function verde(){return 0x46ad7e}
     for(const k of [-1,1]){
       const x=k*3.89,z=1+(k<0?1:-1)*(indice%2);
       poste(madeira,x,.47,z,.23,.94);poste(0xba8050,x,.96,z,1.08,.13);
       poste(0xffd990,x,1.21,z,.095,.39);item('cristal',0xffcf59,x,1.5,z,.095,.21,.095,true);
       obst(x,z,2,2);
       if(indice===0||indice===1&&k===1){
         const c=pessoa(k<0?4:5);
         c.p.set(x,0,z+1.54);c.o.rotation.y=Math.PI;clientes.push(c);
         obst(x,z+1.54,.61,.53);
         ponto(x,z+1.54,k<0?'Conversar com viajante':'Ouvir mercador',()=>dizer(k<0?
            'O chão avisa onde o golpe vai cair. Saia do círculo antes de ficar vermelho.':
            'Para trocar sua arma, abra o inventário, escolha a peça e use Equipar.',3400),1.74)
       }
     }
     bloco(madeira,0,.61,-3.48,4.73,1.2,1.1);bloco(ouro,0,1.18,-3.48,5,.11,1.24);
     obst(0,-3.48,5,1.26);
     if(oficina){
       bloco(carvao,0,1.44,-3.5,1.73,.52,.82);bloco(0xff7636,0,1.75,-3.52,1.32,.2,.5,true)
     }else{
       for(let j=0;j<6;j++)poste([0x4aa07a,0x78b1e7,0xcc5d57][j%3],-1.86+j*.31,1.54,-3.4,.13,.58);
       bloco(0xffdda3,1.23,1.29,-3.48,1.03,.13,.66)
     }
     for(let i=-2;i<=2;i++){
       bloco(i%2?0x844939:0x975638,i*.91,.6,-2.91,.86,1.03,.065);
       poste(ouro,i*.91,.82,-2.82,.04,.08)
     }
     meta=item('cristal',0xffdf6a,1.35,2.14,-3.26,.23,.46,.23,true);
     ponto(0,-2.42,dest.servico,()=>servico(dest),2.12)
   }
   if(!gruta)window.Mare?.contatos(cena,[-1,1].flatMap(k=>[3.84,.54,-2.76].map(z=>[k*6.22,z,1.75,1.77])).concat([[0,-3.46,3.26,1.32]]));
   window.Mare?.cenario(cena);
   card.querySelector('small').textContent=gruta?'Câmara selada':'Interior';
   card.querySelector('strong').textContent=dest.nome;
   detalhe.textContent=gruta?'Pise no cristal dourado. Pule os feixes.':'Caminhe até o balcão dourado · E para usar';
   document.body.classList.add('dentro');usar.hidden=true;Era.som('passo')
 }
 function quadro(dt,dx,dz,correr){
   tempo+=dt;const p=a.p;
   const livre=(x,z)=>Math.abs(x)<6.86&&Math.abs(z)<5.62&&
     !(local.gruta&&selos<3&&Math.abs(z+1.96)<.45&&Math.abs(x)<1.62)&&
     !paredes.some(b=>Math.abs(x-b.x)<b.w+.32&&Math.abs(z-b.z)<b.d+.32);
   const v=correr?7:4.7;
   const n=Math.ceil(dt/.0167)||1,intervalo=dt/n;
   for(let j=0;j<n;j++){
     Movimento.acelerar(a.vel,dx*v,dz*v,intervalo);
     if(dx||dz)a.o.rotation.y=Movimento.orientar(a.o.rotation.y,Math.atan2(dx,dz),intervalo);
     const x=p.x+a.vel.x*intervalo,z=p.z+a.vel.z*intervalo;
     if(livre(x,p.z))p.x=x;else a.vel.x=0;
     if(livre(p.x,z))p.z=z;else a.vel.z=0;
     const noAr=a.y>0;
     a.vy-=16*intervalo;a.y=Math.max(0,a.y+a.vy*intervalo);
     if(!a.y){a.vy=0;if(noAr)a.pouso=tempo-(n-j-1)*intervalo}
   }
   animar(a,dt,tempo,chao);
   const distancia=o=>Math.hypot(p.x-o.x,p.z-o.z);
   perto=coisas.find(o=>distancia(o)<o.raio);
   usar.hidden=!perto;if(perto)usar.textContent=perto.nome;
   if(local.gruta){
     for(const [i,o] of placas.entries()){
       o.rotation.y=tempo;
       if(i===selos&&distancia(o.position)<1&&!a.y){
         selos++;Era.som('premio');
         detalhe.textContent=selos===3?'Grade aberta · Alcance o cofre ao norte':selos+'/3 · Procure o próximo cristal dourado';
       }
       if(!o.userData.propria){o.material=o.material.clone();o.userData.propria=true}
       o.material.color.set(i<selos?0x49e7c8:i===selos?0xffcf4a:0x69658e)
     }
     const alvo=placas[selos]?.position||meta.position;
     const rumo=Math.round(Math.atan2(alvo.x-p.x,p.z-alvo.z)*4/Math.PI);
     const dica=(selos===3?'Cofre':'Cristal '+(selos+1)+'/3')+' · '+'↑↗→↘↓↙←↖'[(rumo+8)%8]+' '+Math.ceil(distancia(alvo))+' m · Pule os feixes';
     if(detalhe.textContent!==dica)detalhe.textContent=dica;
     fechadura.position.y=selos===3?-3:0;
     perigos.forEach((o,i)=>{
       o.position.x=Math.sin(tempo*(1.32+.08*(local.setor??dominio()%4))+i*3.14)*3.43;
       if(a.y<.38&&Math.abs(o.position.z-p.z)<.36&&Math.abs(o.position.x-p.x)<2.44){
          p.set(0,0,3.7);dizer('Desarme a tempo com um salto. Cristais mantidos.',1600)
       }
     })
   }else{
     if(Era.mov)meta.rotation.y=tempo;
     npc.o.rotation.y=Math.atan2(p.x-npc.p.x,p.z-npc.p.z);
     animar(npc,dt,tempo,0);
     for(const c of clientes){
       const ang=distancia(c.p)<2.6?Math.atan2(p.x-c.p.x,p.z-c.p.z):Math.PI;
       const giro=ang-c.o.rotation.y;
       c.o.rotation.y+=Math.atan2(Math.sin(giro),Math.cos(giro))*(1-Math.exp(-dt*6));
       animar(c,dt,tempo,0)
     }
   }
   if(Era.mov)luzes.forEach(l=>l.intensity=7.3+.66*Math.sin(tempo*6));
   cam.aspect=innerWidth/innerHeight;
   const h=cam.aspect<.85?9.3:8.6;
   const lado=p.x*(cam.aspect>1.1?.64:.91);
   cam.position.set(lado,h,p.z+7.2);cam.lookAt(lado,.85,p.z-1);cam.updateProjectionMatrix();
   render.render(cena,cam)
 }
 return {entrar,sair,quadro,get ativo(){return !!local},interagir:()=>perto?.fn(),pular:()=>{if(a&&!a.y)a.vy=6.44}}
};
