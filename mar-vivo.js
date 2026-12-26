// Zonas navegáveis. As posições dos perigos variam no mesmo ciclo para toda a frota.
window.MarVivo=(()=>{
 let fator=1;
 function iniciar(cena,barco,ilhas,tamanho,rumo,log){
   const $=id=>document.getElementById(id),B=Bordo;
   const painel=document.createElement('div'),menu=document.createElement('dialog');
   painel.id='sonar';
   painel.innerHTML='<button id="cartinha" aria-label="Mapa de bordo e pesca"><canvas width="260" height="170"></canvas><span>Radar e pesca</span></button>';
   document.querySelector('.world-frame').append(painel);
   menu.id='oceanos';document.body.append(menu);
   const mapa=painel.querySelector("canvas");
   const perto=(p)=>Math.hypot(p.x-barco.x,p.y-barco.y);
   const eventos=[],ciclo=Math.floor(Date.now()/3600000);
   const tipos=['Naufrágio','Navio fantasma','Redemoinho','Tsunami'];
   const cores=['#ffc477','#abffde','#91bafe','#ff7368'];
   const locais=[[790,810],[1610,435],[448,950],[2280,2015],[4190,840],[4590,1940],[3790,2120],[3470,810],[1470,2690],[3430,3030],[920,2020],[4180,2490]];
   locais.forEach(([x,y],i)=>{
     const id=i%4;
     const item={id,x:x+Math.sin(ciclo+i)*80,y:y+Math.cos(ciclo+i)*55,nome:tipos[id],chave:i+'-'+ciclo};
     eventos.push(item);
     const raiz=cena.add.container(item.x,item.y).setDepth(7),c=Number('0x'+cores[id].slice(1));
     const arte=cena.add.graphics();raiz.add(arte);
     if(id<2){
        const navio=cena.add.image(0,0,'itens',18).setTint(c).setDisplaySize(95,95).setAngle(id?0:62).setAlpha(id?.78:.65);
        raiz.add(navio);
        if(Era.mov)cena.tweens.add({targets:navio,y:-9,alpha:.42,duration:1750,yoyo:true,repeat:-1});
     }else if(id===2){
        arte.fillStyle(0x071a36,.65);arte.fillCircle(0,0,78);
        for(let j=0;j<3;j++){
           arte.lineStyle(5-j,0x89eeff,.78);arte.beginPath();
           for(let k=0;k<75;k++){
              const a=k/9+2.094*j;arte.lineTo(Math.cos(a)*k,Math.sin(a)*k)
           }
           arte.strokePath();
        }
        if(Era.mov)cena.tweens.add({targets:arte,angle:360,duration:6200,repeat:-1})
     }else{
        for(let j=0;j<6;j++){
          arte.lineStyle(10-j,0xbfefff,.8-j*.1);arte.beginPath();
          for(let k=-85;k<=85;k+=3)arte.lineTo(k,Math.cos(k/9)*5+k*k*.002+j*9-30);
          arte.strokePath();
        }
        if(Era.mov)cena.tweens.add({targets:arte,y:22,duration:1500,yoyo:true,repeat:-1});
     }
     const etiqueta=cena.add.text(0,56,item.nome,{fontFamily:"Barlow",fontSize:'18px',backgroundColor:'#082039',padding:{x:8,y:3},color:cores[id]}).setOrigin(.5);
     raiz.add(etiqueta);
     etiqueta.setInteractive({useHandCursor:true}).on('pointerdown',()=>ir(item));
   });
   const patrulhas=[[725,490],[4090,1550],[2250,2710],[3750,745]].map(([x,y],j)=>{
      const p=cena.add.container(x,y).setDepth(8);
      const fragata=cena.add.image(0,0,'itens',18).setTint(0xa0e8ff).setDisplaySize(92,92);
      const bandeira=cena.add.text(0,49,'Marinha',{fontFamily:'Barlow',fontSize:'16px',backgroundColor:'#06457a',padding:{x:9,y:4},color:'#fff'}).setOrigin(.5);
      p.add([fragata,bandeira]);return {p,x,y,j,fragata,bandeira};
   });
   let alerta=false;
   function navegarPatrulhas(){
     const instante=Date.now()/1000,hostil=Era.bandeira==='vermelha'&&Era.recompensa()>0;
     let viu=false;
     for(const {p,x,y,j,fragata,bandeira} of patrulhas){
        const acao=hostil&&perto(p)<385&&Math.hypot(barco.x-x,barco.y-y)<620;
        const dx=(acao?barco.x:x+Math.sin(instante*.15+j)*265)-p.x;
        const dy=(acao?barco.y:y+Math.cos(instante*.15+j)*177)-p.y;
        const passo=Math.min(1,(acao?16:9)/Math.max(1,Math.hypot(dx,dy)));
        p.setPosition(p.x+dx*passo,p.y+dy*passo);fragata.setFlipX(dx<0);
        bandeira.setText(acao?'⚠ Perseguição':'Marinha');
        if(acao&&perto(p)<146)viu=true
     }
     if(viu&&!alerta)log('Fragata no encalço! Abra o radar para enfrentar o almirante ou saia do alcance.');
     alerta=viu;
   }
   function pintar(canvas){
      const ctx=canvas.getContext("2d"),z=canvas.width/tamanho.w;
      ctx.setTransform(z,0,0,z,0,0);
      ctx.fillStyle='#051d36';ctx.fillRect(0,0,tamanho.w,tamanho.h);
      ctx.fillStyle='#206678';for(const y of [1040,2180])ctx.fillRect(0,y,tamanho.w,210);
      ctx.fillStyle='#a84a3e';ctx.fillRect(2730,0,140,tamanho.h);
      ctx.fillStyle='#092741';for(const y of [1260,1650])ctx.fillRect(2730,y,140,140);
      function marca(p,r,color){
         ctx.beginPath();ctx.fillStyle=color;ctx.arc(p.x,p.y,r,0,Math.PI*2);ctx.fill()
      }
      for(const i of ilhas)marca(i,35,'#709fa2');
      for(const e of eventos)marca(e,63,cores[e.id]);
      for(const v of patrulhas)marca(v.p,42,'#6caaff');
      marca(barco,135,'#036576');marca(barco,80,'#fff');
   }
   function ir(p){
      if(menu.open)menu.close();
      const cruze=(p.x<2800)!==(barco.x<2800)&&Math.abs(barco.y-1720)>74&&Math.abs(barco.y-1330)>74;
      if(cruze){
         log('Cruze primeiro a Red Line pela passagem submarina.');
         rumo({x:barco.x<2800?2630:2970,y:1720});
      }else rumo(p);Era.som('mapa');
   }
   function mergulhar(){
      const pos=barco.x<2800?0:1,rotas=pos?['direita','esquerda','esquerda']:['esquerda','direita','esquerda'];
      const chave=pos+'-'+ciclo;
      if(B.estado().grutas?.includes(chave))return $('eco').textContent='Você já visitou esta gruta nesta hora.';
      let profundidade=0,ar=5;
      const pistas=['O reflexo azul corta a pedra à ','Uma corrente de bolhas puxa à ','O coral dourado aponta à '];
      function decidir(lado){
         if(lado===rotas[profundidade])profundidade++;
         if(lado)ar--;
         if(profundidade===3){
            const s=B.estado();if(s.grutas?.includes(chave))return;
            if(!B.ganhar({nome:pos?'Coral noturno':'Pérola de luz',tipo:'tesouros',raridade:'Raro'}))return $('eco').textContent='Mochila cheia.';
            B.mudar({grutas:[...(s.grutas||[]).slice(-3),chave],materia:s.materia+2,proximaPesca:Date.now()+20000});Era.som('premio');
            $('eco').textContent='Tesouro encontrado! Você recuperou dois lingotes e '+(pos?'um coral noturno.':'uma pérola de luz.');return
         }
         if(ar<=0)return $('eco').textContent='O ar acabou e você precisou voltar à superfície.';
         $('eco').innerHTML='Gruta · '+(profundidade+1)+'/3 · Ar '+ar+'<br>'+pistas[profundidade]+rotas[profundidade]+'.<br><button data-gruta="esquerda">← Esquerda</button><button data-gruta="direita">Direita →</button>';
         $('eco').querySelectorAll('button').forEach(b=>b.onclick=()=>decidir(b.dataset.gruta))
      }
      decidir();
   }
   function atividade(op){
      const s=B.estado(),tesouro=eventos.find(e=>e.id===0&&perto(e)<140),agora=Date.now();
      const aviso=t=>$('eco').textContent=t;
      if(op==='patrulha'&&alerta){menu.close();Era.navegar('batalha.html?origem=mundo&chefe=almirante&rank=B');return}
      if(op==='patrulha')return aviso('A fragata já se afastou.');
      if(op==='fantasma'){menu.close();Era.navegar('batalha.html?chefe=espectro&origem=mundo&rank=A');return}
      if((op==='mergulho'||op==='gruta')&&(s.fruta||s.poderOnline))return aviso('O mar tira suas forças. Use o guincho sobre um naufrágio.');
      if(s.proximaPesca>agora)return aviso('Recolhendo a linha. Aguarde '+Math.ceil((s.proximaPesca-agora)/1000)+' s.');
      if(op==='gruta')return mergulhar();
      if(op==='pesca'){
         const r=s.recursos||{};
         B.mudar({recursos:{...r,'Peixe-lanterna':(r['Peixe-lanterna']||0)+1},proximaPesca:agora+12000});
         Contratos.registrar('pescar');aviso('Peixe-lanterna pescado! Grelhe na cozinha a bordo ou na oficina da ilha.');
      }else{
         if(op==='guincho'&&!tesouro)return aviso('Aproxime o navio de um naufrágio.');
         if(tesouro&&s.destrocados?.includes(tesouro.chave))return aviso('Você já explorou estes destroços nesta hora.');
         if(!B.ganhar({nome:tesouro?'Baú de Jade':'Pérola',tipo:tesouro?'tesouros':'materiais',raridade:tesouro?'Épico':'Incomum'}))return aviso("Mochila cheia.");
         const busca=tesouro?[...(s.destrocados||[]).slice(-11),tesouro.chave]:s.destrocados;
         B.mudar({destrocados:busca,proximaPesca:agora+25000,materia:s.materia+Number(!!tesouro)});
         if(tesouro)Contratos.registrar('tesouro');aviso(tesouro?'Destroços explorados. Baú de Jade e um lingote recuperados.':'Mergulho concluído. Uma pérola foi para a mochila.');
      }
      Era.som('premio');
   }
   function abrir(){
      const pertoDe=id=>eventos.filter(e=>e.id===id).sort((a,b)=>perto(a)-perto(b))[0];
      const alvos=tipos.map((_,i)=>pertoDe(i));
      menu.innerHTML=`<div class="linha-mar"><strong>Carta de bordo</strong><button aria-label="Fechar" id="fechar-radar">×</button></div>
      <canvas width="780" height="510" aria-label="Seu barco em branco. Toque no mapa para navegar."></canvas>
      <div class="sinais">${alvos.map((e,i)=>`<button data-zona="${i}" style="color:${cores[i]}">● ${e.nome} · ${Math.ceil(perto(e))} m</button>`).join('')}</div>
      <p id="eco" role="status">Toque no mapa ou em um sinal para navegar. A faixa vermelha divide os mares. O ponto branco é você.</p>
      <button data-mar="pesca">Pescar</button><button data-mar="gruta">Gruta submersa</button>${alerta?'<button data-mar="patrulha">Enfrentar almirante</button>':''}<button data-mar="mergulho">Mergulhar</button>${perto(alvos[0])<140?'<button data-mar="guincho">Içar baú</button>':''}${perto(alvos[1])<140?'<button data-mar="fantasma">Abordar fantasma</button>':''}`;
      const grande=menu.querySelector('canvas');pintar(grande);
      menu.onclick=e=>{
         if(e.target===$('fechar-radar'))return menu.close();
         if(e.target===grande){
            const r=grande.getBoundingClientRect(),x=(e.clientX-r.left)*tamanho.w/r.width,y=(e.clientY-r.top)*tamanho.h/r.height;
            ir({x,y})
         }
         if(e.target.dataset.zona)ir(alvos[e.target.dataset.zona]);
         if(e.target.dataset.mar)atividade(e.target.dataset.mar);
      };
      menu.showModal();
   }
   $('cartinha').onclick=abrir;
   let anterior=null,ultimaOnda=0;
   function atualizar(){
      navegarPatrulhas();
      pintar(mapa);
      const proximo=eventos.find(i=>perto(i)<(i.id<2?140:92));
      const label=painel.querySelector('span');
      if(proximo!==anterior||label.dataset.alerta!==String(alerta)){
         label.dataset.alerta=String(alerta);
         anterior=proximo;
         label.textContent=alerta?'⚠ Fragata':proximo?.nome||'Radar e pesca';
         painel.classList.toggle('alerta',alerta||!!proximo);
         if(proximo)log(['Abra o radar para recuperar o baú.','Abra o radar para abordar o navio fantasma.','Redemoinho! Saia do vórtice para recuperar a velocidade.','Tsunami! A crista da onda arremessa seu navio.'][proximo.id]);
      }
      fator=proximo?.id===2?.34:1;
      if(!document.querySelector('dialog[open]')&&proximo?.id===3&&Date.now()>ultimaOnda+6500){
         ultimaOnda=Date.now();rumo(null);barco.setY(barco.y+115);
         const s=B.estado(),v=B.vital(),d=s.fruta||s.poderOnline?36:15;
         B.vida(Math.min(v.hp,Math.max(1,v.hp-d)));B.mudar({feridas:Math.min(5,(s.feridas||0)+1)});
         if(Era.mov)cena.cameras.main.shake(340,.009);
         Era.som("onda");
      }
   }
   atualizar();cena.time.addEvent({delay:210,loop:true,callback:atualizar});
 }
 return {iniciar,velocidade:()=>fator}
})();
