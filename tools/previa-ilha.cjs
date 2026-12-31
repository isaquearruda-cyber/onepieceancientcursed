// Empacota a própria ilha com dados descartáveis. O HTML é autônomo e
// nunca consulta o armazenamento da origem, a sessão ou o banco do jogador.
const fs=require('node:fs');
const ler=f=>fs.readFileSync(f,'utf8');
const inicial=`<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; script-src 'unsafe-inline'; font-src data:; img-src data: blob:; connect-src 'none'; base-uri 'none'; form-action 'none'">
<script>
(()=>{
 function memoria(){
   const dados=Object.create(null);
   Object.defineProperties(dados,{
     getItem:{value:k=>dados[k]??null},
     setItem:{value:(k,v)=>{dados[k]=String(v)}},
     removeItem:{value:k=>delete dados[k]},
     clear:{value:()=>Object.keys(dados).forEach(k=>delete dados[k])}
   });
   return dados
 }
 const ficha=memoria();
 Object.defineProperty(window,'localStorage',{value:ficha});
 Object.defineProperty(window,'sessionStorage',{value:memoria()});
 const opcoes=new URLSearchParams(location.hash.slice(1));
 const portos=['east-foosha','paraiso-drum','paraiso-alabasta'];
 const id=portos.indexOf(opcoes.get('ilha'));
 const ref=portos[Math.max(id,0)];
 const q=opcoes.get('q');
 if(q&&/^[0-3]$/.test(q))ficha.onda_grafico=q;
 ficha.ultimoPersonagem=JSON.stringify({nome:'Ravi',raca:'Humano',profissao:'Ferreiro'});
 ficha.costaSom='0';
 ficha.era_Ravi=JSON.stringify({feitos:[],notoriedade:0,dominios:{},ultima:ref});
 ficha.aventura_Ravi=JSON.stringify({costa:{ref,x:0,z:27,eixo:-.04},recursos:{'Minério':3}});
 ficha.inventario_Ravi=JSON.stringify([{nome:'Katana da aurora',tipo:'armamentos',equipado:'arma',id:'a'}]);
 window.Frota={inscrito:()=>false};
 window.momento=()=> (103+Number(document.getElementById('luzTeste')?.value||0))*120000;
 window.reabrir=(key,val)=>{
    opcoes.set(key,val);
    location.hash=opcoes.toString();location.reload()
 };
 document.addEventListener('DOMContentLoaded',()=>{
    const ilha=document.querySelector('#ilhaTeste');ilha.value=ref;
    ilha.onchange=()=>reabrir('ilha',ilha.value);
    document.querySelector('#luzTeste').onchange=e=>e.target.blur()
 });
 document.addEventListener('click',e=>{
   if(!e.target.closest('a'))return;
   e.preventDefault();e.stopImmediatePropagation();
   const m=document.getElementById('nota');m.hidden=false;setTimeout(()=>m.hidden=true,2000)
 },true)
})()
</script>`;
const painel=`<div id="previa">
<select id="ilhaTeste" aria-label="Ilha de teste"><option value="east-foosha">Foosha</option><option value="paraiso-drum">Drum</option><option value="paraiso-alabasta">Alabasta</option></select>
<select id="luzTeste" aria-label="Iluminação"><option value="0">Tarde</option><option value="2.16">Pôr do sol</option><option value="6">Noite</option><option value="-8">Manhã</option></select>
<small>Prévia local · sem salvamento</small>
<aside id="nota" hidden>Disponível no jogo completo</aside></div>
<style>
#previa{position:fixed;z-index:10;top:13px;left:50%;transform:translateX(-50%);width:max-content;text-align:center}
#previa select{padding:6px 8px;background:#0b243cdb;color:#fff6db;border-radius:12px;border:1px solid #cadbeb;font:600 13px system-ui}
#previa small,#nota{display:block;font:600 11px system-ui;color:white;text-shadow:0 1px 3px #062444,0 1px 6px #000;margin-top:4px}
#nota[hidden],#rapido [data-menu=pessoas],#livro [data-op=som]{display:none!important}
#costa:has(#alvo:not([hidden])) #previa,#costa:has(dialog[open]) #previa,#paisagem.foto ~ #previa{display:none}
@media(max-width:920px){#previa{top:auto;bottom:4px}#previa small{display:none}#previa select{font-size:11px;padding:3px 5px}}
</style>`;
let html=ler('ilha.html').replace('<title>Costa Livre · Ancient Cursed</title>',()=>'<title>Prévia jogável · Maré</title>'+inicial)
 .replace(/ src="assets\/audio\/[^"]+"/,'')
 .replace(/<link rel="stylesheet" href="([^?"]+)[^"]*">/g,(_,f)=>'<style>'+ler(f)
    .replace(/url\((assets\/fonts\/[^)]+)\)/g,(_,a)=>'url(data:font/woff2;base64,'+fs.readFileSync(a).toString('base64')+')')+'</style>')
 .replace(/<script src="([^"?]+)[^"]*"><\/script>/g,(_,f)=>{
    if(f==='supabase-config.js'||f==='frota.js')return '';
    let js=ler(f);
    if(f==='bordo.js')js=js.replace(/function somRegional\(id\)\{[\s\S]*?\n \}/,'function somRegional(){}');
    if(f==='costa.js')js=js.replace('return location.reload()', "return reabrir('q',valor)");
    if(f==='costa-arte.js')js=js.replaceAll('Date.now()', 'window.momento()');
    return '<script>\n'+js.replace(/<\/script/ig,'<\\/script')+'\n</script>'
 })
 .replace('</body>',()=>painel+'</body>');
html+='<!--'+['assets/vendor/three-LICENSE.txt','assets/fonts/barlow-condensed/OFL.txt'].map(ler).join('\n').replaceAll('-->','-- >')+'-->';
if(/<script src=|<link rel="stylesheet"|\.supabase\.co|assets\/audio\//.test(html))throw Error('Recurso remoto na demonstração');
fs.mkdirSync('previas/bruma',{recursive:true});
fs.writeFileSync('previas/bruma/Explorar.html',html);
console.log('Prévia jogável em previas/bruma/Explorar.html');
