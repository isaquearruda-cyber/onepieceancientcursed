-- Campanha separada dos cadastros legados. A chave de capitão nunca aparece em respostas públicas.
begin;
create schema expedicao;
revoke all on schema expedicao from public, anon, authenticated;
create table expedicao.capitao (
  id bigint generated always as identity primary key,
  chave uuid unique not null,
  nome text not null check(length(nome) between 1 and 42),
  bando text not null default '',
  lado text check(lado in ('Marinha','Piratas')),
  pontos int not null default 0,
  saldo int not null default 120 check(saldo>=0),
  atividade timestamptz, combate timestamptz, mensagem timestamptz,
  contato timestamptz not null default now(), x int, y int
);
create table expedicao.carga (
  id bigint generated always as identity primary key,
  dono bigint not null references expedicao.capitao(id),
  tipo int not null check(tipo between 0 and 4),
  preco int check(preco between 1 and 10000),
  retirado boolean not null default false,
  atualizado timestamptz not null default now()
);
create index carga_carteira on expedicao.carga(dono) where not retirado;
create table expedicao.carta (
  id bigint generated always as identity primary key,
  origem bigint not null references expedicao.capitao(id),
  destino bigint not null references expedicao.capitao(id),
  texto text not null check(length(texto) between 1 and 400),
  quando timestamptz not null default now()
);
create index caixa_entrada on expedicao.carta(destino,id desc);
create index caixa_saida on expedicao.carta(origem,id desc);
create table expedicao.porto (
  ilha text primary key, lado text not null, comandante bigint references expedicao.capitao(id),
  quando timestamptz not null default now()
);
create table expedicao.noticia (
  id bigint generated always as identity primary key, texto text not null,
  quando timestamptz not null default now()
);
create table expedicao.participacao (
  rodada bigint not null, jogador bigint references expedicao.capitao(id),
  primary key (rodada,jogador)
);
create index capitais on expedicao.capitao(pontos desc);
create index ativos on expedicao.capitao(contato desc);
alter table expedicao.capitao enable row level security;
alter table expedicao.carga enable row level security;
alter table expedicao.carta enable row level security;
alter table expedicao.porto enable row level security;
alter table expedicao.noticia enable row level security;
alter table expedicao.participacao enable row level security;
revoke all on all tables in schema expedicao from public, anon, authenticated;

