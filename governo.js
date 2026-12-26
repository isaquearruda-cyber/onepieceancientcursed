(()=>{
 const $=i=>document.getElementById(i),E=Era.escapar,B=Bordo,O=Onda,api=O.pedir;
 const secoes={politica:'Política',arena:'Arena ao vivo',bolsa:'Banco e leilões',frutos:'Frutas e relíquias',nuvem:'Nuvem'};
 const local=Era.diario().ultima||"east-foosha";
 const pagina=()=>Object.hasOwn(secoes,location.hash.slice(1))?location.hash.slice(1):'politica';
 const data=d=>d?new Date(d).toLocaleString('pt-BR',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'—';
 const botao=(label,a,op='',id='',classe='')=>`<button class="${classe}" data-a="${a}" data-op="${E(op)}" data-id="${id}">${E(label)}</button>`;
 const campo=(valor=10)=>`<input type="number" aria-label="Valor" min="0" max="20000" value="${valor}">`;
 const painel=(titulo,sub,corpo)=>`<section class="painel"><small>${E(sub)}</small><h2>${E(titulo)}</h2>${corpo}</section>`;
 const recado=t=>{$('recado').textContent=t;clearTimeout(recado.t);recado.t=setTimeout(()=>$('recado').textContent='',5000)};
 let d,ocupado=false,ouvindo,ultimo=0;
 const fila=(linhas,vazio='Ainda não há registros.')=>linhas?.length?linhas.join(''):'<p>'+vazio+'</p>';
 const rel=(k,v)=>`<div class="linha-mar"><span>${E(k)}</span><b>${E(v)}</b></div>`;
 const input=(id,ops)=>`<select id="${id}">${ops.map(([k,v])=>`<option value="${E(k)}">${E(v)}</option>`).join('')}</select>`;
 const porto=c=>Portos[c]?.nome||c;
 const ligar=()=>painel("Frota online","Servidor",'<p>Seu nome, bando e posição ficam visíveis aos outros jogadores. Use o mesmo navegador ou vincule outro em Nuvem.</p>'+botao('Entrar na frota','entrar','','','principal'));
 function politica(){
    const orgs=['Piratas','Marinha','Exército Revolucionário','Cipher Pol','Caçadores de Recompensa'];
    const org=j=>j.org||j.lado;
    const tronos=d.jogadores.filter(j=>org(j)==='Piratas'&&j.merito>=10).slice(0,4);
    const marinha=d.jogadores.filter(j=>org(j)==='Marinha');
    const patentes=['Recruta','Marinheiro','Cabo','Sargento','Suboficial','Aspirante','Segundo-tenente','Tenente','Capitão','Major','Comandante','Coronel','Comodoro','Contra-almirante','Vice-almirante'];
    const cargo=(j,i)=>j.merito>=200&&i===0?'Almirante de frota':j.merito>=150&&i<(marinha[0]?.merito>=200?4:3)?'Almirante':patentes[Math.min(14,Math.floor((j.merito||0)/10))];
    const preso=d.jogadores.filter(j=>Date.parse(j.preso)>Date.parse(d.agora));
    const ilhas=d.reinos||[];
    const governo=ilhas.find(j=>j.ilha===local&&j.comandante===d.eu);
    return painel("Governo Mundial","Mary Geoise · Depois do Reverie",`<p>Os Cinco Anciões dirigem o Governo Mundial. A Marinha protege os reinos afiliados, a Cipher Pol conduz operações de inteligência e o Exército Revolucionário enfrenta os Dragões Celestiais. O conselho aboliu os Shichibukai.</p>${d.campanha.org?rel('Organização',d.campanha.org):'<p>Escolha sua filiação política permanente para a campanha online.</p>'+orgs.map(t=>botao(t,'filiacao',t)).join('')}<p>Os jogadores ganham mérito nas vitórias online com pelo menos cinco ações. O mérito e, em caso de empate, os pontos da frota definem a classificação.</p>`)+
    '<div class="convite-mar">'+painel('Quatro Imperadores','Novo Mundo',Array.from({length:4},(_,i)=>rel('Trono '+(i+1),tronos[i]?.nome||'Em disputa')).join('')+'<p>Exige 10 de mérito e filiação pirata.</p>')+
    painel('Quartel-general','Marinha',fila(marinha.map((j,i)=>rel(j.nome,cargo(j,i)))))+
    painel('Revolucionários','Comando da revolução',fila(d.jogadores.filter(j=>j.org===orgs[2]).map((j,i)=>rel(j.nome,i?'Oficial':'Comandante supremo'))))+
    painel('Reverie','Voto semanal dos governantes',fila(d.votos?.map(t=>rel(t.voto,t.total)))+'<p>A maioria decide a cobrança de taxas da próxima semana. Escoltas mantêm a taxa local.</p>'+['Abolir taxas','Reforçar escoltas'].map(o=>botao(o,'reverie',o)).join(''))+
    painel('Governo local',porto(local),governo?campo(governo.taxa||0)+'<p>Taxa de 0 a 12% nas entregas locais.</p>'+['Porto livre','Proteção naval','Comércio aberto'].map(x=>botao(x,'governar',x)).join(''):'<a href="gazeta.html#guerra">Disputar portos ›</a>')+
    painel('Territórios','Rotas sob domínio',fila(ilhas.map(t=>rel(porto(t.ilha),t.nome+' · '+(t.lei||'Livre')+' · '+(t.taxa||0)+'%')+(t.comandante!==d.eu?botao('Propor cerco','desafiar','Cerco',t.comandante)+'<input type="hidden" value="'+E(t.ilha)+'">':''))))+
    painel('Impel Down','Prisão e resgate',fila(preso.map(j=>rel(j.nome,'Nível '+(1+Math.min(5,Math.floor((j.merito||0)/30)))+' · Até '+data(j.preso))+(j.id!==d.eu?botao('Resgatar · 10 dobrões','resgatar','',j.id):botao('Fugir · 15 dobrões','fuga')+botao('Aceitar sentença definitiva','sentenca'))),'Não há prisioneiros.'))+'</div>';
 }
 function arena(){
    const alvo=Number(new URLSearchParams(location.search).get('alvo'));
    const lista=d.jogadores.filter(j=>j.id!==d.eu).sort((j,k)=>Number(k.id===alvo)-Number(j.id===alvo));
    const lutas=(d.lutas||[]).map(l=>{
       const i=l.a===d.eu?0:1;
       const hp=(quem,x,max=160)=>`<div class="medida">${rel(quem,l.hp[x]+' / '+max)}<meter min="0" max="${max}" value="${l.hp[x]}"></meter></div>`;
       const acoes=['Ataque','Esquiva','Contra-ataque','Supremo',...(['Abordagem','Cerco'].includes(l.tipo)?['Canhão']:[])];
       const coop=l.tipo==='Caçada';
       return painel(l.nomea+(coop?' + ':' × ')+l.nomeb,l.tipo+' · '+l.etapa,`<div class="frente-arena ${coop?'cooperacao':''}">${hp(l.nomea,0)}${hp(l.nomeb,1)}${coop?hp('Colosso do abismo',2,350):''}</div>
         <div class="arena-fisica ${l.tipo==='Caçada'?'abismo':''}"><div class="aliado">${B.avatar()}</div><div class="rival">${coop?'<i class="figura" data-arte="rei"></i>':B.avatar()}</div></div>
         <p>${E(l.aviso||'Aguardando aceite. Convite válido por três minutos.')}</p>${l.etapa==='aguarda'?
          (i?botao('Aceitar','aceitar',l.tipo,l.id,'principal'):'')+botao('Cancelar','recusar','',l.id):l.etapa==='fim'?'<b>'+(l.vencedor?(coop||l.vencedor===d.eu?'Vitória':'Derrota'):'Expedição fracassou')+'</b>':
          l.hp[i]===0?'Aguardando o aliado':rel('Combo',l.combo[i]+'/3')+acoes.map(o=>botao(o,'golpe',o,l.id,o==='Ataque'?'principal':'')).join('')+botao('Render-se','render','',l.id)}`);
    });
    return fila(lutas,'Desafie outro capitão para iniciar.')+painel('Convidar jogador','Combate sincronizado',`<p>Golpes a cada segundo. Esquiva e contra-ataque protegem por dois segundos. Após três ataques, use o supremo. Caçada reúne dois capitães contra um chefe. Na abordagem o vencedor pode levar uma fruta não consumida. O perdedor de um cerco vai para Impel Down por dois minutos.</p>${lista.length?input('alvo',lista.map(j=>[j.id,j.nome+' #'+j.id]))+['Duelo','Caçada','Abordagem'].map(x=>botao(x,'desafiar',x)).join(''):'Aguardando outros capitães.'}`);
 }
 function bolsa(){
   const nome=i=>Frota.mercadorias[i]?.[0]||'Carga';
   return '<div class="convite-mar">'+painel('Cofre','Banco mundial',rel('Guardado',d.campanha.banco)+campo()+botao('Depositar','depositar')+botao('Sacar','sacar'))+
     painel('Comércio',porto(local),d.campanha.carga?'<p>Carga de '+E(porto(d.campanha.carga))+'. Entregue em outro porto após um minuto. O preço depende da ilha, das leis e da taxa local.</p>'+botao('Entregar','entregar'):'<p>Invista 20 dobrões e leve sua mercadoria até outra ilha.</p>'+botao('Comprar carga','carregar_lote'))+
     painel('Leiloar','Lote em custódia por cinco minutos',d.cargas?.length?input('carga',d.cargas.map(t=>[t.id,nome(t.tipo)]))+campo()+botao('Abrir leilão','leiloar'):'<a href="gazeta.html#mercado">Obter carga no mercado ›</a>')+
     painel('Lances','Oferta superada é devolvida',fila(d.leiloes?.map(t=>`<article>${rel(nome(t.tipo),t.valor+' dobrões')}<small>Até ${data(t.fim)}</small>${Date.parse(t.fim)<=Date.parse(d.agora)?botao('Liquidar','encerrar','',t.id):t.vendedor!==d.eu&&t.comprador!==d.eu?campo(t.valor+1)+botao('Dar lance','lance','',t.id):'<p>Aguardando encerramento</p>'}</article>`)))+
     painel('Extrato','Saldo após movimento',fila(d.extrato?.map(t=>rel(data(t.quando)+' · '+t.motivo,t.saldo+' D'))))+'</div>';
 }
 function frutos(){
    const itens=(d.frutas||[]).map(f=>{
       const minha=f.dono===d.eu;
       return painel(f.ativo?'Poder ativo':minha?'Fruta desconhecida':'Mercado de frutas',minha?'Sua coleção':'Capitão #'+f.dono,
       `<details ${f.ativo?'open':''}><summary>Identificar fruta</summary>${B.icone({nome:'Fruta de '+f.nome,fruta:f.nome})}<h3>${E(f.nome)}</h3><p>+4 de dano na arena. Cuidado com a água e com as balas de Kairouseki que causam 6 de dano adicional em usuários.</p></details>${f.ativo?`<p>Maestria ${d.campanha.dominio} · ${d.campanha.dominio>=10?'Despertou! Supremo +17':'Desperta após dez vitórias com o poder'}</p>${d.campanha.dominio?['Impacto','Regeneração','Resistência'].map((r,i)=>botao((d.campanha.ramo===r?'✓ ':'')+r+' · '+['+3 dano','+25 HP no supremo','+4 HP ao atacar'][i],'especializar',r)).join(''):'Vença uma disputa com cinco ou mais ações para escolher um ramo.'}`:minha?botao('Comer','comer',f.nome)+campo(f.preco||25)+botao('Oferecer','oferecer',f.nome)+(f.preco?botao('Retirar da venda','retirar',f.nome):''):botao('Comprar · '+f.preco,'comprar',f.nome,f.dono)+`<input hidden type="number" value="${f.preco}">`}`)
    });
    return painel('Expedição de caça',porto(local),'<p>Uma unidade de cada fruta na frota online. A campanha solo usa seu próprio inventário. Explore uma vez a cada cinco minutos. A primeira busca encontra uma fruta se houver alguma disponível.</p>'+botao('Vasculhar a ilha','investigar','','','principal')+rel('Pistas',d.campanha.indicios.length+' ilhas')+fila(d.tesouros?.map(t=>rel('Relíquia única',porto(t.ilha))),'Procure uma relíquia por ilha.'))+'<div class="convite-mar">'+itens.join('')+'</div>';
 }
 function nuvem(){
   return (d?painel('Backup da campanha','Revisão local '+(localStorage.getItem(O.rev)||0),`<p>Salve a mochila, HP, progresso, diário, evolução, visual e mapa. O primeiro envio ativa o salvamento automático. Faça um envio manual antes de trocar de dispositivo. Ao restaurar, substituímos o progresso deste navegador.</p>${botao("Salvar agora","salvar","","","principal")}${botao("Restaurar última versão","restaurar")}${botao("Restaurar anterior","restaurar","anterior")}${botao('Gerar código privado','codigo')}<div id="chave"></div><p>${E(O.erro())}</p>`):ligar())+
    painel("Outro dispositivo","Vincular esta sessão",'<p>Entre no mesmo personagem e cole o código de uso único gerado no dispositivo original. Ele dá acesso à sua conta da frota e expira em cinco minutos. Nunca compartilhe.</p><input id="parear" autocomplete="off" type="password" placeholder="Código de pareamento">'+botao('Vincular e restaurar','vincular'));
 }
 function render(){
   $('sinal').textContent=d?'#'+d.eu+' · '+d.saldo+' dobrões · '+d.campanha.merito+' mérito':'Campanha individual';
   $('secoes').innerHTML=Object.entries(secoes).map(([k,v])=>`<a class="${pagina()===k?'principal':''}" href="#${k}">${v}</a>`).join('')+botao('Atualizar','listar');
   $('atual').innerHTML=pagina()==='nuvem'?nuvem():!d?ligar():({arena,politica,bolsa,frutos})[pagina()]();
 }
 async function acao(a,b,auto=false){
    if(ocupado)return;
    ocupado=true;
    const op=b?.dataset.op;
    let id=Number(b?.dataset.id)||undefined;
    const zona=b?.closest('article,.painel'),valor=Number(zona?.querySelector('input[type=number]')?.value)||0;
    try{
      if(a==='entrar'){await Frota.entrar();a='listar'}
      if(a==='salvar'){await O.salvar(true);recado("Backup salvo");return render()}
      if(a==='codigo'){
         await O.salvar(true);const r=await api('codigo');$('chave').innerHTML='<input readonly aria-label="Código privado">';$('chave').firstChild.value=r.codigo;return;
      }
      if(a==='vincular'){
         if(!confirm("Substituir o vínculo e a campanha local pela cópia do dispositivo original?"))return;
         return O.aplicar(await api(a,{nome:Era.nome},$('parear').value.trim()));
      }
      if(a==='restaurar'){
         if(!confirm("Substituir esta campanha pela versão salva na nuvem?"))return;
         return O.aplicar(await api("carregar",{op}));
      }
      if(a==='desafiar'&&!id)id=+$('alvo').value;
      if(a==='leiloar')id=+$('carga').value;
      if(['aceitar','filiacao','comer','render'].includes(a)&&!confirm('Confirmar '+(op||'rendição')+'? '+(a==='aceitar'&&op==='Abordagem'?'A derrota pode custar uma fruta não consumida.':a==='aceitar'&&op==='Cerco'?'A derrota custa o porto e de 2 a 7 minutos de prisão.':'')))return;
      if(a==='sentenca'&&prompt('A sentença encerra esta geração e libera seus poderes e mérito online. Digite CONFIRMO para continuar.')!=='CONFIRMO')return;
      const args={id,op:a==='sentenca'?'CONFIRMO':op,valor:a==='retirar'?0:valor,local:op==='Cerco'&&a==='desafiar'?b.nextElementSibling.value:local};
      if(a==='retirar')a='oferecer';
      const r=await api(a,args);ultimo=Date.now();
      const poderOnline=(r.frutas||[]).some(f=>f.ativo&&f.dono===r.eu);
      if(r.campanha&&B.estado().poderOnline!==poderOnline)B.mudar({poderOnline});
      if(a==='comer')B.cena("Poder da frota",op,"Fruta única consumida para a arena.");
      if(a==='investigar'&&r.campanha.indicios.length>=5&&new Set(r.campanha.indicios.map(t=>t.split('-')[0])).size>=5&&!B.estado().farol){
         B.mudar({farol:true,ilhas:[...(B.estado().ilhas||[]),{nome:"Farol do Horizonte",id:"farol",descricao:"O último guardião esconde um mapa sob a torre."}]});
         B.cena("Jornada final","Farol do Horizonte","O atlas revela o destino das pistas de cinco mares.");
      }
      const igual=d&&JSON.stringify(r.lutas)===JSON.stringify(d.lutas);
      d=r;
      if(!ouvindo)ouvindo=O.ouvir(()=>{if(pagina()==='arena'&&Date.now()-ultimo>350)acao('listar',null,true)});
      if(!auto||!igual){
        render();
        if(a==='golpe'){
           const corpo=$('atual').querySelector('.arena-fisica');corpo?.classList.add('ataque');
           Era.som('raio');if(Era.mov)$('atual').animate([{filter:'brightness(1.65)',transform:'translateX(5px)'},{transform:'translateX(-4px)'},{transform:'none'}],260)}
      }
      if(a==='desafiar'&&pagina()!=='arena')location.hash="arena";
      if(!auto&&!['listar','golpe'].includes(a))recado('Ação confirmada pela frota');
    }catch(e){if(!auto)recado(e.message)}
    finally{ocupado=false}
 }
 $('governo').onclick=e=>{const b=e.target.closest('[data-a]');if(b)acao(b.dataset.a,b)};
 addEventListener('hashchange',()=>{render();if(d)acao('listar')});
 render();if(Frota.inscrito())acao('listar');
 setInterval(()=>{if(d&&!document.hidden&&pagina()==='arena'&&Date.now()-ultimo>1900)acao('listar',null,true)},2100);
})();
