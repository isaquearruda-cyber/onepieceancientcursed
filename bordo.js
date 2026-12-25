// Dados da aventura separados por personagem. Só o servidor libera uma viagem compartilhada.
window.Bordo=(()=>{
 const nome=Era.nome, chave='embarque_'+nome, local='ancora_'+nome;
 const navio=location.pathname.endsWith('/navio.html');
 const ler=()=>Era.ler(chave,null), salvar=v=>{
    if(v)localStorage.setItem(chave,JSON.stringify(v));else localStorage.removeItem(chave);
 };
 const estado=()=>({...{nivel:0,cor:'#13778c',simbolo:'✦',estilo:0,vitorias:0,dominadas:[],haki:[0,0,0],frutas:[],materia:0},...Era.ler('aventura_'+nome,{})});
 const mudar=campos=>localStorage.setItem('aventura_'+nome,JSON.stringify({...estado(),...campos}));
 function proteger(){
    if(!nome||navio||!ler())return;
    document.documentElement.inert=true;
    document.documentElement.style.visibility='hidden';
    location.replace('navio.html');
 }
 proteger();
 addEventListener('pageshow',proteger);
 addEventListener('storage',e=>{if(e.key===chave)proteger()});
 function vital(){
   const p=Era.ler("ultimoPersonagem",{}),a=p.atributosDistribuidos||p.atributos||{};
   const nivel=Number(p.progressoRpg?.nivel||1);
   const max=Math.round(260+(Number(a.forcaVital||a.vitalidade||a.hp||80)+Era.bonus('acessorio'))*2.1+nivel*16)+15*(estado().raca||0);
   const hp=Math.min(max,Math.max(0,Number(Era.ler('vida_'+nome,max))));
   return {max,hp};
 }
 function vida(v){
   const {max}=vital(),hp=Math.max(0,Math.min(max,Math.round(v)));
   if(nome)localStorage.setItem('vida_'+nome,hp);
   document.body?.classList.toggle('ferido',hp<=max*.25);
   document.querySelectorAll('[data-saude]').forEach(el=>el.textContent='HP '+hp+' / '+max);
   return hp;
 }
 const cura=i=>['alimentacao','medicinais','consumiveis'].includes(i?.tipo)&&!i.fruta ? Number(i.cura)||(i.tipo==='medicinais'?160:90):0;
 const guardar=inv=>localStorage.setItem('inventario_'+nome,JSON.stringify(inv));
 function ganhar(item){
   const inv=Era.inventario(),pilha=inv.find(i=>cura(i)&&i.nome===item.nome&&cura(i)===cura(item));
   if(pilha)pilha.quantidade=Number(pilha.quantidade||1)+1;
   else if(inv.length>=120)return false;
   else inv.unshift({id:crypto.randomUUID(),quantidade:1,raridade:'Comum',origem:'Expedição',...item});
   guardar(inv);return true;
 }
 function consumir(id){
   const inv=Era.inventario(),idx=inv.findIndex(i=>String(i.id)===String(id)),item=inv[idx],{hp,max}=vital();
   if(!item||item.quantidade<=0) return 'Item indisponível.';
   let msg;
   if(item.fruta){
     const s=estado();
     if(s.fruta)return 'Você já tem um poder.';
     mudar({fruta:item.fruta,maestria:0,frutas:[...new Set([...s.frutas,item.fruta])]});
     msg='Poder adquirido · '+item.nome;
     cena('Akuma no Mi',item.nome,'O mar reconheceu seu novo poder.');
     document.body.classList.add("desperto");
   }else{
     if(!cura(item))return 'Item não consumível.';
     if(hp>=max)return 'Seu HP já está cheio.';
     msg=item.nome+' · +'+(vida(hp+cura(item))-hp)+' HP';
   }
   if((item.quantidade=Number(item.quantidade||1)-1)<1)inv.splice(idx,1);
   guardar(inv);Era.som('premio');return msg;
 }
 function cena(tag,titulo,frase,quadro){
    const el=document.createElement('button');
    el.className="cena-mar";
    if(quadro!==undefined)el.dataset.terra=quadro;
    el.innerHTML='<small></small><b></b><span></span><em>Toque para continuar</em>';
    [tag,titulo,frase].forEach((t,i)=>el.children[i].textContent=t);
    el.onclick=()=>el.remove();
    document.body.append(el);setTimeout(()=>el.remove(),Era.mov?4200:1800);
 }
 function receber(r){
   const v=r.viagem;
   salvar(v?{...v,eu:r.eu,relogio:r.agora-Date.now(),rede:true}:null);
   proteger();
 }
 const baixar=async(acao,args)=>{const r=await Frota.enviar(acao,args);receber(r);return r.viagem};
 function chegar(alvo){
    const v=ler();
    if(v) localStorage.setItem("rpg_viagem_atual_"+nome,JSON.stringify({alvo,mar:Portos[alvo].mar,origem:Portos[v.origem].nome,destino:Portos[alvo].nome,quando:new Date().toISOString()}));
    localStorage.setItem(local,alvo);salvar(null);
    const d=Era.diario();d.ultima=alvo;Era.gravar(d);
    location.replace("cidade.html?ilha="+encodeURIComponent(alvo));
 }
 function somRegional(id){
   const el=document.getElementById('musica-fundo');
   if(!el||!['east','north','south','west','calm','red','skypiea','reverse','paraiso','novo'].includes(id))return;
   const url="assets/audio/mares/"+id+".mp3";
   if(!el.src.endsWith(url)){
     const tocando=!el.paused;
     el.src=url;
     if(tocando)el.play().catch(()=>{});
   }
 }
 addEventListener('DOMContentLoaded',()=>{
   if(!nome)return;
   const s=estado(),{hp,max}=vital();
   document.body.classList.toggle('ferido',hp<=max*.25);
   document.body.classList.toggle('desperto',!!s.desperta);
   somRegional(document.body.dataset.mar||new URLSearchParams(location.search).get('ilha')?.split('-')[0]||ler()?.alvo?.split('-')[0]||Era.diario().ultima?.split('-')[0]||'east');
   if(!navio&&!ler()&&s.prisao>Date.now()&&document.body.dataset.tela==='batalha'){location.replace('aventuras.html');return}
   if(!ler()&&Frota.inscrito())Frota.enviar('estado').then(r=>{
      if(r.viagem&&!ler()){receber(r);if(navio)location.replace('navio.html')}
   }).catch(()=>{});
   if(document.body.id==='porto'&&!s.intro){
     mudar({intro:true});
     cena('Prólogo · '+Era.org,nome,'O farol se apaga. Do outro lado do recife, uma vela sem bandeira se aproxima.');
   }
 });
 return {estado,mudar,vital,vida,cura,ganhar,consumir,guardar,ler,salvar,baixar,chegar,local,cena,somRegional};
})();

