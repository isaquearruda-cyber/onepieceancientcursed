// O instante de contato alimenta a animação e o teste de acerto no mundo.
window.Movimento=(()=>{
 const {sin,cos,abs,max,min,PI}=Math;
 const lim=v=>max(0,min(v,1));
 function curva(a,b,t){const f=lim((t-a)/(b-a));return f*f*(3-2*f)}
 function iniciar(b,t,tipo='leve'){
   if(!b.kit)return null;
   if(tipo==='forte')tipo='pesado';
   if(tipo==='golpe')tipo='leve';
   const p=b.kit.perfil,anterior=b.acao;
   const seq=anterior&&t>=anterior.inicio&&t-anterior.inicio<1.18?(anterior.seq+1)%4:0;
   const dupla=p.par||p.classe==='punho';
   const pesada=tipo==='pesado'||tipo==='poder',duracao=pesada?.65:p.pesado?.47:p.longo?.392:[.366,.388,.428,.467][seq];
   const golpe={inicio:t,tipo,seq,lado:dupla?seq%2:0,duracao,contato:t+duracao*(pesada?.48:p.longo?.39:.37)};
   // Transição curta a partir da pose já exibida, mesmo se o comando chegar
   // no meio da recuperação de outro golpe.
   if(b.juntas){
     golpe.origem=[...b.bracos,...b.cotovelos,b.tronco,b.cabeca,...b.pernas,...b.joelhos,...b.kit.maos,
        b.juntas.Pelvis,b.juntas.Chest,b.juntas.Neck,b.juntas.FootL,b.juntas.FootR,
        b.juntas.ClavicleL,b.juntas.ClavicleR]
       .map(o=>[o,o.quaternion.clone()]);
     golpe.quadril=b.juntas.Pelvis.position.clone();
   }
   b.acao=golpe;return golpe
 }
 // A passada é medida no piso. Na fase de apoio o pé recua em relação ao
 // quadril na velocidade do personagem. Na recuperação descreve um arco.
 function cadencia(b,vel){
   return (10.8+4.96*curva(3.7,8.7,vel))/Math.pow(max(.46,b.altura),.45)
 }
 // Integra a velocidade de forma exponencial, também a 30 ou 120 Hz.
 function acelerar(vel,x,z,dt,esquiva=false){
   const taxa=esquiva?48:x||z?(vel.x*x+vel.z*z<0?24:16):23;
   const k=-Math.expm1(-dt*taxa);
   vel.x+=(x-vel.x)*k;vel.z+=(z-vel.z)*k;
   if(vel.x*vel.x+vel.z*vel.z<.0004)vel.x=vel.z=0
 }
 function orientar(atual,alvo,dt){
   const erro=Math.atan2(sin(alvo-atual),cos(alvo-atual));
   // Limita o primeiro quadro da meia-volta, sem enrolar no corte de ±π.
   return atual+Math.sign(erro)*min(dt*15,abs(erro)*-Math.expm1(-dt*20))
 }
 function aterrissar(t){
   return curva(0,.066,t)*(1-curva(.066,.278,t))
 }
 function ritmo(b,vel){
   return cadencia(b,vel)*min(1,Math.sqrt(vel/3.6))
 }
 // O pé continua recuando ao sair do chão e já recua ao tocar o chão.
 // O trecho no ar preserva a tangente nas duas extremidades.
 function trilho(u,apoio){
   if(u<apoio)return 1-2*u/apoio;
   const f=(u-apoio)/(1-apoio),borda=f*(1-f);
   return -cos(PI*f)-2*(1-apoio)/apoio*borda*(1-2*f)*Math.exp(-11*borda)
 }
 function passos(b,fase,v,vel,dx,dz,giro,estado={}){
   if(!b.juntas)return;
   const {salto=0,pouso=0,esquiva=0,tempo=0,pronto=0,curvaGiro=0}=estado;
   const frente=vel>.01?(dx*sin(giro)+dz*cos(giro))/vel:1;
   const lado=vel>.01?(dx*cos(giro)-dz*sin(giro))/vel:0;
   const inverte=vel<4.5&&b.frente*frente+b.lado*lado<.35;
   const k=estado.dt==null?1:-Math.expm1(-estado.dt*(inverte?4:24));
   b.frente=(b.frente??frente)*(1-k)+frente*k;
   b.lado=(b.lado??lado)*(1-k)+lado*k;
   const avanco=b.frente,lateral=b.lado;
   // A direção responde imediatamente ao controle. O tamanho da passada
   // acompanha a troca de velocidade ao longo de alguns quadros.
   const transicao=estado.dt==null?1:-Math.expm1(-estado.dt*22);
   const pique=curva(3.7,8.7,vel);
   b.pique=(b.pique??pique)*(1-transicao)+pique*transicao;
   const correr=b.pique,apoio=.407-.123*correr;
   const mov=v*(1-salto)*(1-esquiva);
   const {Pelvis,Chest}=b.juntas;
   // Transferir o peso para a frente na arrancada e para trás na parada.
   const dt=estado.dt??0;
   const impulso=dt>0?max(-1,min(1,(vel-(b.velAnterior??vel))/(dt*31))):0;
   b.velAnterior=vel;
   b.balanco=(b.balanco||0)+(impulso-(b.balanco||0))*(-Math.expm1(-dt*10));
   const peso=b.balanco*(1-salto)*(1-esquiva)*(1-pronto);
   const solo=estado.terreno;
   const kSolo=dt>0?-Math.expm1(-dt*23):1;
   b.repouso??=Pelvis.position.clone();
   const corpo=b.medidas.base,escala=corpo/1.94;
   const alvo=min(.725,vel*PI*apoio/(max(.001,ritmo(b,vel))*corpo*(estado.escala??b.raiz.scale.x)));
   const alcance=b.amplitude=(b.amplitude??alvo)*(1-transicao)+alvo*transicao;
   const balanco=cos(fase*2-2*PI*apoio);
   const abaixar=.052*pronto+.137*pouso+.155*esquiva;
   const queda=abaixar+mov*(.081+.016*correr-(.044+.047*correr)*balanco);
   Pelvis.position.copy(b.repouso);
   Pelvis.position.y-=corpo*queda;
   Pelvis.position.x+=escala*(mov*.046*sin(fase+.4)-.061*curvaGiro);
   Pelvis.rotation.set(.048*correr*mov,-.097*mov*sin(fase+.20)*avanco+.145*pronto,.042*mov*sin(fase-.18));
   b.tronco.rotation.x=.055*v+correr*.17*v+.21*esquiva+.115*pouso+.08*pronto+.104*peso;
   b.tronco.rotation.y=.159*mov*sin(fase-.16)*avanco+.17*pronto;
   b.tronco.rotation.z=(estado.inclinacao||0)+.138*curvaGiro-.081*mov*lateral;
   Chest.rotation.set(.06*salto,.069*mov*sin(fase-.47),-.028*mov*sin(fase-.31));
   b.cabeca.rotation.y=-.79*(b.tronco.rotation.y+Pelvis.rotation.y+Chest.rotation.y)+.104*curvaGiro;
   b.cabeca.rotation.x=-.7*b.tronco.rotation.x+.022*sin(tempo*1.85);
   b.cabeca.rotation.z=-.57*curvaGiro*.138;
   b.pronto=pronto;b.correndo=mov*correr;
   for(let j=0;j<2;j++){
     const s=j?1:-1,u=(fase/(2*PI)+j*.5)%1;
     const f=lim((u-apoio)/(1-apoio)),subida=sin(PI*f);
     const curso=trilho(u,apoio);
     const perna=b.pernas[j],joelho=b.joelhos[j],pe=b.juntas[j?'FootL':'FootR'];
     const altura=mov*subida*subida*(.124+correr*.188);
     const z=alcance*mov*curso*avanco+s*pronto*.135*(1-mov)+s*.205*esquiva;
     const x=alcance*mov*curso*lateral*.7+s*(.013+pronto*.054);
     // Resolver o triângulo da perna de cada linhagem com as medidas reais do rig.
     const l1=-joelho.position.y/corpo,l2=-pe.position.y/corpo;
     // Projetar cada tornozelo no declive local. A normal longitudinal
     // também inclina a sola, sem alterar o comprimento dos ossos.
     let desnivel=0,angulo=0;
     if(solo){
       const base=b.raiz.position,escala=b.raiz.scale.x;
       const lateral=(x*corpo+perna.position.x)*escala;
       const frente=z*corpo*escala,c=cos(giro),d=sin(giro);
       const px=base.x+c*lateral+d*frente,pz=base.z-d*lateral+c*frente;
       const apoio=solo(px,pz),dedos=solo(px+.154*d,pz+.154*c);
       const ativo=(1-salto)*(1-esquiva)*(1-v*subida*subida);
       desnivel=ativo*max(-.122,min(.18,(apoio-estado.chao)/(corpo*escala)));
       angulo=ativo*max(-.38,min(.38,Math.atan2(apoio-dedos,.154)))
     }
     pe.userData.piso=(pe.userData.piso||0)*(1-kSolo)+desnivel*kSolo;
     pe.userData.rampa=(pe.userData.rampa||0)*(1-kSolo)+angulo*kSolo;
     const y=max(.24,l1+l2-queda-altura-pe.userData.piso);
     // Prolongar suavemente a extensão evita a derivada infinita de
     // acos(1). Uma pequena flexão continua absorvendo o impacto do passo.
     const c=(x*x+y*y+z*z-l1*l1-l2*l2)/(2*l1*l2);
     const dobra=Math.acos(max(-1,c<.84?c:.986-.146*Math.exp((.84-c)/.146)));
     const flexao=dobra+salto*.86;
     perna.rotation.order='ZXY';
     perna.rotation.set(-Math.atan2(z,Math.hypot(y,x))-Math.atan2(l2*sin(dobra),l1+l2*cos(dobra))
       +salto*(j?-.98:.06)-.05*correr*mov,.075*lateral*mov,Math.atan2(x,y));
     joelho.rotation.x=flexao;
     pe.rotation.set(-perna.rotation.x-flexao+.68*mov*subida*subida*(1-f)+.22*salto+pe.userData.rampa,0,-perna.rotation.z);
     const br=b.bracos[j].rotation,cot=b.cotovelos[j].rotation;
     const livre=b.kit?.maos[j]&&b.kit.perfil.classe!=='punho'?.42:1;
     const arco=cos(2*PI*u-.81)*mov*livre*(.56+.36*correr);
     br.set(-.039+arco+.341*mov+.04*sin(tempo*2.4+j)-.41*esquiva,
          s*(-.086*mov+.13*esquiva),s*(b.medidas.abertura*.82+salto*.52+.115*mov+.22*esquiva));
     cot.set(-.105-mov*(.48+.45*correr)-.19*max(0,-arco)+.105*mov*sin(2*PI*u-.78)-salto*.42-.39*esquiva,0,0);
     // Guarda assimétrica entre golpes. Mantém a mão livre próxima ao queixo.
     const guarda=pronto*(1-.68*mov);
     const empunha=b.kit?.maos[j]&&b.kit.perfil.classe!=='punho';
     br.x+=guarda*(empunha?.19:(j?-.33:-.075));
     br.z-=s*guarda*(empunha?.08:.265);
     cot.x-=guarda*(empunha?.45:1.64);
     cot.z-=s*.25*guarda;
     b.juntas[j?'HandL':'HandR'].rotation.set(0,0,0);
     b.juntas[j?'ClavicleL':'ClavicleR'].rotation.set(.059*arco,-s*.083*arco,s*(.035*salto+.036*guarda+.009*sin(tempo*2.5)+.023*mov*sin(fase*2-.58)))
   }
 }
 // O gesto move a mão. No instante do contato a ponta deve cruzar a linha
 // de mira, independentemente da altura, dos ombros e do giro do tronco.
 function alinhar(b,o,perfil,peso,arco,alto){
   if(!o||peso<=0)return;
   const D=window.THREE;
   const pos=o.position.clone(),base=new D.Quaternion();
   for(let pai=o.parent;pai&&pai!==b.raiz;pai=pai.parent){
      pos.applyQuaternion(pai.quaternion).add(pai.position);
      base.premultiply(pai.quaternion)
   }
   const tiro=perfil.longo,distancia=tiro?10:perfil.haste?2.81:2.28;
   const alvo=new D.Vector3(arco,b.medidas.base+b.medidas.ombroY-.19+alto,distancia);
   const frente=alvo.sub(pos).normalize(),eixo=tiro?new D.Vector3(0,0,1):new D.Vector3(0,1,0);
   const direcao=new D.Quaternion().setFromUnitVectors(eixo,frente);
   o.quaternion.slerp(base.invert().multiply(direcao),lim(peso))
 }
 // Gira a cadeia do ombro ao punho em torno do ombro, preservando a
 // flexão do cotovelo. A mira é definida no referencial do personagem.
 function apontar(b,j,peso,x,y,z){
   if(peso<=0)return;
   const T=window.THREE,braco=b.bracos[j],mao=b.juntas[j?'HandL':'HandR'];
   const fim=mao.localToWorld(new T.Vector3(j?.02:-.02,-.16,.068));
   const alvo=b.raiz.localToWorld(new T.Vector3(x,y,z));
   const atual=braco.parent.worldToLocal(fim).sub(braco.position).normalize();
   const frente=braco.parent.worldToLocal(alvo).sub(braco.position).normalize();
   const final=new T.Quaternion().setFromUnitVectors(atual,frente).multiply(braco.quaternion);
   braco.quaternion.slerp(final,lim(peso))
 }
 // A mão de apoio busca o cabo ou o fuste no espaço da clavícula.
 // A lei dos cossenos limita o alcance sem esticar a malha dos braços.
 function apoiar(b,arma,perfil,peso){
   if(!arma||peso<.001||perfil.par||b.juntas.ForearmL!==b.juntas.HandL.parent)return;
   const {Vector3,Quaternion}=window.THREE;
   const superior=b.bracos[1],inferior=b.cotovelos[1],mao=b.juntas.HandL;
   const alvo=new Vector3(0,perfil.haste?.245:-.142,0);
   if(perfil.longo)alvo.set(0,.018,perfil.tipo==='arco'?-.29:.21);
   arma.localToWorld(alvo);
   superior.parent.worldToLocal(alvo);
   alvo.sub(superior.position);
   const base=inferior.position;
   const palma=mao.position.clone().add(new Vector3(.021,-.139,.082));
   const a=base.length(),c=palma.length(),d=min(a+c-.005,max(abs(a-c)+.005,alvo.length()));
   const direcao=alvo.normalize(),aoLongo=(a*a+d*d-c*c)/(2*d);
   const normal=new Vector3(.58,-1,-.4);
   normal.addScaledVector(direcao,-normal.dot(direcao)).normalize();
   const cotovelo=normal.multiplyScalar(Math.sqrt(max(0,a*a-aoLongo*aoLongo))).addScaledVector(direcao,aoLongo);
   const ateAlvo=direcao.multiplyScalar(d).sub(cotovelo);
   function orientar(osso,inicio,fim){
     const atual=inicio.clone().normalize().applyQuaternion(osso.quaternion);
     const final=new Quaternion().setFromUnitVectors(atual,fim.normalize()).multiply(osso.quaternion);
     osso.quaternion.slerp(final,peso)
   }
   orientar(superior,base,cotovelo);
   orientar(inferior,palma,ateAlvo.applyQuaternion(superior.quaternion.clone().invert()))
 }
 function pose(b,t,guarda=0,carga=0){
   if(!b.kit)return;
   const a=b.acao,perfil=b.kit.perfil,classe=perfil.classe;
   const q=a?(t-a.inicio)/a.duracao:2,emCurso=q>=0&&q<1;
   const alvo=emCurso?a.lado:0,seq=a?.seq||0;
   const pico=a?(a.contato-a.inicio)/a.duracao:.37;
   const prep=emCurso?curva(0,pico*.54,q)*(1-curva(pico*.54,pico,q)):0;
   const golpe=emCurso?curva(pico*.37,pico,q)*(1-curva(pico+.048,.99,q)):0;
   const sair=emCurso?curva(pico+.008,pico+.23,q)*(1-curva(pico+.23,1,q)):0;
   const passo=emCurso?sin(q*PI):0;
   const lado=alvo===0?-1:1,sentido=seq%2===0?1:-1;
   const pesado=a?.tipo==='pesado',poder=a?.tipo==='poder',forca=pesado?1.14:1;
   b.tronco.rotation.x+=.09*guarda+.18*carga-prep*.11+golpe*(pesado?.226:.091);
   const chute=classe==='punho'&&(seq===3||a?.tipo==='salto');
   const corte=classe==='lamina'&&seq!==2&&!pesado;
   const giro=(corte?sentido:-lado)*(chute?.25:.68);
   b.tronco.rotation.y+=giro*(golpe*.43-prep*.49+sair*.31)*forca;
   b.tronco.rotation.z+=lado*(prep*.117-golpe*.104+sair*.057);
   const pelvis=b.juntas.Pelvis;
   pelvis.rotation.y+=giro*(.177*golpe+.089*sair-.165*prep);
   pelvis.position.z+=b.medidas.base*(.116*golpe+.046*sair-.043*prep);
   pelvis.position.y-=b.medidas.base*(.037*prep+.028*golpe+.027*carga);
   b.juntas.Chest.rotation.y+=giro*(.138*golpe-.125*prep);
   b.cabeca.rotation.y-=giro*(.10*golpe+.25*sair-.26*prep);
   b.cabeca.rotation.x+=.083*prep-.075*golpe;
   b.cabeca.rotation.y+=lado*golpe*.246;
   const arma=b.kit.maos;
   for(let j=0;j<2;j++){
     const ativo=j===alvo,s=j===0?-1:1,br=b.bracos[j].rotation,cot=b.cotovelos[j].rotation;
     const pulso=b.juntas[j?'HandL':'HandR'].rotation;
     const o=arma[j];
     if(o){
       o.rotation.set(perfil.tipo==='punho'?0:perfil.longo?.24:.78,0,perfil.longo||perfil.tipo==='punho'?0:-s*.49);
       if(perfil.classe==='arco')o.rotation.x=.15;
     }
     if(emCurso){
       const clav=b.juntas[j?'ClavicleL':'ClavicleR'].rotation;
       clav.y-=s*(ativo?.33:-.065)*(golpe-.4*prep);
       if(!chute){
         const frente=j===(sentido===1?1:0);
         b.pernas[j].rotation.x+=(frente?-.33:.12)*golpe-.16*prep;
         b.joelhos[j].rotation.x+=(frente?.36:.066)*golpe+.31*prep;
         b.juntas[j?'FootL':'FootR'].rotation.x-=(frente?.05:.13)*golpe+.11*prep
       }
     }
     if(guarda){
       br.x+=(-.68-br.x)*guarda;br.z+=(-s*.16-br.z)*guarda;
       cot.x+=(-1.38-cot.x)*guarda
     }
     if(carga){
       br.x+=(ativo?.31:-.37)*carga;br.z+=s*(ativo?.32:-.22)*carga;cot.x-=(ativo?.64:.3)*carga;
       if(ativo)b.tronco.rotation.y-=.46*carga
     }
     if(!emCurso)continue;
     const misturar=(valor,destino,peso)=>valor+(destino-valor)*lim(peso);
     const extensao=lim(golpe+.34*prep);
     if(poder){
       br.x=misturar(br.x,-1.57,extensao);br.z+=s*(.72*prep-.2*golpe);
       cot.x=misturar(cot.x,-.14,extensao)-.72*prep
     }else if(classe==='tiro'||classe==='arco'){
       const tiro=classe==='tiro',mira=curva(0,pico-.045,q)*(1-curva(.61,1,q));
       const recuo=curva(pico,pico+.097,q)*(1-curva(pico+.097,.81,q));
       br.x=misturar(br.x,ativo?(perfil.par||perfil.classe==='arco'?-1.22:-.75):tiro?-.96:-.298,mira)-recuo*.219;
       br.z=misturar(br.z,ativo?-s*.33:-s*.715,mira);
       cot.x=misturar(cot.x,ativo?(perfil.par||perfil.classe==='arco'?-.16:-.85):tiro?-.54:-1.67,mira);
       if(!ativo&&!tiro)cot.z-=.457*passo;
       if(o){
         apontar(b,j,mira,perfil.par?s*.37:-.21,b.medidas.base+b.medidas.ombroY-.095,1.61);
         o.rotation.x=misturar(o.rotation.x,1.315,mira);o.rotation.y=lado*.19*golpe;
         o.rotation.z=s*.08*recuo;
         alinhar(b,o,perfil,mira,0,.17+recuo*1.1)
       }
     }else if(classe==='punho'){
       if(ativo&&!chute){
         const gancho=seq===2;
         br.x=misturar(br.x,-1.423-(pesado?.198:0),golpe)+.24*prep;
         br.z=misturar(br.z,-s*.16,golpe)+s*(gancho?.73:.19)*prep;
         cot.x=misturar(cot.x,gancho?-.674:-.038,golpe)-prep*.38;
         br.y-=s*(gancho?.84:.33)*sair;
         cot.z-=s*(gancho?.57:.14)*golpe;pulso.x=.21*golpe;
         apontar(b,j,golpe,s*(gancho?.022:.103),b.medidas.base+b.medidas.ombroY+(gancho?.17:-.065),1.78)
       }else{
         br.x=misturar(br.x,-.32,passo);cot.x=misturar(cot.x,-1.56,passo);br.z-=s*.12*passo;
         if(chute&&ativo){
           b.pernas[j].rotation.x-=1.631*golpe+.91*prep;
           b.joelhos[j].rotation.x=misturar(b.joelhos[j].rotation.x,.069,golpe)+1.018*prep;
           b.tronco.rotation.x-=.32*golpe;
           b.juntas[j?'FootL':'FootR'].rotation.x+=.42*golpe
         }
       }
     }else if(ativo){
       const perfura=classe==='haste'||perfil.tipo==='rapieira'||classe==='lamina'&&seq===2;
       const alto=classe==='pesada'||pesado;
       br.x=misturar(br.x,perfura?-1.29:-1.47,golpe)-(alto?1.965:.327)*prep;
       br.z+=s*(perfura?.16:alto?.47:.82)*prep-s*(.39+(perfura?0:.18*sentido))*golpe;
       br.y=sentido*(prep*.58-.32*golpe-.83*sair);
       if(!perfura){br.z-=s*sentido*.45*sair;br.x+=.54*sair}
       cot.x=misturar(cot.x,-.209,golpe)-.731*prep;
       pulso.y=sentido*(.739*golpe-.428*prep);
       if(o){
         o.rotation.x=misturar(o.rotation.x,perfura?2.88:alto?2.04:2.27,golpe);
         o.rotation.z=sentido*(.899*prep-.428*golpe)
       }
       b.tronco.rotation.y+=sentido*(.086*golpe-.22*prep);
       const curso=curva(pico-.16,pico+.16,q)*2-1;
       apontar(b,j,golpe,perfura||alto?-.095:.46*sentido*curso,b.medidas.base+b.medidas.ombroY-.13,1.66);
       alinhar(b,o,perfil,lim(golpe*1.14),alto||perfura?0:1.37*sentido*curso,alto?-curso*1.53:perfura?0:.13-curso*.46)
     }else{
       const apoio=classe==='pesada'||classe==='haste'||pesado;
       br.x=misturar(br.x,apoio?-.92:.289,passo);
       cot.x=misturar(cot.x,apoio?-.42:-.98,passo);
       br.z=misturar(br.z,s*(apoio?-.36:.25),passo)
     }
   }
   const foco=emCurso?lim(golpe+prep+sair):0;
   const pescoco=b.juntas.Neck;
   const olhar=b.tronco.rotation.y+pelvis.rotation.y+b.juntas.Chest.rotation.y;
   pescoco.rotation.y=-.26*olhar*foco;
   b.cabeca.rotation.y+=(-.64*olhar-b.cabeca.rotation.y)*foco;
   b.fecharMaos?.(max(b.pronto||0,guarda,carga,foco,b.correndo*.72));
   const duas=perfil.pesado||perfil.haste||['rifle','besta','arco','canhao'].includes(perfil.tipo);
   if(duas&&emCurso&&!poder)apoiar(b,arma[0],perfil,curva(0,pico*.85,q)*(1-curva(pico+.1,.985,q)));
   if(emCurso&&a.origem){
     const peso=1-curva(0,.071,t-a.inicio);
     if(peso>0){
       for(const [o,inicio] of a.origem)o.quaternion.slerp(inicio,peso);
       pelvis.position.lerp(a.quadril,peso)
     }
   }
 }
 // A faixa se desenha da empunhadura à ponta durante o corte. Um único
 // conjunto de buffers atende todos os ataques do jogador nesta cena.
 function efeitos(cena){
   const T=window.THREE;
   const frente=new T.Vector3(),origem=new T.Vector3(),destino=new T.Vector3();
   const uniforme={cor:{value:new T.Color()},fase:{value:0},forca:{value:1}};
   function material(codigo){
     return new T.ShaderMaterial({uniforms:uniforme,transparent:true,depthWrite:false,
       side:T.DoubleSide,blending:T.AdditiveBlending,
       vertexShader:'varying vec2 xy;void main(){xy=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
       fragmentShader:'varying vec2 xy; uniform vec3 cor; uniform float fase,forca; void main(){'+codigo+'}'})
   }
   const fita=new T.Mesh(new T.PlaneGeometry(1,1,34,3),material(`
      float p=xy.x;
      float r=xy.y;
      float cauda=smoothstep(.0,.91,p)*fase*(1.-smoothstep(.96,1.,p));
      float linha=smoothstep(.52,.91,r)*(1.-smoothstep(.91,1.,r));
      float fio=(1.-smoothstep(.0,.044,abs(r-.36)))*.42;
      vec3 luz=mix(cor,vec3(1.,.97,.79),linha);
      gl_FragColor=vec4(luz,forca*cauda*(linha+fio+.31*r));
   `));
   fita.visible=false;fita.frustumCulled=false;fita.renderOrder=4;cena.add(fita);
   const raio=new T.Mesh(new T.PlaneGeometry(1,1),material(`
     vec2 d=xy*2.-1.;
     float r=length(d);
     float ang=atan(d.y,d.x);
     float cruz=pow(abs(cos(2.*ang)),17.)+.36*pow(abs(sin(3.*ang+.6)),42.);
     float brilho=1.-smoothstep(.02,.13+.68*cruz,r);
     float aro=1.-smoothstep(.0,.023,abs(r-.42));
     gl_FragColor=vec4(mix(cor,vec3(1.),brilho),forca*(brilho+.41*aro+.28*(1.-smoothstep(.03,.71,r))));
   `));
   raio.visible=false;raio.renderOrder=5;cena.add(raio);
   const trilha=[];
   let ultimo,atingiu=-2,tamanho=0;
   function acertar(t,p,q,r,forte){
     atingiu=t;tamanho=forte?1.86:1.16;
     frente.subVectors(p,q).setY(0);
     const d=min(frente.length()*.65,r*.67);
     raio.position.copy(q).addScaledVector(frente.normalize(),d);
     raio.position.y=max(q.y+.45,p.y+1.05)
   }
   function atualizar(b,t,camera,mov){
     const a=b.acao,perfil=b.kit?.perfil;
     const dt=t-atingiu,ativa=dt>=0&&dt<.187;
     raio.visible=mov&&ativa;
     fita.visible=false;
     if(!mov||!a){raio.visible=false;return}
     const pesado=['pesado','poder'].includes(a.tipo);
     const fase=(t-a.contato)/(pesado?.286:.209)+.52;
     uniforme.cor.value.setHex(a.tipo==='poder'?0x50c8ff:pesado?0xff7524:0xffbe49);
     uniforme.forca.value=ativa?1-dt/.187:1;
     if(ativa){
       raio.quaternion.copy(camera.quaternion);raio.rotateZ(dt*3.3+.28);
       raio.scale.setScalar(tamanho*(.46+Math.sqrt(dt/.187)))
     }
     if(fase<-.08||fase>=1.67||perfil.longo)return;
     if(ultimo!==a){ultimo=a;trilha.length=0}
     const punho=perfil.classe==='punho',haste=perfil.haste||perfil.tipo==='rapieira';
     const arma=b.kit.maos[a.lado];
     const chute=punho&&(a.seq===3||a.tipo==='salto');
     const ancora=chute?b.juntas[a.lado?'FootL':'FootR']:arma||b.juntas[a.lado?'HandL':'HandR'];
     const unidade=b.raiz.getWorldScale(frente).y;
     // Amostrar os pontos reais depois da pose, inclusive quando o jogador
     // muda de direção, de altura ou de arma entre dois golpes.
     if(arma&&!punho){
       if(!arma.geometry.boundingBox)arma.geometry.computeBoundingBox();
       const ponta=arma.geometry.boundingBox.max.y;
       arma.localToWorld(origem.set(0,ponta*.48,0));
       arma.localToWorld(destino.set(0,ponta,0));
     }else{
       ancora.localToWorld(destino.set(0,chute?-.08:-.174,chute?.26:.048));
     }
     if(punho||haste){
       origem.copy(destino);origem.y-=unidade*.126;destino.y+=unidade*.126
     }
     const tempoRastro=pesado?.128:.086;
     while(trilha.length&&t-trilha[0].t>tempoRastro)trilha.shift();
     if(fase<1.07)trilha.push({a:origem.clone(),b:destino.clone(),t});
     if(trilha.length<2)return;
     const inicio=trilha[0].t,fim=trilha[trilha.length-1].t;
     fita.visible=true;uniforme.fase.value=1-(t-fim)/tempoRastro;
     const pos=fita.geometry.attributes.position,uv=fita.geometry.attributes.uv;
     for(let i=0;i<pos.count;i++){
       const instante=inicio+(fim-inicio)*uv.getX(i);
       let j=1;
       while(j<trilha.length-1&&instante>trilha[j].t)j++;
       const p=trilha[j-1],q=trilha[j],antes=trilha[max(0,j-2)],depois=trilha[min(j+1,trilha.length-1)];
       const u=lim((instante-p.t)/max(.0001,q.t-p.t));
       const u2=u*u,u3=u2*u;
       const a0=-.5*u3+u2-.5*u,a1=1+1.5*u3-2.5*u2,a2=-1.5*u3+2*u2+.5*u,a3=.5*(u3-u2);
       origem.copy(antes.a).multiplyScalar(a0).addScaledVector(p.a,a1).addScaledVector(q.a,a2).addScaledVector(depois.a,a3);
       destino.copy(antes.b).multiplyScalar(a0).addScaledVector(p.b,a1).addScaledVector(q.b,a2).addScaledVector(depois.b,a3);
       frente.lerpVectors(origem,destino,uv.getY(i));
       pos.setXYZ(i,frente.x,frente.y,frente.z)
     }
     pos.needsUpdate=true
   }
   function liberar(){for(const m of [fita,raio]){m.removeFromParent();m.geometry.dispose();m.material.dispose()}}
   return {atualizar,acertar,liberar}
 }
 return {iniciar,passos,pose,cadencia,ritmo,acelerar,orientar,aterrissar,efeitos}
})();
