// A galeria usa apenas as capturas da compilação. Bloqueia qualquer origem externa.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 const chrome=process.env.CHROME_BIN||'/usr/bin/google-chrome';
 const browser=await chromium.launch({headless:true,...(fs.existsSync(chrome)?{executablePath:chrome}:{})});
 try{
   const pagina=await browser.newPage({viewport:{width:1240,height:860}});
   const publicada=process.env.PAGES==='publicado';
   const url=publicada?'https://isaquearruda-cyber.github.io/onepieceancientcursed/':'http://127.0.0.1:'+(process.env.PORTA_UNITY||8790)+'/';
   const erros=[];
   await pagina.route('**/*',r=>r.request().url().startsWith(url)?r.continue():r.abort());
   pagina.on('pageerror',e=>erros.push(e.message));
   await pagina.goto(url+(publicada?'previas/unity/':'previas/')+'Comparar.html');
   for(const id of ['kael','east-foosha','noite','paraiso-drum']){
      await pagina.click('[data-ilha="'+id+'"]');
      const imagens=await pagina.evaluate(async()=>{
        await Promise.all([...document.images].map(i=>i.decode()));
        return [...document.images].map(i=>[i.naturalWidth,i.naturalHeight])
      });
      assert.deepEqual(imagens,[[1040,680],[1040,680]]);
      const slider=pagina.locator('input');
      await slider.focus();await pagina.keyboard.press('End');
      assert.equal(await slider.inputValue(),'100');
      const recorte=await pagina.locator('#depois').evaluate(n=>getComputedStyle(n).clipPath);
      assert(recorte.includes('100%'));
      await pagina.keyboard.press('Home');
      await slider.evaluate(n=>{n.value='44';n.dispatchEvent(new Event('input'))});
      const alvo=new URL(await pagina.getByRole('link',{name:/Jogar na ilha/}).getAttribute('href'));
      assert.equal(alvo.origin+alvo.pathname,url+(publicada?'unity/':''));
      if(id==='kael')assert.equal(alvo.searchParams.get('retrato'),'1');
      else assert.equal(alvo.searchParams.get(id==='noite'?'hora':'ilha'),id);
   }
   const gravacao=await pagina.evaluate(async()=>{
      const video=document.createElement('video');
      video.muted=true;video.playsInline=true;video.preload='auto';
      video.src=document.querySelector('a[href$=".mp4"]').href;
      document.body.append(video);
      await video.play();
      await new Promise(resolve=>video.requestVideoFrameCallback(resolve));
      return [video.videoWidth,video.videoHeight,video.duration]
   });
   assert(gravacao[0]===1280&&gravacao[1]===720&&gravacao[2]>10);
   console.log('Reprodução da gravação',gravacao);
   assert.deepEqual(erros,[]);
   console.log('Comparação interativa de Foosha e Drum validada.');
 } finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
