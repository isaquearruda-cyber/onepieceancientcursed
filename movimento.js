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
   const seq=anterior&&t-anterior.inicio<1.18?(anterior.seq+1)%4:0;
   const dupla=p.par||p.classe==='punho';
   const pesada=tipo==='pesado'||tipo==='poder',duracao=pesada?.62:p.pesado?.455:.379;
   const golpe={inicio:t,tipo,seq,lado:dupla?seq%2:0,duracao,contato:t+duracao*(pesada?.48:p.longo?.39:.37)};
   b.acao=golpe;return golpe
 }
 function passos(b,fase,v,vel,dx,dz,giro){
   if(!b.juntas)return;
   const avanco=vel>.01?(dx*sin(giro)+dz*cos(giro))/vel:1;
   const lateral=vel>.01?(dx*cos(giro)-dz*sin(giro))/vel:0;
   b.juntas.Pelvis.rotation.y=.093*v*sin(fase);
   b.juntas.Pelvis.rotation.z=.036*v*cos(fase);
   b.tronco.rotation.x=v*.063;
   for(let j=0;j<2;j++){
     const s=j?1:-1,passo=sin(fase)*s*v;
     const perna=b.pernas[j],pe=b.juntas[j?'FootL':'FootR'];
     perna.rotation.y=.142*lateral*v;
     perna.rotation.z=s*.035+passo*lateral*.421;
     perna.rotation.x+=passo*(1-avanco)*-.63;
     pe.rotation.x=-.64*perna.rotation.x-.65*b.joelhos[j].rotation.x+.103*v*cos(fase)*s;
     b.bracos[j].rotation.y=0;
     b.cotovelos[j].rotation.z=0;
     b.cotovelos[j].rotation.y=0;
     b.juntas[j?'HandL':'HandR'].rotation.set(0,0,0)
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
 function pose(b,t,guarda=0,carga=0){
   if(!b.kit)return;
   const a=b.acao,perfil=b.kit.perfil,classe=perfil.classe;
   const q=a?(t-a.inicio)/a.duracao:2,emCurso=q>=0&&q<1;
   const alvo=emCurso?a.lado:0,seq=a?.seq||0;
   const pico=a?(a.contato-a.inicio)/a.duracao:.37;
   const prep=emCurso?curva(0,pico*.54,q)*(1-curva(pico*.54,pico,q)):0;
   const golpe=emCurso?curva(pico*.34,pico,q)*(1-curva(pico+.055,1,q)):0;
   const passo=emCurso?sin(q*PI):0;
   const lado=alvo===0?-1:1,sentido=seq%2===0?1:-1;
   const pesado=a?.tipo==='pesado',poder=a?.tipo==='poder',forca=pesado?1.14:1;
   b.tronco.rotation.x+=.09*guarda+.18*carga-prep*.11+golpe*(pesado?.226:.091);
   b.tronco.rotation.y+=(-lado)*(golpe*.426-prep*.23)*forca;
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
     if(guarda){
       br.x-=.68*guarda;br.z-=s*.286*guarda;cot.x-=1.27*guarda
     }
     if(carga){br.x+=.31*carga;br.z+=s*.25*carga;cot.x-=.81*carga}
     if(!emCurso)continue;
     const misturar=(valor,destino,peso)=>valor+(destino-valor)*lim(peso);
     const extensao=lim(golpe+.34*prep);
     if(poder){
       br.x=misturar(br.x,-1.57,extensao);br.z+=s*(.72*prep-.2*golpe);
       cot.x=misturar(cot.x,-.14,extensao)-.72*prep
     }else if(classe==='tiro'||classe==='arco'){
       const tiro=classe==='tiro',mira=curva(0,pico-.045,q)*(1-curva(.61,1,q));
       const recuo=curva(pico,pico+.097,q)*(1-curva(pico+.097,.81,q));
       br.x=misturar(br.x,ativo?-1.22:tiro?-.96:-.298,mira)-recuo*.219;
       br.z=misturar(br.z,ativo?-s*.33:-s*.715,mira);
       cot.x=misturar(cot.x,ativo?-.16:tiro?-.54:-1.67,mira);
       if(!ativo&&!tiro)cot.z-=.457*passo;
       if(o){
         o.rotation.x=misturar(o.rotation.x,1.315,mira);o.rotation.y=lado*.19*golpe;
         o.rotation.z=s*.08*recuo;
         alinhar(b,o,perfil,mira,0,.17+recuo*1.1)
       }
     }else if(classe==='punho'){
       const chute=seq===3||a.tipo==='salto';
       if(ativo&&!chute){
         const gancho=seq===2;
         br.x=misturar(br.x,-1.423-(pesado?.198:0),golpe)+.24*prep;
         br.z=misturar(br.z,-s*.34,golpe)+s*(gancho?.73:.19)*prep;
         cot.x=misturar(cot.x,gancho?-.674:-.124,golpe)-prep*1.07;
         cot.z-=s*(gancho?.57:.14)*golpe;pulso.x=.21*golpe
       }else{
         br.x-=.423*passo;cot.x-=1.095*passo;br.z-=s*.19*passo;
         if(chute&&ativo){
           b.pernas[j].rotation.x-=1.631*golpe+.91*prep;
           b.joelhos[j].rotation.x=misturar(b.joelhos[j].rotation.x,.069,golpe)+1.018*prep;
           b.tronco.rotation.x-=.32*golpe
         }
       }
     }else if(ativo){
       const perfura=classe==='haste'||perfil.tipo==='rapieira'||classe==='lamina'&&seq===2;
       const alto=classe==='pesada'||pesado;
       br.x=misturar(br.x,perfura?-1.29:-1.47,golpe)-(alto?1.965:.327)*prep;
       br.z+=s*(perfura?.16:alto?.47:.82)*prep-s*(.39+(perfura?0:.18*sentido))*golpe;
       br.y=sentido*(prep*.44-.48*golpe);
       cot.x=misturar(cot.x,-.209,golpe)-.731*prep;
       pulso.y=sentido*(.739*golpe-.428*prep);
       if(o){
         o.rotation.x=misturar(o.rotation.x,perfura?2.88:alto?2.04:2.27,golpe);
         o.rotation.z=sentido*(.899*prep-.428*golpe)
       }
       b.tronco.rotation.y+=sentido*(.16*golpe-.32*prep);
       const curso=curva(pico-.16,pico+.16,q)*2-1;
       alinhar(b,o,perfil,golpe,alto||perfura?0:1.37*sentido*curso,alto?-curso*1.53:perfura?0:.13-curso*.46)
     }else{
       const apoio=classe==='pesada'||classe==='haste'||pesado;
       br.x-=(apoio?1.14:.31)*passo;cot.x-=(apoio?.356:.69)*passo;
       br.z-=s*(apoio?.731:.153)*passo
     }
   }
 }
 return {iniciar,passos,pose}
})();
