const fs=require('node:fs'),path=require('node:path'),http=require('node:http');
const projeto=path.resolve(__dirname,'../UnityMare');
const base=path.join(projeto,process.env.MARE_PREVIA==='1'?'Builds/Teste/Web':'Builds/Web');
const pages=process.argv.includes('--pages');
const saida=pages?path.resolve(projeto,'../unity'):base;
if(pages){
   if(process.env.MARE_PREVIA==='1')throw Error('Para publicar, use a versão aprovada em Builds/Web.');
   fs.mkdirSync(path.join(saida,'Build'),{recursive:true});
}
const arquivos=fs.readdirSync(path.join(base,'Build'));
let pagina=fs.readFileSync(path.join(projeto,'Web/Inicio.html'),'utf8');
for(const [chave,ext] of Object.entries({DADOS:'.data',FRAME:'.framework.js',CODIGO:'.wasm',LOADER:'.loader.js'})){
 const arq=arquivos.find(a=>a.endsWith(ext));if(!arq)throw Error('Arquivo não encontrado '+ext);
 if(pages){
    const origem=path.join(base,'Build',arq),destino=path.join(saida,'Build',arq);
    if(ext==='.wasm'){
       // O IL2CPP inclui o caminho local do editor em mensagens de diagnóstico.
       // Manter o tamanho dos textos preserva os deslocamentos dos dados no módulo.
       const modulo=fs.readFileSync(origem),prefixo=Buffer.from(path.dirname(projeto)+path.sep);
       for(let i=modulo.indexOf(prefixo);i>=0;i=modulo.indexOf(prefixo,i+prefixo.length)){
          modulo.fill(47,i,i+prefixo.length);
          modulo.write('/build/',i,Math.min(7,prefixo.length),'ascii')
       }
       if(!WebAssembly.validate(modulo))throw Error('Módulo WebAssembly inválido');
       fs.writeFileSync(destino,modulo)
    }else fs.copyFileSync(origem,destino);
 }
 pagina=pagina.replace('@@'+chave+'@@',arq)
}
if(pages){
   // A URL antiga também usa o login, as regras de viagem e a ficha da campanha.
   const antiga='<!doctype html><html lang="pt-BR"><meta charset="utf-8"><title>Aventura</title>'+
     '<meta http-equiv="refresh" content="0;url=../ilha.html"><a href="../ilha.html">Continuar aventura</a></html>\n';
   fs.writeFileSync(path.join(saida,'index.html'),antiga);
   // Altura do solo em (0,26) para o enquadramento do porto, na grade de Cenario.Altura.
   const dir=path.join(projeto,'Assets/StreamingAssets/Ilhas'),alturas={};
   for(const f of fs.readdirSync(dir).filter(n=>n.endsWith('.mare')).sort()){
      const dados=require('node:zlib').gunzipSync(fs.readFileSync(path.join(dir,f)));
      const inicio=dados.readInt32LE(4)+8,largura=dados.readInt32LE(inicio);
      const solo=z=>+dados.readFloatLE(inicio+8+4*((115+z)*largura+129)).toFixed(4);
      alturas[f.slice(0,-5)]=[26,27,28,29,30,31].map(solo)
   }
   fs.writeFileSync(path.join(saida,'portos.js'),'window.PortosUnity='+JSON.stringify(alturas)+';\n');
   process.exit(0)
}
pagina=pagina.replace('@@STREAMING@@','StreamingAssets').replace('@@LOBBY@@','');
for(const nome of ['Bussola.js','Bussola.css'])fs.copyFileSync(path.join(projeto,'Web',nome),path.join(saida,nome));
fs.writeFileSync(path.join(saida,'index.html'),pagina);
const galeria=path.resolve(projeto,'../previas/unity');
const pares=['kael.png','east-foosha.png','paraiso-drum.png','noite.png'];
const comparacao=['Comparar.html',...pares.flatMap(s=>['brisa-'+s,'seda-'+s])];
if(comparacao.every(s=>fs.existsSync(path.join(galeria,s)))){
   fs.mkdirSync(path.join(base,'previas'),{recursive:true});
   for(const s of comparacao)fs.copyFileSync(path.join(galeria,s),path.join(base,'previas',s));
}
for(const video of ['Personagens.mp4','Combate-vento.mp4'])if(fs.existsSync(path.join(galeria,video))){
   fs.mkdirSync(path.join(base,'previas'),{recursive:true});
   fs.copyFileSync(path.join(galeria,video),path.join(base,'previas',video));
}
const tipos={'.mp4':'video/mp4','.wasm':'application/wasm','.js':'text/javascript','.html':'text/html; charset=utf-8','.json':'application/json','.png':'image/png','.css':'text/css'};
const porta=Number(process.env.PORTA_UNITY||8790);
if(process.argv.includes('--montar'))process.exit(0);
http.createServer((req,res)=>{
 const fim=n=>{res.writeHead(n);res.end()};
 if(req.method!=='GET'&&req.method!=='HEAD')return fim(405);
 let p;
 try{p=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname)}catch{return fim(400)}
 const f=path.resolve(base,'.'+(p==='/'?'/index.html':p));
 if(!f.startsWith(base+path.sep)||p.includes('\0'))return fim(403);
 fs.stat(f,(err,s)=>{
   if(err||!s.isFile())return fim(404);
   res.writeHead(200,{'Content-Type':tipos[path.extname(f)]||'application/octet-stream','Content-Length':s.size,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});
   if(req.method==='HEAD')res.end();else fs.createReadStream(f).on('error',()=>res.destroy()).pipe(res)
 })
}).listen(porta,'127.0.0.1',()=>console.log('Unity disponível em http://127.0.0.1:'+porta+'/'));