// Boneco articulado com passos alternados. O retrato da ficha continua disponível no perfil.
Bordo.avatar=()=>{
 const s=Bordo.estado(),cor=(s,def)=>/^#[a-f\d]{6}$/i.test(s)?s:def;
 return `<svg class="marujo ${s.desperta?'ascenso':''}" viewBox="0 0 80 108" aria-label="Avatar" style="--casaca:${cor(s.roupa,'#1d93a7')};--cabelo:${cor(s.cabelo,'#4e2926')};--aura:${s.desperta?'#ae73ff':s.vitorias>4?'#ffd852':'#39dbf2'}">
 <ellipse cx="40" cy="100" rx="24" ry="5" fill="#00112380"/>
 <g stroke="#211939" stroke-width="3" stroke-linejoin="round">
 <path class="passo" fill="#432739" d="M25 71h14v25H19v-8l5-2Z"/>
 <path class="passo outro" fill="#432739" d="M41 71h14l1 15 5 2v8H41Z"/>
 <g class="peito"><path d="M24 52h32l5 26H18Z" fill="var(--casaca)"/>
 <path d="M34 54h12l-2 19h-8Z" fill="#fff6df"/>
 <path d="M21 69h38v7H21Z" fill="#b13d41"/><path d="M35 68h10v9H35Z" fill="gold"/>
 <g fill="#e89d70"><path class="braco" d="M22 55Q11 55 10 72q5 8 12 1l5-17Z"/><path class="braco outro" d="M58 55Q69 55 70 72q-5 8-12 1l-5-17Z"/>
 <rect x="15" y="12" width="50" height="44" rx="21"/></g>
 <path fill="var(--cabelo)" d="M14 38 7 23l10 1L13 9l13 2L39 2l10 6 14-2-2 8 11 5-7 19-8-13-22-6-13 13-1-7Z"/>
 <path d="M28 31v8m22-8v8m-15 6q5 5 11 0" fill="none" stroke-linecap="round"/>
 ${s.adereco===1?'<path d="M14 26q26-10 52 0l-1-8q-23-10-52 0Z" fill="#de3034"/>':s.adereco===2?'<path d="M16 24l46 13M43 32h15q1 15-15 9Z" fill="#262136"/>':''}
 </g></g></svg>`
};
Bordo.icone=i=>{
 const n=i.fruta?24:Number.isInteger(i.arte)?Math.min(24,Math.max(0,i.arte)):23;
 return `<i aria-hidden="true" class="saque produto" style="background-position:${n%5*25}% ${Math.floor(n/5)*25}%"></i>`;
};