create function public.mare(segredo uuid, acao text, args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
  eu expedicao.capitao;
  lote expedicao.carga;
  hora bigint := floor(extract(epoch from now())/3600);
  ilha text := args->>'ilha';
  valor int;
  lado_atual text;
  recibo jsonb;
  resumo text;
  navios jsonb;
begin
  if segredo is null or length(args::text)>1800 then raise exception 'Pedido inválido'; end if;
  -- A ordem dos bloqueios também protege compras recíprocas e duas abas concorrentes.
  if acao in ('comprar','retirar','vender','cancelar','vitoria') then
    perform pg_advisory_xact_lock(87122712);
  end if;
  select * into eu from expedicao.capitao where chave=segredo for update;
  if eu.id is null then
    if acao<>'entrar' or coalesce(trim(args->>'nome'),'')='' then raise exception 'Entre na frota primeiro'; end if;
    insert into expedicao.capitao(chave,nome,bando) values(segredo,left(trim(args->>'nome'),42),left(coalesce(args->>'bando',''),48)) returning * into eu;
  end if;
  if acao='posicao' then
    if args->>'x' is null then
      update expedicao.capitao set x=null,y=null where id=eu.id;
      return '[]'::jsonb;
    end if;
    update expedicao.capitao set x=least(5200,greatest(0,(args->>'x')::int)),y=least(3400,greatest(0,(args->>'y')::int)),contato=now() where id=eu.id;
    select jsonb_agg(t) into navios from (select id,nome,lado,x,y from expedicao.capitao where id<>eu.id and x is not null and contato>now()-interval '12 seconds' order by contato desc limit 60)t;
    return coalesce(navios,'[]'::jsonb);
  end if;
  if acao='entrar' then
    update expedicao.capitao set bando=left(trim(coalesce(args->>'bando','')),48) where id=eu.id;
  elsif acao='enviar' then
    if eu.mensagem>now()-interval '2 seconds' then raise exception 'Aguarde dois segundos entre mensagens'; end if;
    if coalesce(trim(args->>'texto'),'')='' or eu.id=(args->>'destino')::bigint then raise exception 'Confira a mensagem e o destino'; end if;
    insert into expedicao.carta(origem,destino,texto) values(eu.id,(args->>'destino')::bigint,trim(args->>'texto'));
    update expedicao.capitao set mensagem=now() where id=eu.id;
  elsif acao='lado' then
    if eu.lado is not null then raise exception 'Bandeira já definida'; end if;
    update expedicao.capitao set lado=args->>'lado' where id=eu.id;
  elsif acao='vitoria' then
    if eu.combate>now()-interval '25 seconds' then raise exception 'Aguarde 25 s entre vitórias da frota'; end if;
    if ilha is not null then
      if eu.lado is null then raise exception 'Escolha uma bandeira na aba Guerra'; end if;
      if not (ilha=any(string_to_array('east-foosha east-shells east-orange east-syrup east-baratie east-arlong east-loguetown north-flevance north-lvneel north-spider north-minion south-baterilla south-karate south-torino south-briss west-ohara west-ilusia west-thriller west-kano reverse-canal-east reverse-canal-north reverse-canal-south reverse-canal-west reverse-reverse-mountain reverse-twin-cape calm-amazon-lily calm-rusukaina calm-ninho-reis paraiso-whisky-peak paraiso-little-garden paraiso-drum paraiso-alabasta paraiso-jaya paraiso-water-seven paraiso-enies-lobby paraiso-thriller-bark-grand paraiso-sabaody skypiea-angel-island skypiea-upper-yard skypiea-weatheria skypiea-birka novo-fishman-island novo-punk-hazard novo-dressrosa novo-zou novo-whole-cake novo-wano novo-egghead novo-elbaf red-mariejois red-reverse-red red-red-port',' '))) then raise exception 'Porto desconhecido'; end if;
      select lado into lado_atual from expedicao.porto where porto.ilha=(args->>'ilha') for update;
      if lado_atual=eu.lado then raise exception 'Porto já está sob sua bandeira'; end if;
      if exists(select 1 from expedicao.porto where porto.ilha=(args->>'ilha') and quando>now()-interval '3 minutes') then raise exception 'O porto ainda está em trégua'; end if;
      insert into expedicao.porto values(ilha,eu.lado,eu.id,now())
        on conflict on constraint porto_pkey do update set lado=eu.lado,comandante=eu.id,quando=now();
      resumo:=eu.nome||' conquistou '||ilha||' para '||eu.lado||'.';
    elsif args->>'rodada' is not null then
      if (args->>'rodada')::bigint<>hora then raise exception 'Evento encerrado'; end if;
      if exists(select 1 from expedicao.participacao where rodada=hora and jogador=eu.id) then raise exception 'Evento já creditado'; end if;
      insert into expedicao.participacao values(hora,eu.id);
      resumo:=eu.nome||' venceu o chefe do evento mundial.';
    else raise exception 'Escolha uma expedição'; end if;
    update expedicao.capitao set pontos=pontos+100,saldo=saldo+40,combate=now() where id=eu.id;
    insert into expedicao.carga(dono,tipo) values(eu.id,floor(random()*5)::int);
  elsif acao='coletar' then
    if eu.atividade>now()-interval '24 hours' then raise exception 'Suprimento diário já recebido'; end if;
    insert into expedicao.carga(dono,tipo) values(eu.id,floor(random()*5)::int);
    update expedicao.capitao set atividade=now() where id=eu.id;
  elsif acao in ('comprar','vender','cancelar','retirar') then
    select * into lote from expedicao.carga where id=(args->>'id')::bigint and not retirado for update;
    if not found then raise exception 'Carga indisponível'; end if;
    if acao='comprar' then
      if lote.dono=eu.id or lote.preco is null or lote.preco is distinct from (args->>'preco')::int or lote.dono is distinct from (args->>'dono')::bigint then raise exception 'Oferta alterada ou encerrada';end if;
      if eu.saldo<lote.preco then raise exception 'Dobrões insuficientes'; end if;
      update expedicao.capitao set saldo=saldo-lote.preco where id=eu.id;
      update expedicao.capitao set saldo=saldo+lote.preco where id=lote.dono;
      update expedicao.carga set dono=eu.id,preco=null,atualizado=now() where id=lote.id;
      resumo:=eu.nome||' comprou uma carga por '||lote.preco||' dobrões.';
    else
      if lote.dono<>eu.id then raise exception 'Carga de outra tripulação'; end if;
      if acao='vender' then
        valor:=(args->>'preco')::int;
        if valor is null or valor not between 1 and 10000 or lote.preco is not null then raise exception 'Confira a oferta';end if;
        update expedicao.carga set preco=valor,atualizado=now() where id=lote.id;
      elsif acao='cancelar' then
        update expedicao.carga set preco=null where id=lote.id;
      else
        if lote.preco is not null then raise exception 'Cancele a venda antes de retirar'; end if;
        update expedicao.carga set retirado=true,atualizado=now() where id=lote.id;
        recibo:=jsonb_build_object('id',lote.id,'tipo',lote.tipo);
      end if;
    end if;
  elsif acao='recibo' then
    select jsonb_build_object('id',id,'tipo',tipo) into recibo from expedicao.carga where id=(args->>'id')::bigint and dono=eu.id and retirado;
  elsif acao<>'painel' then raise exception 'Comando desconhecido'; end if;
  if resumo is not null then insert into expedicao.noticia(texto) values(resumo);end if;
  select * into eu from expedicao.capitao where id=eu.id;
  return jsonb_build_object(
    'eu',jsonb_build_object('id',eu.id,'nome',eu.nome,'lado',eu.lado,'saldo',eu.saldo,'pontos',eu.pontos,'bando',eu.bando,'coletar',eu.atividade is null or eu.atividade<=now()-interval '24 hours'),
    'recibo',recibo,'rodada',hora,'vencedores',(select count(*) from expedicao.participacao where rodada=hora),
    'venceu',exists(select 1 from expedicao.participacao where rodada=hora and jogador=eu.id),
    'ranking',(select jsonb_agg(t) from (select id,nome,pontos,bando,lado from expedicao.capitao order by pontos desc,id limit 100)t),
    'bandos',(select jsonb_agg(t) from (select bando,sum(pontos) pontos from expedicao.capitao where bando<>'' group by bando order by pontos desc,bando limit 50)t),
    'portos',(select jsonb_agg(t) from (select porto.ilha as codigo,lado,comandante,quando from expedicao.porto)t),
    'ofertas',(select jsonb_agg(t) from (select id,tipo,preco,dono from expedicao.carga where not retirado and (preco is not null or dono=eu.id) order by (dono=eu.id) desc,atualizado desc limit 160)t),
    'mensagens',(select jsonb_agg(t) from (select c.id,c.texto,c.quando,c.origem,c.destino,a.nome as autor,b.nome as receptor from expedicao.carta c join expedicao.capitao a on a.id=c.origem join expedicao.capitao b on b.id=c.destino where origem=eu.id or destino=eu.id order by c.id desc limit 60)t),
    'jornal',(select jsonb_agg(t) from (select texto,quando from expedicao.noticia order by id desc limit 30)t)
  );
end;
$$;
revoke all on function public.mare(uuid,text,jsonb) from public;
grant execute on function public.mare(uuid,text,jsonb) to anon, authenticated;
notify pgrst, 'reload schema';
commit;
