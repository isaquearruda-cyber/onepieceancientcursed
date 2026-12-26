-- A campanha online usa dobrões e objetos próprios. Nenhum valor recebido da mochila local entra aqui.
begin;
create table expedicao.atelie(
 jogador bigint primary key references expedicao.capitao,
 raca text, modelo jsonb, casa text, base boolean default false, loja text,
 cartaz integer default 0, proximo timestamptz
);
create table expedicao.obra(
 id bigint generated always as identity primary key,
 autor bigint not null references expedicao.capitao,
 dono bigint not null references expedicao.capitao,
 nome text not null, preco int check(preco between 1 and 5000), criado timestamptz default now()
);
create index prateleira on expedicao.obra(dono,id);
create table expedicao.pedido(
 id bigint generated always as identity primary key,
 cliente bigint not null references expedicao.capitao,
 nome text not null, valor int not null check(valor between 1 and 5000), prazo timestamptz default now()+interval '1 day'
);
create table expedicao.defesa(
 ilha text primary key references expedicao.porto, frota int default 0, cerco timestamptz,
 levante bigint[] default '{}', mandato bigint
);
alter table expedicao.atelie enable row level security;
alter table expedicao.obra enable row level security;
alter table expedicao.pedido enable row level security;
alter table expedicao.defesa enable row level security;
create function public.horizonte(segredo uuid,acao text,args jsonb default '{}')
returns jsonb language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare
 eu expedicao.capitao; ficha expedicao.atelie; p expedicao.porto; f expedicao.defesa;
 tarefa expedicao.pedido; bem expedicao.obra; sessao uuid; org text;
 n integer; custo integer; alvo bigint; lixo jsonb; recado text;
 produto text:=args->>'produto'; localidade text:=args->>'ilha';
