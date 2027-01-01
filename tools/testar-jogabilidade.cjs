// Rodar na raiz do projeto. Usa uma origem interceptada e uma ficha efêmera.
const {chromium}=require('playwright');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const chrome=process.env.CHROME_BIN||'/usr/bin/google-chrome';
 const browser=await chromium.launch({headless:true,...(fs.existsSync(chrome)?{executablePath:chrome}:{}),args:['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
 try{
   const p=await browser.newPage({viewport:{width:1160,height:740},reducedMotion:'reduce',serviceWorkers:'block'});
   p.setDefaultTimeout(22000);
   const errors=[];
   p.on('console',msg=>{
     if(msg.type()==='error'&&/shader|WebGLProgram|GLSL/i.test(msg.text())){
       console.error(msg.text().slice(0,1100));errors.push('Falha de shader')
     }
   });
   p.on('pageerror',e=>{console.error(e.message,e.stack?.slice(0,240));errors.push(e.message)});
   await p.route('**/*',r=>{
     const url=new URL(r.request().url()),f=path.resolve('.'+decodeURIComponent(url.pathname));
     if(url.host!=='rpg.test'||!f.startsWith(process.cwd()+path.sep)||!fs.existsSync(f)||!fs.statSync(f).isFile())return r.abort();
     // Observar as coordenadas na versão de teste para esperar cada movimento.
     if(url.pathname==='/regioes.js')return r.fulfill({
        contentType:'application/javascript',
        body:fs.readFileSync(f,'utf8')+'\nconst montarMoradores=Regioes.moradores; Regioes.moradores=(...a)=>window.moradoresTeste=montarMoradores(...a);'
     });
     if(url.pathname==='/mergulho.js')return r.fulfill({
        contentType:'application/javascript',
        body:fs.readFileSync(f,'utf8').replace('function desenhar(){','function desenhar(){window.nadador={x:p.x,y:p.y};')
     });
     return r.fulfill({path:f})
   });
   const abrir=pg=>p.goto('https://rpg.test/'+pg,{waitUntil:'domcontentloaded'});
   const ver=async nome=>{if(process.env.PREVIAS)await p.screenshot({path:path.join(process.env.PREVIAS,nome+'.png')})};
   await p.addInitScript(()=>{
     if(sessionStorage.inicio){
       const v=JSON.parse(localStorage.aventura_Teste);
       v.costa=JSON.parse(sessionStorage.inicio);sessionStorage.removeItem('inicio');
       localStorage.aventura_Teste=JSON.stringify(v)
     }
     if(localStorage.ultimoPersonagem)return;
     localStorage.ultimoPersonagem=JSON.stringify({nome:'Teste',raca:'Humano',profissao:'Ferreiro'});
     localStorage.onda_grafico=0;localStorage.costaSom='0';
     localStorage.era_Teste=JSON.stringify({feitos:[],notoriedade:0,dominios:{},ultima:'east-foosha'});
     localStorage.aventura_Teste=JSON.stringify({costa:{ref:'east-foosha',x:-8.6,z:8.1,eixo:0},recursos:{'Minério':3}})
   });
   const pronto=async()=>{await p.waitForSelector('#paisagem[data-pronto=sim]');await p.waitForTimeout(2100)};
   if(process.argv[2]==='mare'){
      await abrir('lobby.html');
      p.setDefaultTimeout(40000);
      await p.waitForSelector('#porto-unity[data-motor=unity]',{state:'attached'});
      await p.evaluate(()=>{
        document.querySelectorAll('dialog[open]').forEach(d=>d.close());
        document.querySelector('#abrir-editor').click()
      });
      await p.waitForSelector('#editor-porto canvas');
      await p.getByRole('button',{name:'Atlas',exact:true}).click();
      await p.getByRole('button',{name:'Rosto',exact:true}).click();
      await p.selectOption('#camarim [name=barba]','4');
      await p.selectOption('#camarim [name=penteado]','2');
      await p.waitForTimeout(600);await ver('mare-editor');
      await p.click('#salvar-modelo');
      assert.equal(await p.evaluate(()=>Bordo.estado().modelo?.barba),4);
      await p.reload({waitUntil:'domcontentloaded'});
      assert.deepEqual(await p.evaluate(()=>{
         const m=Estaleiro.aparencia();return [m.porte,m.penteado,m.barba,Linhagens.atual().id]
      }),[2,2,4,'humano']);
      await p.evaluate(()=>{
        document.querySelectorAll('dialog[open]').forEach(d=>d.close());
        document.querySelector('[data-palco=bando]').click()
      });
      await p.waitForSelector('#palco-vivo canvas');await p.waitForTimeout(1000);await ver('mare-conves');
      console.log('Visual salvo e preservado no lobby e no convés.');
      await abrir('loja.html');
      assert.equal(await p.locator('#mercadorias [data-ver]').count(),84);
      await p.click('[aria-label="Inspecionar Tridente em 3D"]');
      await p.waitForSelector('#relicario[open] canvas');await ver('tridente');
      await p.evaluate(()=>{
        localStorage.inventario_Teste=JSON.stringify([
           {nome:'Armadura de placas',tipo:'vestimentas',equipado:'arma',id:'a',quantidade:1},
           {nome:'Tridente',tipo:'armamentos',id:'b',quantidade:1},
           {nome:'Diadema solar',tipo:'equipamentos',id:'c',quantidade:1},
           {nome:'Bússola polar',tipo:'navegacao',id:'d',quantidade:1}
        ])
      });
      await abrir('inventario.html');await p.waitForSelector('#provador canvas');
      for(const id of ['b','c','d']){
         await p.click('.slot-jogo[data-id="'+id+'"]');
         await p.click('[data-detalhe-equipar="'+id+'"]')
      }
      await p.reload();await p.waitForSelector('#provador canvas');await ver('equipado');
      const itens=await p.evaluate(()=>{
        const modelo=Equipagem.compartilhar(Estaleiro.aparencia(),Era.inventario());
        return Equipagem.observar(modelo).map(i=>[i.nome,i.equipado]).sort()
      });
      assert.deepEqual(itens,[['Armadura de placas','roupa'],['Tridente','arma'],['Diadema solar','acessorio'],['Bússola polar','naval']].sort());
      console.log('Armazém, inspeção 3D, troca de equipamento, recarga e visual compartilhado passaram.');
   }else if(process.argv[2]==='naval'){
      await abrir('mundo.html');await p.waitForSelector('#cartinha');
      await p.waitForFunction(()=>typeof locaisGrupo!=='undefined'&&locaisGrupo?.getChildren().length===156);
      const navegar=ref=>p.evaluate(ref=>{
         const item=locaisGrupo.getChildren().find(n=>n.ilha===ref&&n.indice===1);
         player.body.reset(item.x,item.y)
      },ref);
      await navegar('east-foosha');
      await p.waitForSelector('#atracar[href="ilha.html?marco=1"]');
      await navegar('east-shells');
      await p.waitForSelector('#atracar[href="navio.html?para=east-shells&marco=1"]');
      assert.equal(await p.evaluate(()=>estadoMundo.fame),0);
      await p.keyboard.down('d');
      await p.waitForSelector('#enfrentar:visible');await p.keyboard.up('d');
      await p.click('#enfrentar');await p.waitForSelector('#duelo-navio');
      await p.waitForFunction(()=>document.querySelector('#duelo-navio span')?.textContent.includes('vermelho'));
      await ver('naval');
      await p.keyboard.press('k');await p.keyboard.down('j');
      await p.waitForFunction(()=>document.querySelector('#duelo-navio footer button:nth-child(2)')?.disabled===false);
      await p.keyboard.press('l');
      await p.waitForSelector('#duelo-navio',{state:'detached'});await p.keyboard.up('j');
      await p.waitForFunction(()=>Bordo.estado().vitoriasNavais===1);
      assert.equal(await p.evaluate(()=>estadoMundo.battles),1);
      console.log('Mapa, rotas sem teleporte, esquiva, disparo, salva e recompensa naval passaram.')
   }else if(process.argv[2]==='mar'){
      await abrir('mundo.html');await p.click('#cartinha');
      const saldo=await p.evaluate(()=>Bordo.estado().materia);
      await p.click('[data-mar=gruta]');await p.waitForSelector('.oceano-fundo canvas');
      await p.keyboard.press('Escape');await p.waitForSelector('.oceano-fundo',{state:'detached'});
      assert.equal(await p.evaluate(()=>Bordo.estado().materia),saldo);
      await p.click('[data-mar=gruta]');
      const c=p.locator('.oceano-fundo canvas');await c.waitFor();
      const r=await c.boundingBox();
      const apontar=(x,y)=>p.mouse.move(r.x+x*r.width/720,r.y+y*r.height/480);
      const nadar=async(x,y)=>{
         await apontar(x,y);
         await p.waitForFunction(([x,y])=>Math.hypot(window.nadador.x-x,window.nadador.y-y)<17,[x,y])
      };
      await apontar(377,205);await p.mouse.down();await nadar(377,205);
      await ver('mergulho');
      await nadar(216,229);await nadar(216,398);
      await apontar(564,413);
      await p.waitForFunction(()=>document.querySelector('.oceano-fundo span')?.textContent.includes('Volte ao barco'));
      await nadar(215,394);await nadar(215,223);
      await nadar(377,215);await apontar(377,56);
      await p.waitForSelector('.oceano-fundo',{state:'detached'});await p.mouse.up();
      assert.match(await p.locator('#eco').textContent(),/Tesouro encontrado/);
      assert.equal(await p.evaluate(()=>Bordo.estado().materia),saldo+2);
      await p.click('[data-mar=gruta]');
      assert.match(await p.locator('#eco').textContent(),/Aguarde/);
      await p.evaluate(()=>Bordo.mudar({proximaPesca:0}));
      await p.click('[data-mar=gruta]');
      assert.match(await p.locator('#eco').textContent(),/já visitou/);
      console.log('Mergulho, cancelamento, resgate e bloqueio de prêmio repetido passaram.')
   }else{
   await abrir('ilha.html');await pronto();
   await p.keyboard.press('e');await p.waitForSelector('body.dentro #recinto');await p.waitForTimeout(550);
   await ver('interior');
   await p.keyboard.down('w');
   await p.waitForFunction(()=>!document.getElementById('usar').hidden&&document.getElementById('usar').textContent.includes('taberneira'));
   await p.keyboard.up('w');await p.keyboard.press('e');
   await p.click('[data-op=crise]');await p.click('[data-op="vila/abrigo"]');
   assert.equal(await p.evaluate(()=>Expedicao.registro('east-foosha').destino),'abrigo');
   await p.keyboard.press('Escape');await p.waitForSelector('body:not(.dentro) #jogo');await p.waitForTimeout(650);
   await ver('porta');await p.keyboard.press('m');await p.click('[data-op=rumo]');
   assert.match(await p.locator('#destino').textContent(),/Campo dos moinhos/);
   console.log('Entrada, balcão, decisão, saída e orientação no mapa passaram.');
   await p.evaluate(()=>{
      const m=moradoresTeste.find(a=>a.i===0);
      sessionStorage.inicio=JSON.stringify({ref:'east-foosha',x:m.x,z:m.z+1,eixo:0})
   });
   await abrir('ilha.html');await pronto();
   await p.waitForFunction(()=>document.querySelector('#usar').textContent==='Moleiro');
   await p.keyboard.press('e');await p.click('[data-op="marcar/rota0"]');
   assert.match(await p.locator('#destino').textContent(),/Campo dos moinhos/);
   console.log('Conversa com morador e indicação do caminho passaram.');
   // Salva na terceira parada depois de descobrir as duas primeiras.
   await p.evaluate(()=>{
      const ref='east-foosha',t=CostaArte.criar(new THREE.Scene(),new THREE.PerspectiveCamera(),{shadowMap:{}},ref,0);
      const {x,z}=t.marcos[2];
      Expedicao.descobrir(ref,0);Expedicao.descobrir(ref,1);
      sessionStorage.inicio=JSON.stringify({ref,x,z,eixo:0})
   });
   await abrir('ilha.html?explorar');await pronto();
   assert.equal(await p.evaluate(()=>Expedicao.registro('east-foosha').visitados.length),3);
   await p.keyboard.press('e');await p.click('[data-op=camara]');
   await p.waitForSelector('body.dentro #recinto');await p.waitForTimeout(500);await ver('camara');
   const rumo=await p.locator('#recinto span').textContent();
   const dir=rumo.includes('→')?'d':'a';
   await p.keyboard.down(dir);await p.waitForFunction(()=>document.querySelector('#recinto span').textContent.includes('2/3'));
   await p.keyboard.up(dir);await p.keyboard.press('Escape');await p.waitForSelector('body:not(.dentro) #jogo');
   console.log('Três marcos e ativação do primeiro selo a pé passaram.');
   await p.evaluate(()=>{
      sessionStorage.inicio=JSON.stringify({ref:'east-foosha',x:0,z:-44.1,eixo:0})
   });
   await abrir('ilha.html');await pronto();await p.waitForSelector('#alvo:not([hidden])');
   await p.keyboard.press('f');await p.keyboard.down('j');await p.waitForTimeout(1640);await p.keyboard.up('j');
   await p.waitForTimeout(350);
   for(let i=0;i<4;i++){await p.keyboard.press(i%2?'r':'j');await p.waitForTimeout(810)}
   console.log('Combate',await p.locator('#alvo').textContent(),await p.locator('#carga').textContent());
   await ver('luta');
   assert.equal(await p.locator('#placas .hostil:visible').filter({hasText:'Faroleiro'}).count(),0);
   assert.ok(parseFloat(await p.locator('#alvo meter').getAttribute('value'))<100);
   await abrir('aventuras.html#oficio');
   await p.click('[data-vida=forja]');await p.waitForSelector('dialog.pericia[open]');
   await p.keyboard.press('Escape');await p.waitForSelector('dialog.pericia',{state:'detached'});
   assert.equal(await p.evaluate(()=>Bordo.estado().recursos['Minério']),3);
   await p.click('[data-vida=forja]');
   await p.evaluate(()=>new Promise(resolve=>{
      function acompanhar(){
         const janela=document.querySelector('dialog.pericia[open]');
         if(!janela)return resolve();
         const meta=janela.querySelector('i').getBoundingClientRect();
         const x=janela.querySelector('b').getBoundingClientRect().x;
         if(x>meta.left&&x<meta.right)janela.querySelector('button').click();
         requestAnimationFrame(acompanhar)
      }
      acompanhar()
   }));
   await p.waitForFunction(()=>Bordo.estado().recursos['Minério']===1);
   console.log('Forja descontou minério apenas após concluir o desafio.');
   await abrir('navio.html');await p.click('[data-palco=navio]');
   await p.waitForSelector('#palco-vivo canvas');await p.keyboard.down('w');
   await p.waitForFunction(()=>document.querySelector('[data-ir]').textContent.includes('Pesca'));
   await p.keyboard.up('w');await p.keyboard.press('e');
   await p.waitForSelector('#turno[open]');
   assert.match(await p.locator('#tarefa-turno').textContent(),/Pesca/);
   await p.keyboard.press('Escape');await p.waitForSelector('#palco-vivo[open]');await ver('conves');
   await p.click('#palco-vivo [data-sair]');await p.waitForSelector('#palco-vivo',{state:'detached'});
   await p.click('[data-palco=defesa]');await p.waitForSelector('#palco-vivo [data-luta=golpe]');
   await p.waitForTimeout(1900);await p.keyboard.press('k');await p.keyboard.press('j');await ver('defesa');
   console.log('Convés, pesca e abertura da defesa passaram.');
   await p.evaluate(()=>{
     const inicio=Date.now();
     Bordo.salvar({origem:'east-foosha',alvo:'east-shells',nivel:0,horas:1,inicio:new Date(inicio).toISOString(),fim:new Date(inicio+3600000).toISOString(),casco:100})
   });
   await abrir('ilha.html?explorar').catch(e=>{if(!e.message.includes('ERR_ABORTED'))throw e});
   await p.waitForURL('**/navio.html');assert.match(await p.locator('#estado-rota').textContent(),/alto-mar/);
   await p.evaluate(()=>Bordo.salvar(null));
   await abrir('governo.html#tripulacoes');
   await p.setViewportSize({width:390,height:844});
   // Dublê da API apenas para verificar o painel. As operações SQL têm testes separados.
   await p.evaluate(()=>{
      Onda.pedir=async(acao,args)=>{
         if(acao==='criar'&&args.nome==='Brisa')return {
            eu:9,cargo:'Capitão',grupo:{id:321,nome:args.nome,cofre:0,nivel:0},
            membros:[{id:9,nome:'Aventureiro',cargo:'Capitão',doado:0,recebido:0}],saldo:120
         };
         return {eu:9,saldo:120}
      };
      Tripulacoes.montar(document.getElementById('atual'),()=>{})
   });
   await p.fill('input[name=nome]','Brisa');
   await p.click('button[value=criar]');
   await p.waitForSelector('[value=convidar]');
   assert.match(await p.locator('#atual').textContent(),/Brisa/);
   await ver('tripulacao');
   assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
   console.log('Bloqueio durante a viagem e tela da tripulação no celular passaram.');
   }
   assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
