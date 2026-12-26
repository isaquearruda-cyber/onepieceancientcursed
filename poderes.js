// Catálogo de poderes da campanha solo. Cada prova exige uma vitória com a técnica ativa.
window.Poderes=(()=>{
 const dados=[
  ['Maré','Paramecia','Pulso oceânico',1.75,'kraken','Kraken Abissal','Recupera 40 HP.','#56dcff'],
  ['Cristal','Paramecia','Muralha de cristal',1.6,'guardiao','Guardião de ametista','Ergue cobertura de cristal e protege neste turno.','#ca9aff'],
  ['Sol','Logia','Erupção solar',2.28,'almirante','Almirante Silas','Onda de calor que atravessa a linha inimiga.','#ffb634'],
  ['Névoa','Logia','Véu das docas',1.7,'espectro','Capitão Sem-Lua','Reduz a fúria inimiga em 18.','#ede4ff'],
  ['Lince','Zoan','Garras do crepúsculo',1.86,'tigre','Tigre de presas douradas','Assume a forma felina e reforça seus dois próximos ataques.','#ff9f65'],
  ['Condor','Zoan','Rasante da montanha',1.69,'dinossauro','Tirano da cratera','Transforma-se e recupera 15 de energia.','#72baff'],
  ['Raízes','Paramecia','Jardim de espinhos',1.56,'serpente','Serpente de coral','Raízes prendem o alvo e causam 16 de dano por dois turnos.','#71ff9c']
 ].map(([nome,tipo,golpe,poder,alvo,chefe,descricao,cor])=>({nome,tipo,golpe,poder,alvo,chefe,descricao,cor}));
 const ler=nome=>dados.find(f=>f.nome===nome);
 function catalogo(s){
   const f=ler(s.fruta);
   return '<div class="frutos-solo">'+dados.map((o,i)=>{
     const tem=s.frutas.includes(o.nome);
     return `<div title="${tem?o.tipo:'Não identificada'}"><i style="--fruto:${tem?o.cor:'#010816'};--aspecto:${36+i*4}%"></i>${tem?o.nome:'???'}</div>`
   }).join('')+'</div>'+(f?`<p>${f.tipo} · ${f.golpe}<br>${f.descricao} ${f.tipo==='Logia'?'Esquiva de golpes comuns sem Haki nos turnos pares.':''}</p><p>Maestria ${Math.min(10,s.maestria||0)}/10</p>${s.desperta||s.prova===f.nome?'✓ Prova de despertar concluída':'<p>Use sua fruta e salve a vitória sobre '+f.chefe+'.</p><a href="batalha.html?chefe='+f.alvo+'&rank=B&prova=1">Prova de despertar ›</a>'}`:'<p>Encontre as frutas para revelar seus nomes.</p>');
 }
 function ativar(j,f){
   j.poderUsado=f.nome;
   document.body.dataset.poder=f.tipo;
   document.body.style.setProperty('--aura',f.cor);
   if(f.nome==='Maré')j.playerHp=Math.min(j.playerMaxHp,j.playerHp+40);
   if(f.nome==='Cristal'){j.defendendo=true;j.abrigo=Math.max(1,j.abrigo)}
   if(f.nome==='Névoa')j.enemyEne=Math.max(0,j.enemyEne-18);
   if(f.nome==='Condor')j.playerEne+=15;
   if(f.nome==='Raízes')j.raizes=2;
   if(f.tipo==='Zoan'){
      j.forma=2;document.dispatchEvent(new CustomEvent('forma',{detail:f.nome}))
   }
 }
 return {dados,ler,catalogo,ativar}
})();