begin
 if acao not in ('ver','grupo') then perform pg_advisory_xact_lock(87122712);end if;
 select * into eu from expedicao.capitao where chave=segredo for update;
 if eu.id is null or eu.suspenso>now() then raise exception 'Entre na frota com uma conta ativa';end if;
 select barco into sessao from expedicao.bordo where jogador=eu.id;
 if acao='grupo' then
   if length(args::text)>850 or jsonb_typeof(args->'modelo') is distinct from 'object'
      or coalesce(length(args->>'raca'),0) not between 1 and 38 then raise exception 'Visual inválido';end if;
   select jsonb_object_agg(key,value) into lixo from jsonb_each(args->'modelo')
     where (key in ('pele','cabelo','roupa','olhos','faixa') and value#>>'{}' ~ '^#[0-9a-fA-F]{6}$')
     or (key in ('altura','musculos','tatuagem','porte','penteado','olhar','traje','acessorio','chapeu') and value::text ~ '^[0-5]$');
   insert into expedicao.atelie(jogador,raca,modelo) values(eu.id,args->>'raca',lixo)
   on conflict(jogador) do update set raca=coalesce(expedicao.atelie.raca,excluded.raca),modelo=excluded.modelo
   where expedicao.atelie.modelo is distinct from excluded.modelo or expedicao.atelie.raca is null;
   return coalesce((select jsonb_agg(t) from (
     select c.id,c.nome,a.raca,a.modelo,b.sala from expedicao.capitao c left join expedicao.atelie a on a.jogador=c.id
     left join expedicao.bordo b on b.jogador=c.id
     where c.id<>eu.id and ((sessao is null and eu.bando<>'' and c.bando=eu.bando) or b.barco=sessao)
     order by c.pontos desc,c.id limit 11)t),'[]');
 end if;
 if sessao is not null then raise exception 'Aguarde o desembarque';end if;
 if acao<>'ver' and exists(select 1 from expedicao.campanha where jogador=eu.id and preso>now()) then raise exception 'Você está preso';end if;
 insert into expedicao.atelie(jogador) values(eu.id) on conflict do nothing;
 select * into ficha from expedicao.atelie where jogador=eu.id;
 select c.org into org from expedicao.campanha c where jogador=eu.id;
 perform set_config('expedicao.origem','porto '||acao,true);
 alvo:=(args->>'id')::bigint; n:=(args->>'valor')::int;
 if acao in ('pedido','criar') and coalesce(produto,'') not in ('Bússola de prata','Lâmina azul','Vela de seda','Kit de resgate','Carga de especiarias') then raise exception 'Escolha um artigo';end if;
 if acao in ('pedido','anunciar') and (n is null or n not between 1 and 5000) then raise exception 'Use de 1 a 5.000 dobrões';end if;
 if acao in ('loja','casa','base','criar','ilegal') then
   if acao='loja' then
     if coalesce(length(trim(args->>'titulo')),0) not between 2 and 28 then raise exception 'Use de 2 a 28 caracteres';end if;
     custo:=case when ficha.loja is null then 10 else 0 end;
     update expedicao.atelie set loja=trim(args->>'titulo') where jogador=eu.id;
   elsif acao='casa' then
     if ficha.casa is not null or not exists(select 1 from expedicao.rota where origem=localidade or rota.alvo=localidade) then raise exception 'Escolha um porto para sua primeira casa';end if;
     custo:=30;update expedicao.atelie set casa=localidade where jogador=eu.id;
   elsif acao='base' then
     if ficha.casa is null or ficha.base then raise exception 'Precisa de uma casa sem melhorias';end if;
     custo:=45;update expedicao.atelie set base=true where jogador=eu.id;
   else
     if ficha.proximo>now() then raise exception 'A oficina precisa de 15 segundos entre trabalhos';end if;
     custo:=case when acao='ilegal' then 2 when ficha.base then 5 when ficha.casa is not null then 7 else 9 end;
     if acao='ilegal' then
       produto:='Carga de especiarias';
       update expedicao.atelie set cartaz=cartaz+25000 where jogador=eu.id;
       recado:='Contrabando no cais. A recompensa por '||eu.nome||' aumentou em 25.000 B.';
     end if;
     insert into expedicao.obra(autor,dono,nome) values(eu.id,eu.id,produto);
     update expedicao.atelie set proximo=now()+interval '15 seconds' where jogador=eu.id;
   end if;
   if custo>eu.saldo then raise exception 'Faltam dobrões';end if;
   update expedicao.capitao set saldo=saldo-custo where id=eu.id;
 elsif acao='anunciar' or acao='recolher' then
   if ficha.loja is null then raise exception 'Abra sua loja primeiro';end if;
   update expedicao.obra set preco=case when acao='anunciar' then n end where dono=eu.id and id=alvo;
   if not found then raise exception 'Artigo indisponível';end if;
 elsif acao='comprar' then
   select * into bem from expedicao.obra where id=alvo for update;
   if bem.preco is null or bem.dono=eu.id or bem.preco>eu.saldo or n is distinct from bem.preco then raise exception 'Confira o anúncio e seu saldo';end if;
   update expedicao.capitao set saldo=saldo-bem.preco where id=eu.id;
   update expedicao.capitao set saldo=saldo+bem.preco where id=bem.dono;
   update expedicao.obra set preco=null,dono=eu.id where id=bem.id;
 elsif acao='pedido' then
   if n>eu.saldo or (select count(*) from expedicao.pedido where cliente=eu.id)>=5 then raise exception 'Confira o saldo e o limite de cinco pedidos';end if;
   update expedicao.capitao set saldo=saldo-n where id=eu.id;
   insert into expedicao.pedido(cliente,nome,valor) values(eu.id,produto,n);
 elsif acao in ('cancelar','entregar') then
   select * into tarefa from expedicao.pedido where id=alvo for update;
   if tarefa.id is null then raise exception 'Pedido encerrado';end if;
   if acao='entregar' then
     if tarefa.cliente=eu.id or tarefa.prazo<=now() then raise exception 'Pedido indisponível';end if;
     update expedicao.obra set dono=tarefa.cliente where id=(select id from expedicao.obra where dono=eu.id and preco is null and nome=tarefa.nome order by id limit 1);
     if not found then raise exception 'Falta uma peça fora da vitrine';end if;
   elsif tarefa.cliente<>eu.id then raise exception 'Somente o cliente pode cancelar';end if;
   update expedicao.capitao set saldo=saldo+tarefa.valor where id=eu.id;
   delete from expedicao.pedido where id=tarefa.id;
 elsif acao in ('armar','levante','cerco') then
   select * into p from expedicao.porto where ilha=localidade for update;
   if p.comandante is null then raise exception 'É preciso um porto ocupado';end if;
   insert into expedicao.defesa(ilha,mandato) values(p.ilha,p.comandante) on conflict(ilha)
    do update set mandato=excluded.mandato,levante='{}',frota=0,cerco=null where expedicao.defesa.mandato is distinct from excluded.mandato;
   select * into f from expedicao.defesa where ilha=p.ilha;
   if acao='levante' then
     if p.comandante=eu.id or eu.id=any(f.levante) or f.cerco>now() then raise exception 'Adesão indisponível';end if;
     if cardinality(f.levante)+1>=3+f.frota then
       update expedicao.porto set comandante=null,lado='Livre',quando=now() where ilha=p.ilha;
       update expedicao.defesa set frota=0,levante='{}',mandato=null where ilha=p.ilha;
       recado:='Levante em '||p.ilha||'. O porto se declarou livre.';
     else update expedicao.defesa set levante=array_append(levante,eu.id) where ilha=p.ilha;end if;
   else
     if p.comandante<>eu.id then raise exception 'Apenas o comandante pode ordenar a defesa';end if;
     if acao='armar' then
        if f.frota>=3 then raise exception 'Frota completa';end if;
        update expedicao.provincia set caixa=caixa-5 where ilha=p.ilha and governador=eu.id and caixa>=5;
        if not found then raise exception 'São necessários 5 dobrões em impostos';end if;
        update expedicao.defesa set frota=frota+1 where ilha=p.ilha;
     else
        if coalesce(org,'') not in ('Marinha','Cipher Pol') or f.frota<3 or f.cerco>now() then raise exception 'Exige Marinha ou Cipher Pol e três esquadras disponíveis';end if;
        update expedicao.defesa set frota=0,levante='{}',cerco=now()+interval '2 hours' where ilha=p.ilha;
        recado:='Buster Call em '||p.ilha||'. Os levantes foram suspensos por duas horas.';
     end if;
   end if;
 elsif acao is distinct from 'ver' then raise exception 'Ação inválida';end if;
 if recado is not null then insert into expedicao.noticia(texto) values(recado);end if;
 if acao<>'ver' then perform expedicao.avisar('grand-line');end if;
 return jsonb_build_object('eu',eu.id,'saldo',(select saldo from expedicao.capitao where id=eu.id),
   'perfil',(select to_jsonb(a)-'modelo' from expedicao.atelie a where jogador=eu.id),
   'artigos',(select jsonb_agg(t) from (
     select o.id,o.nome,o.dono,o.preco,c.nome autor,a.loja from expedicao.obra o join expedicao.capitao c on c.id=o.autor join expedicao.atelie a on a.jogador=o.dono
     where o.dono=eu.id or o.preco is not null order by (o.dono=eu.id) desc,o.id desc limit 300)t),
   'pedidos',(select jsonb_agg(t) from (select j.*,c.nome cliente_nome from expedicao.pedido j join expedicao.capitao c on c.id=j.cliente
     where j.cliente=eu.id or prazo>now() order by (j.cliente=eu.id) desc,j.id desc limit 80)t),
   'portos',(select jsonb_agg(t) from (select q.ilha,q.comandante,q.lado,coalesce(v.caixa,0) caixa,coalesce(d.frota,0) frota,coalesce(eu.id=any(d.levante),false) apoiou,
       coalesce(cardinality(d.levante),0) apoio,d.cerco,case when org='Cipher Pol' then (select string_agg(c.nome,', ') from expedicao.capitao c where c.id=any(d.levante)) end informe
     from expedicao.porto q left join expedicao.defesa d on d.ilha=q.ilha and d.mandato=q.comandante left join expedicao.provincia v on v.ilha=q.ilha and v.governador=q.comandante
     where q.comandante is not null)t),
   'procurados',(select jsonb_agg(t) from (select c.nome,a.cartaz from expedicao.atelie a join expedicao.capitao c on c.id=a.jogador where a.cartaz>0 order by a.cartaz desc limit 12)t));
end $$;
revoke all on function public.horizonte(uuid,text,jsonb) from public;
grant execute on function public.horizonte(uuid,text,jsonb) to anon,authenticated;
notify pgrst,'reload schema';
commit;
