// A Unity controla o jogo e as regras de interação. A interface só envia comandos de entrada.
(()=>{
 const painel=document.createElement('div');
 painel.id='mareUI';painel.hidden=true;document.body.append(painel);
 const $=seletor=>painel.querySelector(seletor);
 const icones={
  retrato:'M3 7h4l2-3h6l2 3h4v13H3ZM12 9a4 4 0 1 0 .01 0M18 10h.2',
  alvo:'M12 1v6m0 10v6M1 12h6m10 0h6M12 4a8 8 0 1 1-.01 0M12 10l2 2-2 2-2-2Z',
  leme:'M12 2v4M12 18v4M2 12h4m12 0h4M4.9 4.9l14.2 14.2M4.9 19.1 19.1 4.9M12 4.8a7.2 7.2 0 1 1-.01 0M12 9a3 3 0 1 0 .01 0',
  mapa:'M2 5l7-3 6 3 7-3v17l-7 3-6-3-7 3ZM9 2v17m6-14v17',
  rumo:'M12 2 19 12 12 22 5 12ZM12 7l3 5-3 5-3-5Z',
  rosa:'m12 0 2.1 8 5.8-3.9-3.9 5.8 8 2.1-8 2.1 3.9 5.8-5.8-3.9-2.1 8-2.1-8-5.8 3.9L8 14.1 0 12l8-2.1-3.9-5.8L9.9 8ZM12 9l3 3-3 3-3-3Z',
  sol:'M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.5 1.5M18.5 18.5 20 20M4 20l1.5-1.5M18.5 5.5 20 4M12 6a6 6 0 1 1-.01 0',
  pessoa:'M12 3a4 4 0 1 0 .01 0M3 21c0-10 18-10 18 0M9 17l3 4 3-4',
  golpe:'M7 14 17 3l5-1-1 5L10 17ZM4 12l8 8m-5-4-4 4m-1-1 3 3m6-9 8-8',
  forte:'M5 21Q18 15 14 3l7 6-5 13-3-4ZM1 13l6-1 3-8 2 7-5 5Z',
  esquiva:'M17 2a2 2 0 1 0 .01 0M5 10l3-3 7 1-5 6 6 2-4 6M13 10l4 3 5-3M2 20l6-1 2-5M1 14h5',
  guarda:'M12 2 21 5v6q0 6-9 11-9-5-9-11V5ZM12 6v12m-5-9 5-2 5 2',
  salto:'M3 16 12 7l9 9M5 21l7-7 7 7M12 7V2',
  ilha:'M2 18q9-5 20 0M3 21h18M13 16c-2-4-1-8 1-10m-9 5Q5 5 14 6 8 4 5 5M14 6q-4-5-6-4M22 9q-3-5-8-3 4-5 7-3m-7 3q5 1 4 7',
  volta:'M4 12h17m-9-8-8 8 8 8'
 };
 const icone=nome=>'<svg viewBox="0 0 24 24" aria-hidden="true" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round" fill="none"><path d="'+icones[nome]+'"/></svg>';
 const botao=(cmd,nome,ico,tecla='',classe='')=>'<button type="button" aria-label="'+nome+'" data-cmd="'+cmd+'" class="'+classe+'">'+icone(ico)+(tecla?'<kbd>'+tecla+'</kbd>':'')+'</button>';
 const abas=['Portos','Personagem','Horário','Gráficos'];
 const visuais=['Kael','Rio','Atlas','Espadachim'];
 const periodos=['Manhã','Tarde','Pôr do sol','Noite'];
 const horas=[8,15.5,17.87,22];
 const numPontos=n=>Number(!!(n&1))+Number(!!(n&2))+Number(!!(n&4));
 let local,portos,racas,modelo,hora,nivel,capa,aba=0,aberto=false,fundo,ultimos;
 function ordem(comando){window.instanciaMare?.SendMessage('Main Camera','Ordem',comando)}
 function abrir(d,p,l,id,h,n,c){
    local=d;portos=p;racas=l;modelo=id;hora=h;nivel=n;capa=c;aba=0;aberto=false;ultimos=null;
    painel.hidden=false;painel.classList.remove('retrato','limpo');
    painel.innerHTML='<section id="campoUI"><div class="ancora"><button id="brujula" aria-label="Mapa e portos" data-cmd="aba=0"><canvas id="miniMare" width="320" height="320"></canvas><kbd>M</kbd></button><div class="local"><div class="regiao"></div><div class="titulo"></div><div class="meta">'+icone('rumo')+'<span></span><b></b></div></div></div>'+
    '<nav id="atalhos">'+botao('retrato','Retrato · V','retrato')+botao('aba=2','Horário','sol')+botao('aba=1','Personagem','pessoa')+botao('aba=3','Gráficos','leme','','opcoes')+'</nav>'+
    '<aside id="moldura"><div class="assinatura"><small>'+icone('rosa')+'<span></span></small><strong></strong></div>'+
    '<div class="girar"><span>Arraste para girar</span><button data-cmd="retrato">'+icone('volta')+' Voltar ao jogo <kbd>V</kbd></button></div></aside>'+
    '<div class="vital"><div class="joia">'+icone('rosa')+'</div><div class="vida"><div class="nome"><span></span><span></span></div><div class="trilho"><i></i></div><div class="trilho folego"><i></i></div></div></div>'+
    '<div class="habilidades">'+botao('foco','Fixar alvo','alvo','F')+botao('guarda','Manter guarda','guarda','Q')+botao('esquiva','Esquivar','esquiva','K')+botao('forte','Golpe forte','forte','R','especial')+botao('golpe','Atacar','golpe','J','principal')+botao('salto','Saltar','salto','␣')+'</div>'+
    '<div id="proximo" hidden><button data-cmd="falar"></button><i></i></div><div id="mensagemMare" hidden></div></section>'+
    '<section id="carta" hidden role="dialog" aria-label="Carta de navegação"><header>'+icone('rosa')+'<div><small>Maré &nbsp; / &nbsp; Expedição</small><h2>Carta de navegação</h2></div><button id="retomar" data-cmd="menu">'+icone('volta')+' Voltar</button></header><nav>'+abas.map((s,j)=>'<button data-cmd="aba='+j+'">'+icone(['mapa','pessoa','sol','leme'][j])+s+'</button>').join('')+'</nav><div id="escolhas"></div><footer>Prévia sem salvamento &nbsp; · &nbsp; Trocar de porto ou personagem reinicia a exploração.</footer></section>';
    $('.regiao').textContent=p.find(a=>a.id===d.id)?.mar||'Maré';
    $('.titulo').textContent=d.nome;
    $('.nome span').textContent=nomeAtor();
    $('.assinatura span').textContent=d.nome;
    $('.assinatura strong').textContent=nomeAtor();
    if(document.body.dataset.lobby){
       const voltar=document.createElement('a');
       voltar.textContent='Voltar ao lobby';voltar.href=document.body.dataset.lobby;
       $('#carta footer').prepend(voltar)
    }
    fundo=cartografar(d);
 }
 function nomeAtor(){
    return visuais.find(n=>n.toLowerCase()===modelo)||racas.find(r=>'raca-'+r.id===modelo)?.nome||'Capitão'
 }
 function escolher(nova){
    aba=nova;
    const alvo=$('#escolhas');alvo.replaceChildren();alvo.scrollTop=0;
    painel.querySelectorAll('#carta nav button').forEach((b,i)=>b.setAttribute('aria-selected',String(i===aba)));
    let grade;
    function grupo(titulo){
       const h=document.createElement('h3');h.textContent=titulo;grade=document.createElement('div');grade.className='grade';alvo.append(h,grade)
    }
    function dica(txt){const p=document.createElement('p');p.textContent=txt;p.className='descricao';alvo.append(p)}
    function op(txt,cmd,ico,ativo){
       const b=document.createElement('button');b.className='op'+(ativo?' ativo':'');b.dataset.cmd=cmd;
       b.innerHTML=icone(ico);b.append(document.createTextNode(txt));b.setAttribute('aria-pressed',String(ativo));grade.append(b)
    }
    if(aba===0){
       for(const mar of new Set(portos.map(p=>p.mar))){
          grupo(mar);
          portos.forEach((p,i)=>{if(p.mar===mar)op(p.nome,'porto='+i,'ilha',local.id===p.id)})
       }
    }else if(aba===1){
       grupo('Tripulação');
       visuais.forEach((s,i)=>op(s,'visual='+i,i===3?'golpe':'pessoa',s.toLowerCase()===modelo));
       if(capa>=0){grupo('Vestuário');op(capa?'Retirar manto · G':'Vestir manto · G','manto','rosa',capa===1)}
       grupo('Linhagens');
       racas.forEach((r,i)=>op(r.nome,'visual='+(4+i),'rumo',modelo==='raca-'+r.id))
    }else if(aba===2){
       grupo('Luz do dia');
       periodos.forEach((nome,i)=>op(nome,'hora='+i,'sol',Math.abs(horas[i]-hora)<.01));
       dica('A luz muda aos poucos. Ao anoitecer, as lanternas se acendem e os vagalumes aparecem perto da vegetação.')
    }else{
       grupo('Qualidade de imagem');
       op('Alta qualidade','nivel=1','rosa',nivel===1);op('Leve','nivel=0','leme',nivel===0);
       dica('Alta qualidade acrescenta sombras de contato, brilho e folhas ao vento. Leve reduz a resolução e preserva o movimento dos tecidos e os vagalumes.');
       grupo('Comandos');
       dica('WASD ou setas para se mover. Segure Shift para correr e use Espaço para pular. Arraste para girar a câmera e use a roda do mouse para aproximar. Pressione E perto de um morador para conversar.');
       dica('J encadeia os golpes. R executa o golpe forte. Use K para esquivar, Q para manter a guarda e F para mirar em um adversário próximo. Pressione M para abrir ou fechar a carta.')
    }
 }
 function cartografar(d){
    const mapa=document.createElement('canvas');mapa.width=mapa.height=1024;
    const g=mapa.getContext('2d');g.scale(4,4);g.translate(128,128);
    g.fillStyle='#429699';g.fillRect(-128,-128,256,256);
    const neve=/drum|minion/.test(d.id),seco=/alabasta/.test(d.id);
    const s=[...d.id].reduce((n,c)=>Math.imul(n,31)+c.charCodeAt(0)|0,7)>>>0,f=s%71;
    // A mesma linha de costa e os caminhos paramétricos usados para criar o relevo.
    g.beginPath();
    for(let i=0;i<=320;i++){
       const ang=i/320*Math.PI*2;let a,b;
       if(d.id==='east-baratie'){a=-4+52*Math.cos(ang);b=-6+52*Math.sin(ang)}
       else{
         let r=.98;
         for(let j=0;j<5;j++){
           a=-25+r*(90+6*Math.sin(f))*Math.cos(ang);b=-14+r*(87+6*Math.cos(f))*Math.sin(ang);
           r=.99-.043*Math.sin(.078*a+f)*Math.cos(.156*b)-.013*Math.sin(.34*a+.21*b)
         }
       }
       g.lineTo(-a,b)
    }
    g.closePath();g.lineWidth=4.5;g.strokeStyle='#cfdfbc';g.stroke();
    g.fillStyle=neve?'#c6d7de':seco?'#d2a86b':'#8faf73';g.fill();g.clip();
    for(const p of d.obst){
       if(p.w)continue;
       g.fillStyle=p.copa?(neve?'#789690':'#477859'):'#8d8e79';
       g.beginPath();g.arc(-p.x,p.z,p.copa?p.copa*.38:p.r||.5,0,Math.PI*2);g.fill()
    }
    g.strokeStyle='#f1d7a3';g.lineWidth=3.3;g.lineCap='round';
    for(let i=0;i<4;i++){
       g.beginPath();
       for(let t=i===2?0:-122;t<(i===3?-4:95);t++){
          if(i===0)g.lineTo(-2.4*Math.sin(t*.106),t);
          if(i===1)g.lineTo(-t,4*Math.sin(t*.11));
          if(i===2)g.lineTo(-t,22-.8*Math.sin(.3*t));
          if(i===3)g.lineTo(35+3*Math.sin(t*.17),t)
       }
       g.stroke()
    }
    for(const p of d.obst){
       if(!p.w)continue;g.fillStyle='#976557';g.strokeStyle='#ffebba';g.lineWidth=.35;
       g.fillRect(-p.x-p.w,p.z-p.d,2*p.w,2*p.d);g.strokeRect(-p.x-p.w,p.z-p.d,2*p.w,2*p.d)
    }
    return mapa
 }
 function mini(x,z,yaw,rumo,marcos){
    const g=$('#miniMare').getContext('2d'),rad=Math.PI/180;
    g.setTransform(1,0,0,1,160,160);g.fillStyle='#429699';g.fillRect(-160,-160,320,320);
    g.drawImage(fundo,432-x*4,432+z*4,160,160,-160,-160,320,320);
    const selo=(p,c,t,fixo)=>{
       let dx=(x-p.x)*8,dy=(p.z-z)*8;
       const r=Math.hypot(dx,dy);if(r>140&&!fixo)return;
       if(r>140){dx*=140/r;dy*=140/r}
       g.save();g.translate(dx,dy);g.rotate(Math.PI/4);
       g.fillStyle=c;g.strokeStyle='#203c47';g.lineWidth=3;g.fillRect(-t,-t,t*2,t*2);g.strokeRect(-t,-t,t*2,t*2);g.restore()
    };
    for(const p of local.habitantes)selo(p,'#fffce1',5,false);
    let proximo=-1,menor=Infinity;
    local.pontos.forEach((p,i)=>{
       if(marcos&(1<<i))return;
       const d=Math.hypot(p.x-x,p.z-z);if(d<menor){proximo=i;menor=d}
    });
    if(proximo>=0)selo(local.pontos[proximo],'#ffca51',9,true);
    const guia=proximo>=0?local.pontos[proximo]:{nome:local.chefe,x:0,z:-47};
    if(proximo<0)selo(guia,'#ff7762',9,true);
    $('.meta span').textContent=guia.nome;
    $('.meta b').textContent=Math.round(Math.hypot(guia.x-x,guia.z-z))+' m';
    g.save();g.rotate(rad*(yaw-180));g.beginPath();g.moveTo(0,0);g.lineTo(-49,-92);g.lineTo(49,-92);g.closePath();
    const clara=g.createLinearGradient(0,0,0,-93);clara.addColorStop(0,'#fffce7db');clara.addColorStop(1,'#fcf9ac00');g.fillStyle=clara;g.fill();g.restore();
    g.save();g.rotate(rad*(rumo-180));g.beginPath();g.moveTo(0,-26);g.lineTo(17,20);g.lineTo(0,11);g.lineTo(-17,20);g.closePath();
    g.lineJoin='round';g.lineWidth=9;g.strokeStyle='#123b46';g.stroke();g.lineWidth=4;g.strokeStyle='white';g.stroke();g.fillStyle='#33f9f3';g.fill();g.restore()
 }
 function quadro(x,z,yaw,hp,energia,pontos,menu,toque,h,n,alvo,px,py,vida,perigo,tipo,aviso,c,rumo,retrato){
    const mudou=h!==hora||n!==nivel||capa!==c;
    hora=h;nivel=n;capa=c;
    painel.classList.toggle('toque',!!toque);
    if(painel.classList.contains('retrato')!==!!retrato)painel.classList.toggle('retrato',!!retrato);
    if(menu||!retrato)painel.classList.remove('limpo');
    if(aberto!==!!menu){
       aberto=!!menu;$('#campoUI').hidden=aberto;$('#carta').hidden=!aberto;
       if(aberto)escolher(aba);else{aba=0;document.getElementById('mar').focus()}
    }else if(aberto&&mudou)escolher(aba);
    if(aberto||retrato)return;
    const assinatura=[x.toFixed(2),z.toFixed(2),Math.round(yaw),Math.round(rumo),pontos].join('/');
    if(assinatura!==ultimos){ultimos=assinatura;mini(x,z,yaw,rumo,pontos);$('#brujula').title=numPontos(pontos)+'/3 marcos';}
    const barra=(s,v)=>$(s).style.transform='scaleX('+Math.max(0,Math.min(1,v))+')';
    barra('.trilho i',hp/100);barra('.folego i',energia/100);
    $('.nome span:last-child').textContent=Math.max(0,Math.ceil(hp))+' / 100';
    const rotulo=$('#proximo');
    rotulo.hidden=!alvo||px<.04||px>.96||py<.05||py>1;
    if(!rotulo.hidden){
       rotulo.style.left=px*100+'%';rotulo.style.top=py*100+'%';rotulo.classList.toggle('perigo',!!perigo);
       $('#proximo button').textContent=perigo?'Esquive!':alvo[0].toUpperCase()+alvo.slice(1)+(tipo===1?(toque?'  ·  Falar':'  ·  E'):'');
       $('#proximo i').hidden=tipo!==2;barra('#proximo i',vida)
    }
    const msg=$('#mensagemMare');msg.hidden=!aviso;msg.textContent=aviso;
 }
 let defender=false;
 window.addEventListener('keydown',e=>{
    if(!aberto&&!painel.hidden&&painel.classList.contains('retrato')&&e.code==='KeyH'&&!e.repeat&&!e.ctrlKey&&!e.metaKey&&!e.altKey)
       painel.classList.toggle('limpo')
 });
 painel.addEventListener('click',e=>{
    const b=e.target.closest('[data-cmd]');if(!b)return;
    const cmd=b.dataset.cmd;
    if(cmd.startsWith('aba=')){
       aba=Number(cmd.slice(4));
       if(aberto)escolher(aba);else ordem('menu')
    }else if(cmd!=='guarda')ordem(cmd);
    b.blur()
 });
 painel.addEventListener('pointerdown',e=>{
    const b=e.target.closest('[data-cmd="guarda"]');if(!b)return;
    defender=true;b.setPointerCapture(e.pointerId);b.classList.add('usado');ordem('guarda')
 });
 function soltar(){
    if(defender){defender=false;ordem('soltar');$('[data-cmd="guarda"]')?.classList.remove('usado')}
 }
 for(const nome of ['pointerup','pointercancel','blur'])window.addEventListener(nome,soltar);
 function dano(x,y,pontos,tipo){
    const n=document.createElement('div');
    n.className='danoMare tipo'+tipo;
    n.style.left=100*x+'%';n.style.top=100*y+'%';
    n.textContent=tipo===2?'Bloqueio  −'+pontos:tipo===3?'−'+pontos:String(pontos);
    $('#campoUI').append(n);
    setTimeout(()=>n.remove(),820)
 }
 window.MareUI={abrir,quadro,dano,fechar(){painel.hidden=true;aberto=false;defender=false}};
})();
