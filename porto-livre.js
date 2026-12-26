(()=>{
 const $=k=>document.getElementById(k), E=Era.escapar;
 const lugar=Era.diario().ultima||'east-foosha',porto=k=>E(Portos[k]?.nome||k);
 const mercadoria=['Bússola de prata','Lâmina azul','Vela de seda','Kit de resgate','Carga de especiarias'];
 const botao=(acao,texto,id='',valor='')=>`<button data-op="${acao}" data-id="${E(String(id))}" data-preco="${valor}">${texto}</button>`;
 const painel=(titulo,sub,html)=>`<section class="painel"><small>${sub}</small><h2>${titulo}</h2>${html}</section>`;
 const campo='<input aria-label="Dobrões" type="number" min="1" max="5000" value="15">';
 const produtos='<select aria-label="Artigo">'+mercadoria.map(n=>'<option>'+n+'</option>').join('')+'</select>';
 const linha=(titulo,detalhe,acoes)=>`<div class="linha-mar"><span><b>${titulo}</b><br>${detalhe}</span><div>${acoes}</div></div>`;
 const msg=t=>{$('recado').textContent=t;clearTimeout(msg.t);msg.t=setTimeout(()=>$('recado').textContent='',4500)};
 const opcoes=['Oficina','Vitrines','Encomendas','Defesa','Cartazes'];
 let dados,ocupado=false,aba=0;
 $('secoes').insertAdjacentHTML('beforeend',opcoes.map((n,i)=>botao('aba',n,i)).join('')+botao('ver','Atualizar'));
 function render(){
   const {eu,saldo,perfil:p,artigos,pedidos,portos,procurados}=dados;
   $('sinal').textContent=Era.nome+' · '+saldo+' dobrões';
   document.querySelectorAll('[data-op=aba]').forEach(b=>b.classList.toggle('principal',+b.dataset.id===aba));
   const pecas=(artigos||[]).filter(o=>(o.dono===eu)===(aba===0));
   const estoque=pecas.map(o=>linha(E(o.nome)+' · Nº '+o.id,'Por '+E(o.autor)+(aba?' · '+E(o.loja):''),aba?botao('comprar','Comprar · '+o.preco,o.id,o.preco):o.preco?botao('recolher','Retirar · '+o.preco,o.id):p.loja?campo+botao('anunciar','Anunciar',o.id):'Guardado')).join('');
   $('atual').innerHTML=[
    painel(E(p.loja||'Minha loja'),p.casa?(p.base?'Base em ':'Casa em ')+porto(p.casa):'Oficina itinerante',`<p>Suas peças levam sua assinatura. Negocie com outros capitães usando os dobrões da frota. A oficina mantém estoque próprio.</p><div><input aria-label="Nome da loja" placeholder="Nome da loja" maxlength="28" value="${E(p.loja||'')}">${botao('loja',p.loja?'Renomear':'Abrir loja · 10')}</div>
     <p>Uma casa reduz o custo por peça de 9 para 7. Uma base reduz para 5.</p>${p.base?'':p.casa?botao('base','Construir base · 45'):botao('casa','Casa em '+porto(lugar)+' · 30',lugar)}
     <div>${produtos}${botao('criar','Fabricar · '+(p.base?5:p.casa?7:9))}</div>`)+painel('Estoque','Peças assinadas',estoque||'Fabrique o primeiro artigo.'),
    painel('Lojas dos capitães','Mercado da frota',estoque||'Sem ofertas de outros jogadores.')+painel('Cais clandestino','Mercado negro','<p>Contrabandear uma carga de especiarias aumenta sua recompensa em 25.000 B e gera uma notícia mundial.</p>'+botao('ilegal','Contrabandear · 2')),
    painel('Encomendar','Entrega entre jogadores','<p>O valor fica reservado por pedido. Após 24 h a entrega expira. Cancele a qualquer momento antes da entrega para recuperar o valor. O fornecedor entrega uma peça do estoque fora da vitrine.</p><div>'+produtos+campo+botao('pedido','Reservar')+'</div>')+
    painel('Mural','Prazo local',(pedidos||[]).map(t=>linha(E(t.nome)+' · '+t.valor+' dobrões',E(t.cliente_nome)+' · '+new Date(t.prazo).toLocaleString('pt-BR'),botao(t.cliente===eu?'cancelar':'entregar',t.cliente===eu?'Cancelar e reembolsar':'Entregar',t.id))).join('')||'Nenhuma encomenda.'),
    painel('Defesa dos portos','Impostos e levantes','<p>Cada esquadra custa 5 em impostos e exige mais um apoiador no levante. Marinha ou Cipher Pol podem mobilizar três esquadras para encerrar o levante e bloquear novas adesões por duas horas.</p>'+(portos||[]).map(o=>linha(porto(o.ilha)+' · '+E(o.lado),o.caixa+' no caixa · '+o.frota+' esquadras · '+o.apoio+'/'+(3+o.frota)+' apoios '+E(o.informe||''),Date.parse(o.cerco)>Date.now()?'Bloqueio até '+new Date(o.cerco).toLocaleTimeString():o.comandante===eu?botao('armar','Financiar',o.ilha)+botao('cerco','Buster Call',o.ilha):o.apoiou?'Você aderiu':botao('levante','Apoiar levante',o.ilha))).join('')||'Nenhum porto ocupado.'),
    painel('Procurados','Recompensas por contrabando','<div class="cartazes">'+((procurados||[]).map(r=>`<article><small>PROCURADO</small><h2>${E(r.nome)}</h2><b>${r.cartaz.toLocaleString('pt-BR')} B</b></article>`).join('')||'Sem cartazes.')+'</div>')
   ][aba]
 }
 async function executar(b){
   if(ocupado)return;
   const {op='ver',id,preco}=b?.dataset||{};
   if(op==='aba'&&dados){aba=+id;render();return}
   if(['cerco','ilegal','levante','casa','base','entregar','comprar','pedido','armar'].includes(op)&&!confirm('Confirmar a ação “'+b.textContent+'”?'))return;
   ocupado=true;
   try{
     if(!Frota.inscrito())await Frota.entrar();
     const bloco=b?.parentElement;
     const naval=['cerco','armar','levante','casa'].includes(op);
     dados=await Onda.extra(op,{id:naval?null:id||null,ilha:naval?id:null,titulo:bloco?.querySelector('input:not([type])')?.value,
       produto:bloco?.querySelector('select')?.value,valor:preco||bloco?.querySelector('input[type=number]')?.value||null});
     render();if(op!=='ver'){msg('Operação confirmada pela frota.');Era.som('metal')}
   }catch(e){msg(e.message)}finally{ocupado=false}
 }
 $('governo').addEventListener('click',e=>{const b=e.target.closest('[data-op]');if(b)executar(b)});
 if(Frota.inscrito())executar();else $('atual').innerHTML=painel('Porto Livre','Multiplayer',botao('ver','Entrar na frota'));
})();
