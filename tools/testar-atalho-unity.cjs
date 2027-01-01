// Teste isolado da campanha no caminho oficial, sem acesso a contas ou chamadas ao banco.
const {chromium}=require('playwright'),fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
(async()=>{
 const publicado=process.env.PAGES==='publicado',raiz=(publicado?'https://isaquearruda-cyber.github.io':'https://rpg.test')+'/onepieceancientcursed/';
 const chrome=process.env.CHROME_BIN||'/usr/bin/google-chrome';
 const browser=await chromium.launch({headless:true,...(fs.existsSync(chrome)?{executablePath:chrome}:{}),args:['--disable-dev-shm-usage','--use-gl=angle',...(process.env.RENDER_CPU?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--use-angle=gl','--enable-gpu'])]});
 const erros=[],portos=[];
 const p=await browser.newPage({viewport:process.env.CELULAR?{width:420,height:810}:{width:1200,height:754},serviceWorkers:'block'});
 p.setDefaultTimeout(publicado?105000:40000);
 p.on('console',m=>{if(/Exception|Unity ·|shader error|abort\(|error CS|RangeError|InvalidOperation/i.test(m.text())){console.error(m.text().slice(0,600));erros.push(m.text().slice(0,120))}});
 p.on('pageerror',e=>{erros.push(e.message);console.error(e.stack?.slice(0,500))});
 p.on('response',r=>{if(/\.mare$|Web\.(wasm|data)|lobby\.html|ilha\.html/.test(r.url()))console.log(r.status(),r.url().slice(raiz.length));if(r.url().includes('/Ilhas/')&&r.ok())portos.push(r.url())});
 const capturar=async nome=>{if(process.env.PREVIAS){fs.mkdirSync(process.env.PREVIAS,{recursive:true});await p.screenshot({path:path.join(process.env.PREVIAS,nome+'.png')})}};
 try{
   await p.route('**/*',r=>{
      const req=r.request(),url=new URL(req.url());
      if(!url.href.startsWith(raiz)||!['GET','HEAD'].includes(req.method())||/\.(mp3|mp4|ogg|webm)$/i.test(url.pathname))return r.abort();
      if(publicado)return r.continue();
      const f=path.resolve(decodeURIComponent(url.pathname.slice(new URL(raiz).pathname.length))||'index.html');
      if(!f.startsWith(process.cwd()+'/')||!fs.existsSync(f))return r.fulfill({status:404,body:''});
      return r.fulfill({path:fs.statSync(f).isDirectory()?path.join(f,'index.html'):f,...(f.endsWith('.wasm')?{contentType:'application/wasm'}:{})})
   });
   await p.addInitScript(()=>{
     if(localStorage.ultimoPersonagem)return;
     localStorage.ultimoPersonagem=JSON.stringify({nome:'Teste',raca:'Humano',profissao:'Ferreiro'});
     localStorage.onda_grafico='2';localStorage.costaSom='0';
     localStorage.era_Teste=JSON.stringify({feitos:[],notoriedade:0,dominios:{},ultima:'east-foosha'});
     localStorage.inventario_Teste=JSON.stringify([{id:123,nome:'Katana da aurora',equipado:'arma',tipo:'armamentos'}]);
     localStorage.aventura_Teste=JSON.stringify({tutorial:true,costa:{ref:'east-foosha',x:-8.6,z:8.1,eixo:0},recursos:{'Minério':3},modelo:{porte:1,roupa:'#0a6365',penteado:0}})
   });
   const abrir=url=>p.goto(raiz+url,{waitUntil:'domcontentloaded'});
   const fechar=()=>p.evaluate(()=>document.querySelectorAll('dialog[open]').forEach(el=>el.close()));
   const pronto=async()=>{
      await p.waitForSelector('#paisagem[data-pronto=sim] #jogo[data-motor=unity]');
      await p.waitForTimeout(2700);await fechar();
      assert.equal(await p.evaluate(()=>document.querySelector('#falha').hidden),true)
   };
   await abrir('');
   assert.match(await p.locator('.selo-rpg').innerText(),/unity/i);
   if(!process.env.SO_ILHA){
      await abrir('lobby.html');
      await p.waitForSelector('#porto-unity[data-motor=unity]');
      await fechar();await p.waitForTimeout(850);
      await capturar('porto');
      await p.locator('#modelo-porto .girar button').nth(1).click();
      await p.waitForTimeout(820);await capturar('retrato');
      assert.equal(await p.getByText(/Unity · prévia/).count(),0);
      await p.click('#botao-iniciar');
   }else await abrir('ilha.html');
   await p.waitForURL(raiz+'ilha.html*');await pronto();await capturar('ilha');
   const pos=()=>p.evaluate(()=>Array.from(new Float32Array(MareOficial.dados(0).buffer).slice(3,6)));
   assert.ok(Math.abs((await pos())[0]+8.6)<.1);
   await p.keyboard.press('e');await p.waitForSelector('body.dentro #recinto');await p.waitForTimeout(820);await capturar('interior');
   await p.keyboard.down('w');
   await p.waitForFunction(()=>!document.getElementById('usar').hidden&&document.getElementById('usar').textContent.includes('taberneira'),null,{timeout:7500});
   await p.keyboard.up('w');await p.keyboard.press('e');
   await p.click('[data-op=crise]');await p.click('[data-op="vila/abrigo"]');
   assert.equal(await p.evaluate(()=>Expedicao.registro('east-foosha').destino),'abrigo');
   await p.keyboard.press('Escape');await p.waitForSelector('body:not(.dentro) #jogo');
   await p.waitForTimeout(750);
   const antes=await pos();
   await p.keyboard.down('s');await p.waitForTimeout(730);await p.keyboard.up('s');await p.waitForTimeout(480);
   const depois=await pos();
   console.log('Movimento',antes,depois);
   assert.ok(Math.hypot(depois[0]-antes[0],depois[2]-antes[2])>.4);
   await p.keyboard.press('j');await p.waitForTimeout(190);await capturar('combate');
   await p.waitForTimeout(450);await p.reload({waitUntil:'domcontentloaded'});await pronto();
   const salvo=await p.evaluate(()=>Bordo.estado().costa),carregado=await pos();
   assert.ok(Math.abs(carregado[0]-salvo.x)<.1&&Math.abs(carregado[2]-salvo.z)<.1);
   assert.ok(Math.hypot(salvo.x-antes[0],salvo.z-antes[2])>.4);
   assert.equal(await p.evaluate(()=>Era.inventario()[0].equipado),'arma');
   assert.equal(await p.evaluate(()=>Expedicao.registro('east-foosha').destino),'abrigo');
   assert.ok(portos.length>=2);assert.deepEqual(erros,[]);
   await p.evaluate(()=>{localStorage.embarque_Teste=JSON.stringify({fim:Date.now()+60000,destino:'paraiso-drum'})});
   await p.route('**/navio.html',r=>r.fulfill({contentType:'text/html',body:'Travessia'}));
   const visitas=portos.length;
   await abrir('ilha.html').catch(e=>{if(!e.message.includes('ERR_ABORTED'))throw e});
   await p.waitForURL(raiz+'navio.html');assert.equal(portos.length,visitas);
   console.log('Unity no porto e na ilha, taberna, missão, movimento, equipamento, retorno salvo e bloqueio de viagem OK')
 }catch(e){
   console.error(p.url(),await p.evaluate(()=>[document.body.dataset.motor,document.querySelector('#falha:not([hidden]),.carregar-porto,#chegando')?.textContent,document.querySelector('dialog[open]')?.id]).catch(()=>null));
   await capturar('falha').catch(()=>{});throw e
 }finally{await browser.close()}
})().catch(e=>{console.error(e.message,e.stack?.slice(0,330));process.exitCode=1})
