// Simula o menu local e o subdiretório do Pages sem usar uma conta do RPG.
const {chromium}=require('playwright'),assert=require('node:assert/strict'),fs=require('node:fs');
(async()=>{
 const chrome=process.env.CHROME_BIN||'/usr/bin/google-chrome';
 const browser=await chromium.launch({headless:true,...(fs.existsSync(chrome)?{executablePath:chrome}:{})});
 try{
   const html=fs.readFileSync('lobby.html','utf8').replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'').replace(/<link\b[^>]+>/gi,'');
   const pagina=await browser.newPage({reducedMotion:'reduce',serviceWorkers:'block'});
   const erros=[];
   pagina.on('pageerror',e=>erros.push(e.message));
   let chamadas=0,disponivel=true;
   await pagina.route('**/*',r=>{
      const req=r.request(),url=new URL(req.url());
      if(url.pathname.endsWith('/lobby.html'))return r.fulfill({contentType:'text/html',body:html});
      const destino=url.hostname==='rpg.test'?'/onepieceancientcursed/unity/':'/UnityMare/Builds/Web/';
      if(url.pathname===destino+'Build/Web.loader.js'&&req.method()==='HEAD'){
        chamadas++;return r.fulfill({contentType:disponivel?'text/javascript':'text/html',body:''})
      }
      if(url.pathname===destino)return r.fulfill({contentType:'text/html',body:'Prévia'});
      return r.abort()
   });
   for(const [host,emViagem,ativo] of [['rpg.test',true,true],['127.0.0.1',true,true],['rpg.test',false,false],['rpg.test',false,true],['127.0.0.1',false,true]]){
      disponivel=ativo;
      const site=host==='rpg.test',base=site?'https://rpg.test/onepieceancientcursed/':'http://127.0.0.1/';
      const antes=chamadas;
      await pagina.goto(base+'lobby.html');
      await pagina.evaluate(viagem=>{
         window.Era={nome:'Teste',diario:()=>({ultima:'paraiso-drum'})};
         window.Linhagens={atual:()=>({id:'mink'})};
         window.Bordo={ler:()=>viagem};
         localStorage.onda_grafico='0';
         document.getElementById('rotas').showModal()
      },emViagem);
      const carregamento=emViagem?null:pagina.waitForResponse(r=>r.url().endsWith('/Build/Web.loader.js'),{timeout:6000});
      await pagina.addScriptTag({path:'lobby.js'});
      if(carregamento)await carregamento;
      const atalho=pagina.getByText(/Explorar em Unity/);
      if(emViagem||!ativo){
         assert.equal(await atalho.count(),0);assert.equal(chamadas-antes,emViagem?0:1);continue
      }
      await atalho.click({timeout:6000});
      const caminho=site?'unity/':'UnityMare/Builds/Web/';
      await pagina.waitForURL('**/'+caminho+'?**',{timeout:6000});
      assert.equal(pagina.url(),base+caminho+'?ilha=paraiso-drum&raca=mink&leve=1');
   }
   assert.equal(chamadas,3);
   assert.deepEqual(erros,[]);
   console.log('Atalho validado no Pages e no servidor local, incluindo viagens e compilação indisponível.');
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
