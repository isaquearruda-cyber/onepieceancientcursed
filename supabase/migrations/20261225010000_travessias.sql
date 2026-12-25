begin;
create table expedicao.rota (origem text, alvo text, distancia int not null, primary key(origem,alvo));
insert into expedicao.rota values
('east-foosha','east-shells',1),
('east-foosha','east-orange',2),
('east-foosha','east-syrup',3),
('east-foosha','east-loguetown',6),
('east-shells','east-syrup',2),
('east-orange','east-shells',1),
('east-orange','east-syrup',1),
('east-baratie','east-foosha',4),
('east-baratie','east-shells',3),
('east-baratie','east-orange',2),
('east-baratie','east-syrup',1),
('east-baratie','east-loguetown',2),
('east-arlong','east-foosha',5),
('east-arlong','east-shells',4),
('east-arlong','east-orange',3),
('east-arlong','east-syrup',2),
('east-arlong','east-baratie',1),
('east-arlong','east-loguetown',1),
('east-loguetown','east-shells',5),
('east-loguetown','east-orange',4),
('east-loguetown','east-syrup',3),
('north-flevance','north-lvneel',1),
('north-flevance','north-spider',2),
('north-flevance','north-minion',3),
('north-lvneel','north-spider',1),
('north-lvneel','north-minion',2),
('north-minion','north-spider',1),
('south-baterilla','south-karate',1),
('south-baterilla','south-torino',2),
('south-baterilla','south-briss',3),
('south-karate','south-torino',1),
('south-briss','south-karate',2),
('south-briss','south-torino',1),
('west-ohara','west-thriller',3),
('west-ilusia','west-ohara',1),
('west-ilusia','west-thriller',2),
('west-ilusia','west-kano',1),
('west-kano','west-ohara',2),
('west-kano','west-thriller',1),
('reverse-canal-east','reverse-canal-north',1),
('reverse-canal-east','reverse-canal-south',2),
('reverse-canal-east','reverse-canal-west',3),
('reverse-canal-east','reverse-reverse-mountain',4),
('reverse-canal-east','reverse-twin-cape',5),
('reverse-canal-north','reverse-canal-south',1),
('reverse-canal-north','reverse-canal-west',2),
('reverse-canal-north','reverse-reverse-mountain',3),
('reverse-canal-north','reverse-twin-cape',4),
('reverse-canal-south','reverse-canal-west',1),
('reverse-canal-south','reverse-reverse-mountain',2),
('reverse-canal-south','reverse-twin-cape',3),
('reverse-canal-west','reverse-reverse-mountain',1),
('reverse-canal-west','reverse-twin-cape',2),
('reverse-reverse-mountain','reverse-twin-cape',1),
('calm-amazon-lily','calm-rusukaina',1),
('calm-amazon-lily','calm-ninho-reis',2),
('calm-ninho-reis','calm-rusukaina',1),
('paraiso-little-garden','paraiso-whisky-peak',1),
('paraiso-little-garden','paraiso-water-seven',4),
('paraiso-little-garden','paraiso-thriller-bark-grand',6),
('paraiso-little-garden','paraiso-sabaody',7),
('paraiso-drum','paraiso-whisky-peak',2),
('paraiso-drum','paraiso-little-garden',1),
('paraiso-drum','paraiso-jaya',2),
('paraiso-drum','paraiso-water-seven',3),
('paraiso-drum','paraiso-enies-lobby',4),
('paraiso-drum','paraiso-thriller-bark-grand',5),
('paraiso-drum','paraiso-sabaody',6),
('paraiso-alabasta','paraiso-whisky-peak',3),
('paraiso-alabasta','paraiso-little-garden',2),
('paraiso-alabasta','paraiso-drum',1),
('paraiso-alabasta','paraiso-jaya',1),
('paraiso-alabasta','paraiso-water-seven',2),
('paraiso-alabasta','paraiso-enies-lobby',3),
('paraiso-alabasta','paraiso-thriller-bark-grand',4),
('paraiso-alabasta','paraiso-sabaody',5),
('paraiso-jaya','paraiso-whisky-peak',4),
('paraiso-jaya','paraiso-little-garden',3),
('paraiso-jaya','paraiso-water-seven',1),
('paraiso-jaya','paraiso-thriller-bark-grand',3),
('paraiso-jaya','paraiso-sabaody',4),
('paraiso-water-seven','paraiso-whisky-peak',5),
('paraiso-enies-lobby','paraiso-whisky-peak',6),
('paraiso-enies-lobby','paraiso-little-garden',5),
('paraiso-enies-lobby','paraiso-jaya',2),
('paraiso-enies-lobby','paraiso-water-seven',1),
('paraiso-enies-lobby','paraiso-thriller-bark-grand',1),
('paraiso-enies-lobby','paraiso-sabaody',2),
('paraiso-thriller-bark-grand','paraiso-whisky-peak',7),
('paraiso-thriller-bark-grand','paraiso-water-seven',2),
('paraiso-sabaody','paraiso-whisky-peak',8),
('paraiso-sabaody','paraiso-water-seven',3),
('paraiso-sabaody','paraiso-thriller-bark-grand',1),
('skypiea-angel-island','skypiea-upper-yard',1),
('skypiea-angel-island','skypiea-weatheria',2),
('skypiea-angel-island','skypiea-birka',3),
('skypiea-upper-yard','skypiea-weatheria',1),
('skypiea-birka','skypiea-upper-yard',2),
('skypiea-birka','skypiea-weatheria',1),
('novo-fishman-island','novo-punk-hazard',1),
('novo-fishman-island','novo-zou',3),
('novo-fishman-island','novo-whole-cake',4),
('novo-fishman-island','novo-wano',5),
('novo-punk-hazard','novo-zou',2),
('novo-punk-hazard','novo-whole-cake',3),
('novo-punk-hazard','novo-wano',4),
('novo-dressrosa','novo-fishman-island',2),
('novo-dressrosa','novo-punk-hazard',1),
('novo-dressrosa','novo-zou',1),
('novo-dressrosa','novo-whole-cake',2),
('novo-dressrosa','novo-wano',3),
('novo-dressrosa','novo-egghead',4),
('novo-dressrosa','novo-elbaf',5),
('novo-whole-cake','novo-zou',1),
('novo-wano','novo-zou',2),
('novo-wano','novo-whole-cake',1),
('novo-egghead','novo-fishman-island',6),
('novo-egghead','novo-punk-hazard',5),
('novo-egghead','novo-zou',3),
('novo-egghead','novo-whole-cake',2),
('novo-egghead','novo-wano',1),
('novo-egghead','novo-elbaf',1),
('novo-elbaf','novo-fishman-island',7),
('novo-elbaf','novo-punk-hazard',6),
('novo-elbaf','novo-zou',4),
('novo-elbaf','novo-whole-cake',3),
('novo-elbaf','novo-wano',2),
('red-mariejois','red-reverse-red',1),
('red-mariejois','red-red-port',2),
('red-red-port','red-reverse-red',1),
('east-loguetown','reverse-canal-east',2),
('north-minion','reverse-canal-north',2),
('south-briss','reverse-canal-south',2),
('west-kano','reverse-canal-west',2),
('reverse-twin-cape','paraiso-whisky-peak',1),
('paraiso-jaya','skypiea-angel-island',2),
('paraiso-sabaody','novo-fishman-island',2),
('paraiso-sabaody','red-red-port',1),
('red-red-port','novo-punk-hazard',3),
('red-reverse-red','reverse-reverse-mountain',1),
('east-loguetown','calm-ninho-reis',4),
('south-baterilla','calm-amazon-lily',3),
('paraiso-sabaody','calm-amazon-lily',2),
('west-kano','calm-ninho-reis',5),
('north-minion','calm-ninho-reis',5),
('calm-ninho-reis','novo-egghead',5);
create table expedicao.viagem (
 codigo uuid primary key default gen_random_uuid(), capitao bigint not null references expedicao.capitao,
 origem text not null, alvo text not null, nivel int not null, horas int not null,
 inicio timestamptz, fim timestamptz, criada timestamptz default now(),
 casco int default 100, inimigo int default 0, onda bigint default 0,
 cor text, simbolo text
);
create table expedicao.bordo (
 jogador bigint primary key references expedicao.capitao, barco uuid references expedicao.viagem on delete cascade,
 sala text default 'Convés', acao timestamptz
);
create index tripulantes on expedicao.bordo(barco);
create table expedicao.voto (eleitor bigint primary key references expedicao.capitao, candidato bigint references expedicao.capitao);
create table expedicao.pacto (origem text, alvo text, acordo text, primary key(origem,alvo));
create table expedicao.mestre (jogador bigint primary key references expedicao.capitao);
create table expedicao.criacao (id bigint generated always as identity primary key, tipo text not null, nome text not null, descricao text, valor int, autor bigint references expedicao.capitao, ativa boolean default true);
create table expedicao.conclusao (obra bigint references expedicao.criacao, jogador bigint references expedicao.capitao, primary key(obra,jogador));
alter table expedicao.capitao add column suspenso timestamptz;
alter table expedicao.rota enable row level security;
alter table expedicao.viagem enable row level security;
alter table expedicao.bordo enable row level security;
alter table expedicao.voto enable row level security;
alter table expedicao.pacto enable row level security;
alter table expedicao.mestre enable row level security;
alter table expedicao.criacao enable row level security;
alter table expedicao.conclusao enable row level security;
revoke all on all tables in schema expedicao from public,anon,authenticated;
create view expedicao.lider as
 select distinct on(c.bando) c.bando,c.id,c.nome,count(*) votos from expedicao.voto v
 join expedicao.capitao c on c.id=v.candidato join expedicao.capitao e on e.id=v.eleitor
 where c.bando<>'' and c.bando=e.bando group by c.bando,c.id order by c.bando,count(*) desc,c.id;
