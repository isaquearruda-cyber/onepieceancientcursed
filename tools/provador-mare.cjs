// Gera um arquivo autônomo para testar o mesmo editor sem cadastro, rede ou servidor local.
const fs=require('node:fs');
const ler=f=>fs.readFileSync(f,'utf8');
const fundo='url(data:image/webp;base64,'+fs.readFileSync('assets/img/porto/enseada.webp').toString('base64')+')';
const css=':root{--enseada:'+fundo+'}\n'+ler('inicio.css').replace(/url\((assets\/[^)]+)\)/g,(_,f)=>{
 if(f.endsWith('/entrada.webp'))return 'none';
 if(f.endsWith('/enseada.webp'))return 'var(--enseada)';
 return 'url(data:font/woff2;base64,'+fs.readFileSync(f).toString('base64')+')'
});
const html=ler('Estudio-Mare/Anime/Provador.html')
 .replace(/<link rel="stylesheet" [^>]+>/,()=>'<style>'+css+'</style>')
 .replace(/<script src="\.\.\/\.\.\/([^?"]+)(?:\?[^"]+)?"><\/script>/g,
   (_,f)=>'<script>\n'+ler(f).replace(/<\/script/ig,'<\\/script')+'\n</script>')
 .replace('</html>',()=>'<!--\n'+['assets/vendor/three-LICENSE.txt','assets/fonts/barlow-condensed/OFL.txt']
   .map(ler).join('\n').replaceAll('-->','-- >')+'\n-->\n</html>');
if(/<script src=|<link rel="stylesheet"|url\(assets/.test(html))throw Error('Recurso externo no provador');
fs.mkdirSync('previas/mare',{recursive:true});
fs.writeFileSync('previas/mare/Provador.html',html);
console.log('Provador portátil em previas/mare/Provador.html');
