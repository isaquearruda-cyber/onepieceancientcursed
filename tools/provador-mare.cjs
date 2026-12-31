// Gera um arquivo autônomo para testar o mesmo editor sem cadastro, rede ou servidor local.
const fs=require('node:fs');
const ler=f=>fs.readFileSync(f,'utf8');
const fundo='url(data:image/webp;base64,'+fs.readFileSync('assets/img/porto/enseada.webp').toString('base64')+')';
const css=':root{--enseada:'+fundo+'}\n'+ler('inicio.css').replace(/url\((assets\/[^)]+)\)/g,(_,f)=>{
 if(f.endsWith('/entrada.webp'))return 'none';
 if(f.endsWith('/enseada.webp'))return 'var(--enseada)';
 return 'url(data:font/woff2;base64,'+fs.readFileSync(f).toString('base64')+')'
});
function incorporar(fonte){
 return fonte
 .replace(/<script src="\.\.\/\.\.\/([^?"]+)(?:\?[^"]+)?"><\/script>/g,
   (_,f)=>'<script>\n'+ler(f).replace(/<\/script/ig,'<\\/script')+'\n</script>')
 .replace('</html>',()=>'<!--\n'+['assets/vendor/three-LICENSE.txt','assets/fonts/barlow-condensed/OFL.txt']
   .map(ler).join('\n').replaceAll('-->','-- >')+'\n-->\n</html>');
 }
const html=incorporar(ler('Estudio-Mare/Anime/Provador.html')
 .replace(/<link rel="stylesheet" [^>]+>/,()=>'<style>'+css+'</style>'));
const vitrine=incorporar(ler('Estudio-Mare/Anime/Mostruario.html')
 .replace(/url\(\.\.\/\.\.\/(assets\/[^)]+)\)/g,(_,f)=>'url(data:font/woff2;base64,'+fs.readFileSync(f).toString('base64')+')'));
if(/<script src=|<link rel="stylesheet"|url\((?:\.\.\/\.\.\/)?assets/.test(html+vitrine))throw Error('Recurso externo na prévia');
fs.mkdirSync('previas/luz',{recursive:true});
fs.writeFileSync('previas/luz/Mostruario.html',vitrine);
console.log('Mostruário portátil em previas/luz/Mostruario.html');
fs.mkdirSync('previas/mare',{recursive:true});
fs.writeFileSync('previas/mare/Provador.html',html);
console.log('Provador portátil em previas/mare/Provador.html');