alter function public.mare(uuid,text,jsonb) set schema expedicao;
revoke all on function expedicao.mare(uuid,text,jsonb) from public,anon,authenticated;

create function public.mare(segredo uuid, acao text, args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path = pg_catalog, pg_temp as $$
declare
 eu expedicao.capitao;
 v expedicao.viagem;
 obr expedicao.criacao;
 resp jsonb:='{}';
 dest bigint;
 n int;
 d int;
 evento bigint;
 adm boolean;
begin
 if segredo is null or acao is null or args is null or length(args::text)>1800 then raise exception 'Pedido inválido'; end if;
 if acao in ('comprar','retirar','vender','cancelar','vitoria','premiar','suspender','resgatar') then perform pg_advisory_xact_lock(87122712); end if;
 if acao in ('preparar','embarcar','zarpar','sair','desembarcar','entrar') then perform pg_advisory_xact_lock(87122713); end if;
 select * into eu from expedicao.capitao where chave=segredo for update;
 if eu.id is null then
   if acao<>'entrar' then raise exception 'Entre na frota primeiro'; end if;
   resp:=expedicao.mare(segredo,acao,args);
   select * into eu from expedicao.capitao where chave=segredo;
 end if;
 if eu.suspenso>now() and acao not in ('estado','sair','desembarcar') then raise exception 'Participação suspensa pela administração'; end if;
 adm:=exists(select 1 from expedicao.mestre where jogador=eu.id);
 select t.* into v from expedicao.viagem t join expedicao.bordo b on t.codigo=b.barco where b.jogador=eu.id;
 if v.inicio is null and v.criada<=now()-interval '30 minutes' then
   delete from expedicao.viagem where codigo=v.codigo and inicio is null;
   v:=null;
 end if;
 if v.codigo is not null and acao not in ('estado','sair','desembarcar','zarpar','sala','canhao','reparar') then
   raise exception 'Você está a bordo. Volte ao navio.';
 end if;
 if acao='preparar' then
   select distancia into d from expedicao.rota where (origem=args->>'origem' and alvo=args->>'alvo') or (origem=args->>'alvo' and alvo=args->>'origem');
   n:=(args->>'nivel')::int;
   if d is null or n is null or n not between 0 and 4 then raise exception 'Rota ou embarcação inválida'; end if;
   insert into expedicao.viagem(capitao,origem,alvo,nivel,horas,cor,simbolo)
   values(eu.id,args->>'origem',args->>'alvo',n,ceil((d*6+ceil(d/2.0)*3)*(array[1,.92,.85,.75,.65])[n+1]),left(args->>'cor',7),left(args->>'simbolo',2)) returning * into v;
   insert into expedicao.bordo(jogador,barco) values(eu.id,v.codigo);
 elsif acao='consultar' then
   select * into v from expedicao.viagem where codigo=(args->>'codigo')::uuid and inicio is null and criada>now()-interval '30 minutes';
   if v.codigo is null then raise exception 'Convite expirado ou embarcação em viagem'; end if;
   return jsonb_build_object('origem',v.origem,'alvo',v.alvo,'horas',v.horas,'nome',(select nome from expedicao.capitao where id=v.capitao));
 elsif acao='embarcar' then
   select * into v from expedicao.viagem where codigo=(args->>'codigo')::uuid and inicio is null and criada>now()-interval '30 minutes' for update;
   if v.codigo is null or (select count(*) from expedicao.bordo where barco=v.codigo)>=12 then raise exception 'Convite indisponível ou navio cheio'; end if;
   insert into expedicao.bordo(jogador,barco) values(eu.id,v.codigo);
 elsif acao='zarpar' then
   if v.capitao is distinct from eu.id or v.inicio is not null then raise exception 'Somente o capitão pode iniciar a rota'; end if;
   update expedicao.viagem set inicio=now(),fim=now()+make_interval(hours=>horas) where codigo=v.codigo returning * into v;
 elsif acao='sair' then
   if v.inicio is not null then raise exception 'A viagem já começou'; end if;
   if v.capitao=eu.id then delete from expedicao.viagem where codigo=v.codigo;
   else delete from expedicao.bordo where jogador=eu.id; end if;
   v:=null;
 elsif acao='desembarcar' then
   if v.fim is null or v.fim>now() then raise exception 'Ainda não chegamos'; end if;
   delete from expedicao.bordo where jogador=eu.id;
   delete from expedicao.viagem where codigo=v.codigo and not exists(select 1 from expedicao.bordo where barco=v.codigo);
   v:=null;
 elsif acao='sala' then
   update expedicao.bordo set sala=left(args->>'sala',24) where jogador=eu.id;
 elsif acao in ('canhao','reparar') then
   select * into v from expedicao.viagem where codigo=v.codigo for update;
   if v.inicio is null or v.fim<=now() then raise exception 'Sem batalha em curso'; end if;
   if exists(select 1 from expedicao.bordo where jogador=eu.id and bordo.acao>now()-interval '1 second') then raise exception 'Aguarde a recarga'; end if;
   update expedicao.bordo set acao=now() where jogador=eu.id;
   evento:=floor(extract(epoch from now()-v.inicio)/900)+1;
   if acao='canhao' then
     if v.casco<=0 or (v.onda=evento and v.inimigo=0) then raise exception 'Repare o casco ou aguarde a próxima onda'; end if;
     n:=greatest(0,(case when v.onda=evento then v.inimigo else 100 end)-22-v.nivel*4);
     update expedicao.viagem set inimigo=n,onda=evento,casco=greatest(0,casco-case when n=0 then 0 else 13 end) where codigo=v.codigo returning * into v;
     if n=0 then update expedicao.capitao set saldo=saldo+5 where id=eu.id; end if;
   else update expedicao.viagem set casco=least(100,casco+15) where codigo=v.codigo returning * into v; end if;
 elsif acao='votar' then
   dest:=(args->>'id')::bigint;
   if eu.bando='' or not exists(select 1 from expedicao.capitao where id=dest and bando=eu.bando) then raise exception 'Escolha alguém do seu bando'; end if;
   insert into expedicao.voto values(eu.id,dest) on conflict(eleitor) do update set candidato=excluded.candidato;
 elsif acao='pacto' then
   if not exists(select 1 from expedicao.lider where id=eu.id) or not exists(select 1 from expedicao.capitao where bando=args->>'alvo' and bando<>eu.bando and bando<>'') or coalesce(args->>'acordo','') not in ('Aliança','Rivalidade','Neutro') then raise exception 'Apenas o capitão eleito pode negociar com outros bandos'; end if;
   insert into expedicao.pacto values(eu.bando,args->>'alvo',args->>'acordo') on conflict(origem,alvo) do update set acordo=excluded.acordo;
 elsif acao in ('premiar','suspender','publicar','arquivar') then
   if not adm then raise exception 'Acesso reservado ao mestre'; end if;
   dest:=(args->>'id')::bigint;
   n:=coalesce((args->>'valor')::int,0);
   if n not between 0 and 10000 then raise exception 'Valor inválido'; end if;
   if acao='premiar' then update expedicao.capitao set saldo=saldo+n where id=dest;
   elsif acao='suspender' then update expedicao.capitao set suspenso=now()+make_interval(hours=>n) where id=dest and id<>eu.id;
   elsif acao='arquivar' then update expedicao.criacao set ativa=false where id=dest;
   else
     if coalesce(args->>'tipo','') not in ('Evento','Missão','Item','Fruta','Chefe','Ilha') or coalesce(trim(args->>'nome'),'')='' then raise exception 'Preencha o conteúdo'; end if;
     insert into expedicao.criacao(tipo,nome,descricao,valor,autor) values(args->>'tipo',left(trim(args->>'nome'),48),left(args->>'descricao',260),n,eu.id);
   end if;
   if not found then raise exception 'Registro não encontrado'; end if;
 elsif acao='resgatar' then
   select * into obr from expedicao.criacao where id=(args->>'id')::bigint and ativa;
   if obr.id is null then raise exception 'Conteúdo indisponível'; end if;
   insert into expedicao.conclusao values(obr.id,eu.id) on conflict do nothing;
   if not found then raise exception 'Já recebido'; end if;
   if obr.tipo in ('Missão','Evento','Chefe') then update expedicao.capitao set saldo=saldo+obr.valor where id=eu.id; end if;
 elsif acao not in ('estado','conselho') and resp='{}'::jsonb then
   return expedicao.mare(segredo,acao,args);
 end if;
 if acao in ('estado','preparar','embarcar','sala','zarpar','sair','desembarcar','canhao','reparar') then
   return jsonb_build_object('agora',floor(extract(epoch from now())*1000),'eu',eu.id,'viagem',
     case when v.codigo is not null then to_jsonb(v)||jsonb_build_object('tripulantes',
       (select jsonb_agg(jsonb_build_object('id',c.id,'nome',c.nome,'sala',b.sala) order by c.id) from expedicao.bordo b join expedicao.capitao c on b.jogador=c.id where b.barco=v.codigo)) end);
 end if;
 if resp<>'{}'::jsonb then return resp; end if;
 return jsonb_build_object('mestre',adm,'eu',eu.id,'lideres',(select jsonb_agg(l) from expedicao.lider l),
 'pactos',(select jsonb_agg(p) from expedicao.pacto p where origem=eu.bando or alvo=eu.bando),
 'criacao',(select jsonb_agg(t) from (select c.*,exists(select 1 from expedicao.conclusao where obra=c.id and jogador=eu.id) recebido from expedicao.criacao c where ativa order by id desc limit 80)t),
 'economia',case when adm then jsonb_build_object('contas',(select count(*) from expedicao.capitao),'saldo',(select sum(saldo) from expedicao.capitao),'ofertas',(select count(*) from expedicao.carga where preco is not null),'suspensoes',(select count(*) from expedicao.capitao where suspenso>now())) end);
end;
$$;
revoke all on function public.mare(uuid,text,jsonb) from public;
grant execute on function public.mare(uuid,text,jsonb) to anon,authenticated;
notify pgrst,'reload schema';
commit;
