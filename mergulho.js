// Mergulho em perfil. O navio fica ancorado enquanto há uma janela de jogo aberta.
window.Mergulho=(profundo,leste,retorno)=>{
 const d=document.createElement('dialog');
 d.className='oceano-fundo';
 d.innerHTML='<header><b></b><span role="status"></span><button aria-label="Emergir">×</button></header><canvas width="1080" height="720"></canvas><p>WASD, setas ou arraste para nadar. Siga a luz e volte ao barco. Bolhas dão ar.</p>';
 document.body.append(d);d.showModal();
 const tela=d.querySelector('canvas'),ctx=tela.getContext('2d'),aviso=d.querySelector('span');
 d.querySelector('b').textContent=profundo?'Gruta submersa':'Recife de coral';
 const sentido=leste?-1:1,espelhar=x=>leste?720-x:x;
 const paredes=profundo?[[espelhar(165),149,165,13],[espelhar(571),149,149,13],[espelhar(70),293,70,12],[espelhar(503),293,217,12]]:[[espelhar(485),235,235,14]];
 const alvo={x:espelhar(profundo?564:116),y:profundo?413:360};
 const bote={x:360,y:52},p={...bote,vx:0,vy:0,ang:0};
 const agua=[{x:espelhar(575),y:201},{x:espelhar(205),y:266},{x:espelhar(425),y:383}];
 const teclas=new Set(),lim=(v,a,b)=>Math.max(a,Math.min(v,b)),dist=q=>Math.hypot(p.x-q.x,p.y-q.y);
 let tempo=0,ar=profundo?40:28,levou=false,anterior=0,frame,toque,ferido=-1,ativo=false;
 const mar=ctx.createLinearGradient(0,0,0,480);mar.addColorStop(0,'#44cbd2');mar.addColorStop(.33,'#13638a');mar.addColorStop(1,'#06132e');
 const visual=Bordo.estado().modelo||Era.p?.modelo||{};
 const corSegura=(hex,padrao)=>/^#[a-f0-9]{6}$/i.test(hex)?hex:padrao;
 const traje=corSegura(visual.roupa,'#172437'),lenco=corSegura(visual.faixa,'#ffb642');
 const corrente=()=>sentido*(profundo?32:14)*Math.sin(tempo*1.6);
 function livre(x,y){
   return paredes.every(([u,v,w,h])=>Math.hypot(lim(x,u-w,u+w)-x,lim(y,v-h,v+h)-y)>13)
 }
 function nadar(dt){
    const tem=(a,b)=>Number(teclas.has(a)||teclas.has(b));
    let x=tem('d','arrowright')-tem('a','arrowleft'),y=tem('s','arrowdown')-tem('w','arrowup');
    if(toque){x=toque.x-p.x;y=toque.y-p.y;if(Math.hypot(x,y)<7)x=y=0}
    if(x||y)ativo=true;
    if(!ativo)return;
    ar-=dt;
    const v=152/Math.max(toque?35:1,Math.hypot(x,y)),f=1-Math.exp(-9*dt);
    p.vx+=(x*v+corrente()-p.vx)*f;p.vy+=(y*v-6-p.vy)*f;
    const u=lim(p.x+p.vx*dt,13,707),w=lim(p.y+p.vy*dt,40,448);
    if(livre(u,p.y))p.x=u;else p.vx=0;
    if(livre(p.x,w))p.y=w;else p.vy=0;
    if(x||y){
       const giro=Math.atan2(y,x)-p.ang;
       p.ang+=Math.atan2(Math.sin(giro),Math.cos(giro))*(-Math.expm1(-dt*17))
    }
    for(const b of agua)if(!b.usada&&dist(b)<22){b.usada=true;ar=Math.min(45,ar+5);Era.som('premio')}
    if(!levou&&dist(alvo)<25){levou=true;Era.som('premio')}
    if(levou&&dist(bote)<36&&ar>0)return fim(true);
    if(ar<=0)fim(false)
 }
 function fim(valor){if(d.open)d.close(valor?'tesouro':'ar')}
 function oval(x,y,w,h,cor,angulo=0){
    ctx.fillStyle=cor;ctx.beginPath();ctx.ellipse(x,y,w,h,angulo,0,Math.PI*2);ctx.fill()
 }
 function linha(x,y,u,v,w,cor){
    ctx.lineWidth=w;ctx.strokeStyle=cor;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v);ctx.stroke()
 }
 function cardume(x,y,i,t){
   const c=ctx,onda=Math.sin(t*7+i*1.9),s=.64+(i%3)*.16;
   c.save();c.translate(x,y);c.rotate(Math.cos(i+t*.43)*.17);c.scale(s,s);
   c.globalAlpha=.51;
   c.fillStyle=i%3?'#90ece0':'#fce084';
   c.beginPath();c.moveTo(-5,0);c.lineTo(-16,-7+onda*2);c.lineTo(-14+onda*2,0);
   c.lineTo(-16,7+onda*2);c.closePath();c.fill();
   c.beginPath();c.moveTo(-10,0);c.bezierCurveTo(-3,-8,7,-7,12,0);
   c.bezierCurveTo(7,7,-3,8,-10,0);c.fill();
   c.lineWidth=2;c.strokeStyle='#113956';
   for(const a of [-3,2]){
      c.beginPath();c.moveTo(a,-4);c.quadraticCurveTo(a-2,0,a,4);c.stroke()
   }
   oval(7,-1,1.3,1.3,'#092349');oval(7.5,-1.4,.52,.52,'#faf9d8');c.restore()
 }
 function medusa(x,y,t){
   const c=ctx,f=Math.sin(t*4);
   c.save();c.translate(x,y);c.scale(1+.076*f,1-.084*f);
   const halo=c.createRadialGradient(0,0,1,0,0,32);
   halo.addColorStop(0,'#ff9aca8c');halo.addColorStop(1,'#ff5ba000');oval(0,0,32,32,halo);
   c.lineCap='round';
   for(let k=-3;k<=3;k++){
     c.strokeStyle=k%2?'#ef5499':'#ffb2cf';c.lineWidth=k%2?1.55:2;
     const a=k*4,b=Math.cos(t*4+k)*4;
     c.beginPath();c.moveTo(a,0);c.bezierCurveTo(a+b,9,a-b,12,a+b,24-Math.abs(k)*2);c.stroke()
   }
   const sino=c.createLinearGradient(0,-17,0,5);
   sino.addColorStop(0,'#ffddbf');sino.addColorStop(.49,'#ff74a3');sino.addColorStop(1,'#bd287dc9');
   c.fillStyle=sino;c.beginPath();c.moveTo(-17,3);c.bezierCurveTo(-17,-21,17,-21,17,3);c.closePath();c.fill();
   for(let j=-2;j<=2;j++)oval(j*6.7,3,3.62,2.69,'#ff92bb');
   oval(-6,-8,5,2,'#fffbe6',-.58);oval(2,-11,1.54,1.3,'#ffdded');c.restore()
 }
 function desenhar(){
   const c=ctx;
   c.setTransform(1.5,0,0,1.5,0,0);c.fillStyle=mar;c.fillRect(0,0,720,480);
   const relogio=Era.mov?tempo:0;
   for(let j=0;j<3;j++){
     c.fillStyle=['#1341654f','#092e5466','#09193388'][j];
     c.beginPath();c.moveTo(0,480);
     for(let i=0;i<=60;i++){
       const y=244+j*83+37*Math.cos(i*.42+j)+18*Math.sin(i*.96+j*4);
       c.lineTo(i*12,y);
     }
     c.lineTo(720,480);c.closePath();c.fill()
   }
   for(let j=0;j<8;j++){
     const x=j*119+Math.sin(relogio*.38+j)*12;
     c.fillStyle='#96ffef12';c.beginPath();c.moveTo(x,0);c.lineTo(x+27,0);
     c.lineTo(x-119,430);c.lineTo(x-204,430);c.closePath();c.fill()
   }
   for(let j=0;j<36;j++){
     const x=j*21,y=8+4*Math.sin(j*.49+relogio*1.7);
     linha(x,y,x+14,y-2,1.7,'#a8fff698');
     linha(x+7,y+8,x+25,y+6,1.1,'#7effe973')
   }
   for(let i=0;i<14;i++){
     const x=(i*67+relogio*18)%841-50,y=269+39*Math.sin(i+relogio*.43)+i%3*23;
     cardume(x,y,i,relogio)
   }
   for(let j=0;j<53;j++){
      const x=(j*97+800+Math.cos(tempo+j)*6)%720,y=480-(j*23+tempo*(Era.mov?13:0))%480;
      oval(x,y,1+j%3,1+j%3,'#bdffff45')
   }
   for(let i=0;i<31;i++){
      const x=i*24,y=467+Math.sin(i*56)*6;
      oval(x,y+13,29,26,'#142645');
      if(i%4){
        const cor=i%2?'#c45168':'#1c998e';
        for(let j=-1;j<2;j++)linha(x,y,x+j*8,y-16+8*Math.cos(i+j),4,cor)
      }
   }
   for(const [x,y,w,h] of paredes){
      c.fillStyle='#13203a';c.fillRect(x-w,y-h,w*2,h*2);
      for(let j=-w+8;j<w;j+=16){
        oval(x+j,y,13,h+3,'#213b57',j);
        oval(x+j,y-h,10,4,'#3ba6a7');oval(x+j,y-h-2,9,1.3,'#88e7c1')
      }
   }
   for(const b of agua)if(!b.usada){
      oval(b.x,b.y,10,10,'#9affff91');oval(b.x-3,b.y-3,3,3,'white')
   }
   for(let j=0;j<(profundo?3:1);j++){
     const x=espelhar(360+Math.sin(tempo*.97+j*2.3)*214),y=profundo?102+j*126:168;
     medusa(x,y,relogio+j*1.18);
     if(ativo&&dist({x,y})<23&&tempo>ferido){ar=Math.max(0,ar-4);ferido=tempo+1.35;Era.som('impacto')}
   }
   const luz=levou?bote:alvo;
   const g=c.createRadialGradient(luz.x,luz.y,1,luz.x,luz.y,52);g.addColorStop(0,'#ffefb09e');g.addColorStop(1,'#ffeb9600');
   oval(luz.x,luz.y,52,52,g);
   if(!levou){oval(alvo.x,alvo.y+6,18,6,'#c57474');oval(alvo.x,alvo.y,10,10,'#fff2c9')}
   oval(360,33,45,14,'#6b3430');linha(310,27,410,27,7,'#f5c371');linha(358,26,358,1,5,'#693847');
   c.save();c.translate(p.x,p.y);c.rotate(p.ang);
   for(const k of [-1,1]){
      const forca=lim(Math.hypot(p.vx,p.vy)/154,0,1);
      const passo=Math.sin(relogio*8+k*1.57)*(.11+.31*forca);
      linha(-9,k*4,-24,k*(6+passo*8),5,'#172437');
      oval(-27,k*(6+passo*8),7,3,'#ffb642',k*passo)
   }
   oval(-2,0,18,10,'#071528');oval(0,0,16,9,traje);
   linha(-8,-7,-8,7,3,lenco);linha(-13,-7,3,-7,2,'#91cbeb');
   oval(12,0,11,10,'#0d1d36');oval(12,0,10,9,tempo<ferido?'#ff816d':'#f2b854');
   oval(16,0,5,7,'#0a3745');oval(17,-1,3,4,'#a4f6ff');c.restore();
   const txt=(levou?'Volte ao barco':'Pegue a pérola')+' · '+Math.ceil(ar)+' s';
   if(aviso.textContent!==txt)aviso.textContent=txt
 }
 function tick(t){
   const dt=anterior?Math.min(.2,(t-anterior)/1000):0;anterior=t;
   if(!document.hidden){
      const passos=Math.max(1,Math.ceil(dt/.025));
      for(let i=0;i<passos&&d.open;i++){tempo+=dt/passos;nadar(dt/passos)}
      desenhar()
   }
   if(d.open)frame=requestAnimationFrame(tick)
 }
 function apontar(e){
    const r=tela.getBoundingClientRect();
    toque={x:(e.clientX-r.left)*720/r.width,y:(e.clientY-r.top)*480/r.height}
 }
 tela.onpointerdown=e=>{tela.setPointerCapture(e.pointerId);apontar(e)};
 tela.onpointermove=e=>{if(tela.hasPointerCapture(e.pointerId))apontar(e)};
 tela.onlostpointercapture=()=>{toque=null};
 d.onkeydown=e=>{const k=e.key.toLowerCase();if(['w','a','s','d'].includes(k)||k.startsWith('arrow')){e.stopPropagation();e.preventDefault();teclas.add(k)}};
 d.onkeyup=e=>teclas.delete(e.key.toLowerCase());
 const parar=()=>{teclas.clear();toque=null};
 addEventListener('blur',parar);
 d.querySelector('button').onclick=()=>d.close();
 d.onclose=()=>{
    removeEventListener('blur',parar);cancelAnimationFrame(frame);d.remove();
    if(Era.ler('ultimoPersonagem',{}).nome===Era.nome)retorno(d.returnValue)
 };
 frame=requestAnimationFrame(tick)
};
