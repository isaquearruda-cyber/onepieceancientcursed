// Por padrão usa o servidor local. PAGES=simulado usa os arquivos do disco
// no caminho público. PAGES=publicado verifica exclusivamente o Pages do RPG.
const {chromium}=require('playwright'),fs=require('node:fs'),assert=require('node:assert/strict');
(async()=>{
 if(process.env.PREVIAS)fs.mkdirSync(process.env.PREVIAS,{recursive:true});
 const chrome=process.env.CHROME_BIN||'/usr/bin/google-chrome';
 const browser=await chromium.launch({headless:true,...(fs.existsSync(chrome)?{executablePath:chrome}:{}),args:['--disable-dev-shm-usage','--use-gl=angle',...(process.env.RENDER_CPU?['--use-angle=swiftshader','--enable-unsafe-swiftshader']:['--use-angle=gl','--enable-gpu'])]});
 const erros=[];
 try{
    const viewport=process.env.CELULAR?{width:844,height:390}:process.env.FULLHD?{width:1600,height:900}:process.env.VIDEO?{width:1280,height:720}:{width:1040,height:680};
    const pagina=await browser.newPage({viewport,hasTouch:!!process.env.CELULAR,serviceWorkers:'block',
        ...(process.env.VIDEO?{recordVideo:{dir:process.env.VIDEO,size:viewport}}:{})});
    const gravando=Date.now();
    const marcar=tag=>{if(process.env.VIDEO)console.log('Cena',tag,((Date.now()-gravando)/1000).toFixed(2))};
    const pages=process.env.PAGES,raiz=pages?'https://isaquearruda-cyber.github.io/onepieceancientcursed/':'http://127.0.0.1:'+(process.env.PORTA_UNITY||8790)+'/';
    const url=raiz+(pages?'unity/':'');
    pagina.on('crash',()=>console.error('O processo gráfico do navegador encerrou a página.'));
    const ilha=process.argv[2]||'east-foosha';
    await pagina.route('**/*',r=>{
       const alvo=r.request().url();
       if(!alvo.startsWith(raiz))return r.abort();
       if(pages!=='simulado')return r.continue();
       const recurso=alvo.slice(raiz.length).split('?')[0];
       if(!/^(unity\/|UnityMare\/Assets\/StreamingAssets\/)[a-zA-Z0-9._/-]*$/.test(recurso)||recurso.includes('..'))return r.abort();
       return r.fulfill({path:recurso==='unity/'?'unity/index.html':recurso})
    });
    let anterior=false;
    if(process.env.KAEL_ANTERIOR){
       const arquivo=fs.readFileSync(process.env.KAEL_ANTERIOR);
       await pagina.route(url+'StreamingAssets/Elenco/kael.mare',r=>{
          anterior=true;return r.fulfill({body:arquivo,contentType:'application/octet-stream'})
       })
    }
    pagina.on('pageerror',e=>{console.log(e.message.slice(0,300));erros.push(e.message)});
    let carregou=false;
    const eventos=[];
    async function aguardar(inicio){
       for(let n=0;n<125;n++){
          const mensagem=eventos.find(s=>s.startsWith(inicio));
          if(mensagem)return mensagem;
          await pagina.waitForTimeout(120);
       }
       throw Error('O jogo não confirmou '+inicio)
    }
    pagina.on('console',m=>{
       const s=m.text().trim();
       if(s.startsWith('MARE_JOGAVEL '+ilha+' ')&&s.includes(' URP '))carregou=true;
       if(erros.length>12)return;
       if(/^Hidden\/(CoreSRP\/CoreCopy|Universal Render Pipeline\/StencilDitherMaskSeed|Universal\/HDRDebugView) shader is not supported/.test(s)){console.warn('Shader interno sem suporte neste navegador',s.split(' shader')[0]);return;}
       if(s.startsWith('MARE_')){eventos.push(s);console.log(s)}
       else if(/Shader error|Exception|failed|invalid internalformat/i.test(s))console.log(m.type(),s.slice(0,180));
       if(m.type()==='error'||/NullReferenceException|IndexOutOfRangeException|InvalidDataException|NotSupportedException|Shader error|not supported on this GPU/.test(s))erros.push(s.slice(0,180))
    });
    pagina.on('response',r=>{if(!r.ok())erros.push(String(r.status())+' '+r.url())});
    const foto=async tag=>{if(process.env.PREVIAS)return pagina.screenshot({path:process.env.PREVIAS+'/'+tag+'.png',timeout:40000})};
    if(process.env.BATALHA)process.env.FPS='1';
    if(process.env.FPS)await pagina.addInitScript(()=>{
        const gl=WebGL2RenderingContext.prototype,original=gl.drawElementsInstanced;
        window.mareDesenhos=0;
        gl.drawElementsInstanced=function(...args){window.mareDesenhos++;return original.apply(this,args)}
    });
    await pagina.goto(url+'?teste=1&ilha='+encodeURIComponent(ilha)+(process.env.FICHA||''),{waitUntil:'domcontentloaded'});
    try{
       for(let n=0;n<230&&!carregou;n++)await pagina.waitForTimeout(300);
       assert(carregou,erros[0]||'O cliente não concluiu a abertura da ilha.');
       await pagina.locator('#carga').waitFor({state:'hidden'});
    }
    catch(e){await foto('erro');throw e}
    await pagina.locator('#mareUI:not([hidden]) #campoUI').waitFor({state:'visible',timeout:9500});
    if(pages)assert.equal(await pagina.locator('#carta footer a').evaluate(a=>a.href),raiz+'lobby.html');
    if(process.env.KAEL_ANTERIOR)assert(anterior,'O modelo anterior não foi carregado');
    await pagina.waitForTimeout(1350);await foto(ilha);
    const clicar=async id=>{
       const b=pagina.locator('button[data-cmd="'+id+'"]:visible');
       if(process.env.CELULAR)await b.tap({timeout:5000});else await b.click({timeout:5000});
       await pagina.waitForTimeout(430)
    };
    const comparar=(primeiro,segundo,regioes)=>pagina.evaluate(async ({imagens,regioes})=>{
             const quadros=await Promise.all(imagens.map(async png=>{
                const tela=document.createElement('canvas');tela.width=1040;tela.height=680;
                const ctx=tela.getContext('2d',{willReadFrequently:true});
                const img=await createImageBitmap(new Blob([Uint8Array.from(atob(png),c=>c.charCodeAt(0))],{type:'image/png'}));
                ctx.drawImage(img,0,0);img.close();return ctx
             }));
             return regioes.map(regiao=>{
                const [antes,depois]=quadros.map(q=>q.getImageData(...regiao).data);
                let mudou=0;
                for(let i=0;i<antes.length;i+=4){
                   if(Math.abs(antes[i]-depois[i])+Math.abs(antes[i+1]-depois[i+1])+Math.abs(antes[i+2]-depois[i+2])>55)mudou++;
                }
                return mudou
             })
          },{imagens:[primeiro,segundo].map(buf=>buf.toString('base64')),regioes});
    if(process.env.CABELO){
       const esperar=ms=>pagina.waitForTimeout(ms);
       const nomes=['kael','rio','atlas','espadachim'];
       await pagina.keyboard.press('v',{delay:120});
       await aguardar('MARE_RETRATO True');
       for(const [i,nome] of nomes.entries()){
          if(i){
             await clicar('aba=1');await clicar('visual='+i);
             await aguardar('MARE_JOGAVEL '+ilha+' '+nome+' ');
          }
          await pagina.locator('#mareUI.retrato .assinatura strong').waitFor({state:'visible',timeout:6000});
          await esperar(870);marcar(nome);await esperar(520);
          if(process.env.VIDEO)await esperar(1230);
          const primeiro=await foto(nome);
          if(!i){
             await esperar(850);const segundo=await foto(nome+'-2');
             if(primeiro&&viewport.width===1040){
                const mudanca=await comparar(primeiro,segundo,[[422,194,91,80],[634,185,72,100]]);
                console.log('Pixels alterados na franja e na lateral',mudanca);
                assert(mudanca.every(n=>n>36),'O cabelo não mudou de uma captura para a outra');
                await pagina.keyboard.press('h');
                await pagina.locator('#mareUI.limpo').waitFor({state:'attached',timeout:2400});
                await foto('sem-interface');await pagina.keyboard.press('h')
             }
          }
          const y=viewport.height*.48;
          await pagina.mouse.move(viewport.width*.68,y);await pagina.mouse.down();
          await esperar(142);await pagina.mouse.move(viewport.width*.68-382,y,{steps:process.env.VIDEO?63:28});
          await esperar(77);await pagina.mouse.up();
          await esperar(670);await foto(nome+'-perfil');
          if(i===3){
             await pagina.mouse.move(viewport.width*.68,y);await pagina.mouse.down();
             await esperar(100);await pagina.mouse.move(viewport.width*.68-382,y,{steps:process.env.VIDEO?64:28});
             await esperar(77);await pagina.mouse.up();await esperar(1460);await foto('nuca')
          }
          marcar('fim-'+nome)
       }
       await pagina.keyboard.down('w');await aguardar('MARE_RETRATO False');
       await pagina.keyboard.down('Shift');await esperar(1020);await foto('corrida');
       await pagina.keyboard.up('Shift');await pagina.keyboard.up('w');
       await esperar(790);await foto('parada');marcar('parada');
       eventos.length=0;await clicar('retrato');await aguardar('MARE_RETRATO True');
       await esperar(830);await pagina.keyboard.press('j',{delay:140});
       await aguardar('MARE_RETRATO False');await aguardar('MARE_ACAO ataque ');
       await esperar(660);
       if(process.env.VIDEO){await pagina.close();console.log('Vídeo',await pagina.video().path())}
       assert.deepEqual(erros.slice(0,5),[]);
       console.log('Retratos, rotação, troca de traje e volta à exploração e ao combate concluídos.');return
    }
    if(process.env.BATALHA){
       await pagina.keyboard.down('w');await pagina.keyboard.down('Shift');
    }
    if(process.env.RETRATO){
       for(let j=0;j<15;j++){await pagina.mouse.wheel(0,-100);await pagina.waitForTimeout(55)}
       await pagina.waitForTimeout(800);await foto('retrato')
    }
    if(process.env.FPS){
       const medicao=await pagina.evaluate(()=>new Promise(resolve=>{
         let ultimo=window.mareDesenhos,inicio=performance.now(),quadros=0;
         requestAnimationFrame(function quadro(t){
            if(window.mareDesenhos!==ultimo)quadros++;
            ultimo=window.mareDesenhos;
            if(t-inicio>=4500)resolve({quadros,duracao:t-inicio,largura:document.getElementById('mar').width,altura:document.getElementById('mar').height});
            else requestAnimationFrame(quadro)
         })
       }));
       assert(medicao.quadros>0,'O cenário 3D não desenhou nenhuma instância.');
       console.log('Quadros com novos envios de geometria WebGL por segundo',Math.round(1000*medicao.quadros/medicao.duracao),medicao)
    }
    if(process.env.BATALHA){
       await pagina.keyboard.up('Shift');
       await pagina.keyboard.press('f',{delay:80});
       await pagina.waitForTimeout(1110);await pagina.keyboard.up('w');
       await foto('mirar');
       await pagina.keyboard.down('q');await pagina.waitForTimeout(1200);
       if(process.env.CIRCULAR){
          for(const tecla of ['a','s','d','w']){
             await pagina.keyboard.down(tecla);await pagina.waitForTimeout(tecla==='s'?260:410);
             await foto('guarda-'+tecla);await pagina.keyboard.up(tecla)
          }
       }
       await foto('defesa');await pagina.keyboard.up('q');
       let golpe=0;
       for(const letra of ['j','j','r','j','r']){
          golpe++;
          await pagina.keyboard.press(letra,{delay:83});
          await pagina.waitForTimeout(letra==='r'?156:54);
          if(golpe===3)await foto('ataque-real');
          await pagina.waitForTimeout(302);
       }
       await foto('duelo');
       if(process.env.VIDEO){
          await pagina.waitForTimeout(1100);
          await pagina.close();
          console.log('Vídeo',await pagina.video().path());
       }
       assert(eventos.some(s=>s.startsWith('MARE_ACERTO ')),'Não houve contato nos golpes. Confira a distância do inimigo.');
       assert.deepEqual(erros.slice(0,5),[]);return;
    }
    if(process.env.CELULAR){
       await clicar('retrato');await aguardar('MARE_RETRATO True');
       await pagina.waitForTimeout(780);await foto('retrato-toque');
       await clicar('retrato');await aguardar('MARE_RETRATO False');
       await clicar('golpe');await aguardar('MARE_ACAO ataque distancia ');
       await pagina.locator('#brujula').tap();
       await pagina.waitForSelector('#carta:visible',{timeout:5000});await foto(ilha+'-mapa');
       await clicar('aba=2');await clicar('hora=0');
       await aguardar('MARE_PAINEL Manhã');assert.deepEqual(erros,[]);return
    }
    if(process.env.BRISA){
       const tecla=async k=>pagina.keyboard.press(k,{delay:115});
       const tempo=ms=>pagina.waitForTimeout(ms);
       const horario=async(i,nome)=>{
          await tecla('m');
          await pagina.locator('#carta:visible').waitFor({timeout:5000});
          await clicar('aba=2');await clicar('hora='+i);
          await aguardar('MARE_PAINEL '+nome);
          await pagina.locator('#carta').waitFor({state:'hidden'});
          await tempo(2430);
       };
       // Usar a câmera imóvel para poder comparar o movimento dos panos em dois instantes.
       await tecla('g');await tempo(650);const primeiro=await foto('tecidos-1');
       await tempo(860);const segundo=await foto('tecidos-2');
       if(primeiro&&ilha==='east-foosha'&&viewport.width===1040&&!process.env.FICHA){
          const diferencas=await comparar(primeiro,segundo,[[549,323,79,48],[201,317,66,53]]);
          console.log('Pixels alterados no lenço e no estandarte',diferencas);
          assert(diferencas.every(n=>n>38),'A animação local dos tecidos não apareceu na imagem.');
       }
       await horario(2,'Pôr do sol');await foto('poente');
       await horario(3,'Noite');await foto('noite');
       await tempo(1010);await foto('noite-2');
       await tecla('g');
       await pagina.keyboard.down('w');await pagina.keyboard.down('Shift');
       await tempo(440);await tecla('Space');await tempo(229);await foto('salto');
       await tempo(510);await pagina.keyboard.up('Shift');await pagina.keyboard.up('w');
       await tempo(425);await foto('pouso');
       await horario(0,'Manhã');await foto('amanhecer');
       await tecla('j');const ataque=await aguardar('MARE_ACAO ataque distancia ');
       assert(Number.parseFloat(ataque.split(' ').pop().replace(',','.'))>1);
       if(process.env.VIDEO){
          await tempo(1100);await pagina.close();
          console.log('Vídeo',await pagina.video().path())
       }
       assert.deepEqual(erros.slice(0,5),[]);
       console.log('Mudança de horário, manto, salto, deslocamento e ataque concluídos.');return;
    }
    if(process.env.SOMENTE_FOTO){assert.deepEqual(erros,[]);return}
    await pagina.keyboard.down('w');await pagina.keyboard.down('Shift');await pagina.waitForTimeout(1340);
    await pagina.keyboard.up('Shift');await pagina.keyboard.up('w');
    await pagina.keyboard.press('j',{delay:100});await pagina.waitForTimeout(130);
    await foto(ilha+'-movimento');
    const ataque=await aguardar('MARE_ACAO ataque distancia ');
    assert(Number.parseFloat(ataque.split(' ').pop().replace(',','.'))>1,'O capitão não se deslocou.');
    if(process.env.COMBO){
       await pagina.waitForTimeout(650);
       for(const acao of ['ataque','direita','gancho','chute']){
          await pagina.keyboard.press('j',{delay:65});
          await pagina.waitForTimeout(411)
       }
       await aguardar('MARE_ACAO direita ');
       await aguardar('MARE_ACAO gancho ');
       await aguardar('MARE_ACAO chute ');
       await pagina.keyboard.press('r',{delay:83});
       await aguardar('MARE_ACAO pesado ');
       await pagina.waitForTimeout(115);
       await foto(ilha+'-forte')
    }
    await pagina.keyboard.press('m',{delay:110});await aguardar('MARE_MAPA True');
    await pagina.waitForTimeout(510);await foto(ilha+'-mapa');
    if(process.env.TROCAR){
       await clicar('aba=3');
       await clicar('nivel=0');await aguardar('MARE_QUALIDADE 0');
       await clicar('aba=2');
       await clicar('hora=2');await aguardar('MARE_PAINEL Pôr do sol');
       await pagina.waitForTimeout(450);await foto(ilha+'-entardecer');
       await pagina.keyboard.press('m',{delay:100});await pagina.waitForTimeout(500);
       await clicar('aba=0');
       await clicar('porto=1');await aguardar('MARE_JOGAVEL east-shells ');
       await pagina.waitForTimeout(720);await foto('east-shells');
       await pagina.keyboard.press('m',{delay:120});await pagina.waitForTimeout(570);
       await clicar('aba=1');
       await clicar('visual=3');await aguardar('MARE_PAINEL Espadachim');
       await aguardar('MARE_JOGAVEL east-shells espadachim ');
       await pagina.waitForTimeout(800);await foto('katana');
    }
    assert.deepEqual(erros.slice(0,5),[]);
    console.log('Cena carregada no WebGL com os controles ativos.');
 } finally {await browser.close()}
})().catch(e=>{console.error(e.message);process.exitCode=1})
