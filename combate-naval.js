// Encontros solo no próprio mar. A posição do navegador continua sob controle do mapa.
window.CombateNaval=(()=>{
 const alvos={
   serpente:['Serpente de coral',260,110,1.56,'bote'],
   kraken:['Kraken abissal',380,126,1.62,'cerco'],
   tritao:['Homem-peixe',250,96,1.35,'bote'],
   wotan:['Wotan',360,144,1.82,'queda'],
   sereiano:['Sereiano',265,105,1.38,'cerco'],
   rei:['Rei dos Mares',560,135,1.62,'queda']
 };
 function iniciar(cena,barco,inimigo,encerrar){
   const [nome,total,raio,preparo,tipo]=alvos[inimigo.tipo];
   const moldura=document.querySelector('.world-frame');
   const hud=document.createElement('section');hud.id='duelo-navio';
   hud.innerHTML='<header><strong></strong><button type="button" aria-label="Recuar do encontro">Recuar</button></header><meter min="0" aria-label="Vida da criatura"></meter><div><b></b><span role="status"></span></div><footer><button>Canhão · J</button><button>Salva · L</button><button>Esquiva · K</button></footer>';
   moldura.classList.add('em-batalha');moldura.append(hud);
   const hp=hud.querySelector('meter'),texto=hud.querySelector('span'),casco=hud.querySelector('b');
   hud.querySelector('strong').textContent=nome;
   hp.max=total;hp.value=total;
   const [voltar,canhao,salva,fuga]=hud.querySelectorAll('button');
   const g=cena.add.graphics().setDepth(11);
   cena.tweens.killTweensOf(inimigo);
   const limites=cena.physics.world.bounds;
   const s=Bordo.estado(),nivel=Math.max(0,Math.min(4,Number(s.nivel)||0));
   const forca=36+nivel*4+Math.min(12,Math.floor(Era.bonus('naval')/8));
   const maximo=100+nivel*10,tiros=[],teclas=new Set();
   let t=0,vida=total,integridade=maximo,proximo=1.1,esquiva=-1,tiro=0,carga=0,ataque=null,rodada=0,
       fim=false,segurando=false,alerta='',ate=0,efeito=0;
   const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
   const longe=()=>dist(barco,inimigo)>460;
   const livre=()=>!document.hidden&&!document.querySelector('dialog[open]');
   const recado=msg=>{alerta=msg;ate=t+.82};
   function disparar(especial){
     if(fim||!livre()||longe()||(especial?carga<3:t<tiro))return;
     tiro=t+(especial?.96:.55);
     if(especial)carga=0;
     const ang=Math.atan2(inimigo.y-barco.y,inimigo.x-barco.x);
     for(const a of (especial?[-.11,0,.11]:[0])){
       tiros.push({x:barco.x,y:barco.y,vx:Math.cos(ang+a)*620,vy:Math.sin(ang+a)*620,especial,fim:t+.93})
     }
     Era.som(especial?'raio':'metal')
   }
   function desviar(){
     if(fim||!livre()||t<esquiva)return;
     esquiva=t+2.45;Era.som('onda')
   }
   function tecla(e){
     if(!livre()||e.repeat)return;
     const k=e.key.toLowerCase();
     if(k==='j')teclas.add(k);
     if(k==='k')desviar();
     if(k==='l')disparar(true)
   }
   const soltar=e=>teclas.delete(e.key.toLowerCase());
   const parar=()=>{teclas.clear();segurando=false};
   window.addEventListener('keydown',tecla);window.addEventListener('keyup',soltar);window.addEventListener('blur',parar);
   canhao.onpointerdown=e=>{canhao.setPointerCapture(e.pointerId);segurando=true;disparar(false)};
   canhao.onlostpointercapture=()=>{segurando=false};
   canhao.onclick=e=>{if(!e.detail)disparar(false)};
   salva.onclick=()=>disparar(true);fuga.onclick=desviar;voltar.onclick=()=>terminar('recuo');
   function terminar(resultado){
     if(fim)return;
     fim=true;g.destroy();hud.remove();moldura.classList.remove('em-batalha');
     window.removeEventListener('keydown',tecla);window.removeEventListener('keyup',soltar);window.removeEventListener('blur',parar);
     encerrar(resultado,nome)
   }
   function preparar(){
     const furia=vida<=total/2;
     const golpe=furia&&rodada++%2===1?'cerco':tipo;
     const duracao=preparo*(furia?.84:1);
     const x=barco.x,y=barco.y;
     const pontos=[{x,y}];
     const ang=Math.atan2(y-inimigo.y,x-inimigo.x);
     if(golpe==='cerco')for(const k of [-1,1])pontos.push({x:x-k*Math.sin(ang)*raio*1.63,y:y+k*Math.cos(ang)*raio*1.63});
     if(golpe==='bote')for(const k of [-1,1])pontos.push({x:x+k*Math.cos(ang)*raio,y:y+k*Math.sin(ang)*raio});
     ataque={pontos,impacto:t+duracao,duracao,raio:golpe==='bote'?raio*.74:raio}
   }
   function quadro(delta){
     if(fim||!livre())return;
     const dt=Math.min(.09,delta/1000);t+=dt;
     const invencivel=esquiva-t>1.92;
     if(dist(barco,inimigo)>640)return terminar('recuo');
     if(!ataque){
       const ang=Math.atan2(barco.y-inimigo.y,barco.x-inimigo.x);
       const vel=Math.min(195,Math.max(-110,(dist(barco,inimigo)-163)*1.55));
       inimigo.x=Phaser.Math.Clamp(inimigo.x+Math.cos(ang)*vel*dt,52,limites.width-52);
       inimigo.y=Phaser.Math.Clamp(inimigo.y+Math.sin(ang)*vel*dt,52,limites.height-52);
       if(t>=proximo&&dist(barco,inimigo)<310)preparar()
     }
     inimigo.setFlipX(inimigo.x>barco.x);
     if(t>efeito)inimigo.clearTint();
     g.clear();
     if(ataque){
        const faltam=ataque.impacto-t;
        for(const p of ataque.pontos){
           g.fillStyle(0xff3d49,.21).fillCircle(p.x,p.y,ataque.raio);
           g.lineStyle(3,0xff6650,.93).strokeCircle(p.x,p.y,ataque.raio);
           g.lineStyle(3,0xffed9b,1).strokeCircle(p.x,p.y,ataque.raio*Math.max(0,1-faltam/ataque.duracao))
        }
        if(faltam<=0){
           const dentro=ataque.pontos.some(p=>dist(p,barco)<ataque.raio);
           if(dentro&&!invencivel){
             const perda=vida<total*.5?32:24;
             integridade=Math.max(0,integridade-perda);Era.som('impacto');recado('−'+perda+' de casco');
             if(Era.mov)cena.cameras.main.shake(155,.008);
             if(!integridade)return terminar('derrota')
           }else if(dentro){recado('Esquiva perfeita · +1 carga');carga=Math.min(3,carga+1)}
           else recado('Fora do impacto');
           ataque=null;proximo=t+(vida<total*.5?.85:1.22)
        }
     }
     if(invencivel)g.lineStyle(5,0x72ffff,1).strokeCircle(barco.x,barco.y,59);
     if(segurando||teclas.has('j'))disparar(false);
     for(let i=tiros.length-1;i>=0;i--){
       const b=tiros[i];
       b.x+=dt*b.vx;b.y+=dt*b.vy;
       g.lineStyle(5,0xffce70,.75).lineBetween(b.x,b.y,b.x-b.vx*.043,b.y-b.vy*.043);
       g.fillStyle(b.especial?0x75fcff:0xffedc1,1).fillCircle(b.x,b.y,b.especial?9:6);
       if(dist(b,inimigo)<64){
          tiros.splice(i,1);vida=Math.max(0,vida-forca);
          inimigo.setTint(0xff9460);efeito=t+.12;
          if(!b.especial)carga=Math.min(3,carga+1);
          if(!vida)return terminar('vitoria')
       }else if(b.fim<t)tiros.splice(i,1)
     }
     hp.value=vida;casco.textContent='Casco '+integridade+'/'+maximo;
     const aviso=ataque?'Saia do vermelho · '+(ataque.impacto-t).toFixed(1)+' s':t<ate?alerta:longe()?'Aproxime o navio':'Segure J para disparar';
     if(aviso!==texto.textContent)texto.textContent=aviso;
     salva.disabled=carga<3||longe();fuga.disabled=t<esquiva;
     const label=carga===3?'Salva · L':'Salva '+carga+'/3';
     if(salva.textContent!==label)salva.textContent=label
   }
   return {quadro,velocidade:()=>esquiva-t>1.92?1.72:1,disparar:()=>disparar(false)}
 }
 return {iniciar}
})();
