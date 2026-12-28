-- Grupos persistentes independentes da etiqueta de bando declarada no perfil.
begin;
create table expedicao.tripulacao (
 id bigint generated always as identity primary key,
 nome text not null check (length(nome) between 3 and 36),
 cofre int not null default 0 check (cofre>=0),
 sede text, nivel int not null default 0 check (nivel between 0 and 5)
);
create unique index tripulacao_nome on expedicao.tripulacao(lower(nome));
create table expedicao.membro (
 jogador bigint primary key references expedicao.capitao,
 equipe bigint not null references expedicao.tripulacao,
 cargo text not null check(cargo in ('Capitão','Imediato','Tripulante')),
 contribuicao bigint not null default 0, vencimentos bigint not null default 0
);
create unique index unico_lider on expedicao.membro(equipe) where cargo='Capitão';
create index equipe_membros on expedicao.membro(equipe);
create table expedicao.chamada (
 equipe bigint references expedicao.tripulacao, convidado bigint references expedicao.capitao,
 ate timestamptz not null, primary key(equipe,convidado)
);
create table expedicao.liga (
 origem bigint references expedicao.tripulacao, destino bigint references expedicao.tripulacao,
 primary key(origem,destino),check(origem<>destino)
);
create table expedicao.copa (
 semana date, vencedor bigint references expedicao.capitao, rival bigint references expedicao.capitao,
 primary key(semana,vencedor,rival)
);
create table expedicao.captura (
 autor bigint references expedicao.capitao, alvo bigint references expedicao.capitao,
 valor int not null check(valor between 1 and 10000), primary key(autor,alvo),check(autor<>alvo)
);
create table expedicao.extrato_equipe_log (
 id bigint generated always as identity primary key,equipe bigint references expedicao.tripulacao,
 quando timestamptz not null default now(), texto text not null, saldo int not null
);
create index extrato_equipe on expedicao.extrato_equipe_log(equipe,id desc);
alter table expedicao.tripulacao enable row level security;
alter table expedicao.membro enable row level security;
alter table expedicao.chamada enable row level security;
alter table expedicao.liga enable row level security;
alter table expedicao.copa enable row level security;
alter table expedicao.captura enable row level security;
alter table expedicao.extrato_equipe_log enable row level security;
revoke all on expedicao.tripulacao,expedicao.membro,expedicao.chamada,expedicao.liga,expedicao.copa,expedicao.captura,expedicao.extrato_equipe_log from public,anon,authenticated;

-- Só uma vitória sobre cada rival conta por semana. O dinheiro das capturas
-- fica retido desde a criação da oferta. O autor não recebe a própria oferta.
create function expedicao.resultado_copa() returns trigger language plpgsql
set search_path=pg_catalog,pg_temp as $$
declare perdedor bigint; premio bigint; rotulo text;
begin
 if new.turnos<5 or new.tipo='Caçada' or new.vencedor is null or old.vencedor is not null or new.etapa<>'fim' then return new;end if;
 perdedor:=case when new.vencedor=new.a then new.b else new.a end;
 insert into expedicao.copa values(date_trunc('week',now() at time zone 'UTC')::date,new.vencedor,perdedor) on conflict do nothing;
 with ofertas as (
   delete from expedicao.captura where alvo=perdedor and autor<>new.vencedor returning valor
 ) select sum(valor) into premio from ofertas;
 if premio>0 then
   update expedicao.capitao set saldo=saldo+premio where id=new.vencedor returning nome into rotulo;
   insert into expedicao.noticia(texto) values(rotulo||' resgatou uma recompensa de '||premio||' dobrões na arena.');
 end if;
 return new;
end $$;
create trigger fechar_copa after update of vencedor on expedicao.arena
 for each row execute function expedicao.resultado_copa();

create function public.tripulacoes(segredo uuid,acao text,args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare
 eu expedicao.capitao; m expedicao.membro; g expedicao.tripulacao; outro expedicao.membro;
 alvo bigint; n int; rotulo text; localidade text; total int; evento text; org bigint;
begin
 if segredo is null or acao is null or jsonb_typeof(args) is distinct from 'object' or length(args::text)>450 then raise exception 'Pedido inválido';end if;
 if acao<>'listar' then perform pg_advisory_xact_lock(87122712);end if;
 select * into eu from expedicao.capitao where chave=segredo;
 if eu.id is null or eu.suspenso>now() then raise exception 'Entre na frota com uma conta ativa';end if;
 if acao<>'listar' and (exists(select 1 from expedicao.bordo where jogador=eu.id) or
    exists(select 1 from expedicao.campanha where jogador=eu.id and preso>now())) then
    raise exception 'Retorne ao porto para administrar a tripulação';
 end if;
 select * into m from expedicao.membro where jogador=eu.id;
 select * into g from expedicao.tripulacao where id=m.equipe;
 org:=m.equipe;
 alvo:=(args->>'id')::bigint;
 n:=coalesce((args->>'valor')::int,0);
 select nome into rotulo from expedicao.capitao where id=alvo and (suspenso is null or suspenso<=now());
 if acao='listar' then null;
 elsif acao='criar' and m.jogador is null then
   if coalesce(length(trim(args->>'nome')),0) not between 3 and 36 then raise exception 'Escolha um nome de 3 a 36 caracteres';end if;
   insert into expedicao.tripulacao(nome) values(trim(args->>'nome')) returning id into org;
   insert into expedicao.membro(jogador,equipe,cargo) values(eu.id,org,'Capitão');
   delete from expedicao.chamada where convidado=eu.id;
   evento:='fundou a tripulação';
 elsif acao='aceitar' and m.jogador is null then
   delete from expedicao.chamada where equipe=alvo and convidado=eu.id and ate>now() returning equipe into org;
   if not found or (select count(*) from expedicao.membro where equipe=org)>=30 then raise exception 'Convite expirado ou tripulação cheia';end if;
   insert into expedicao.membro(jogador,equipe,cargo) values(eu.id,org,'Tripulante');
   delete from expedicao.chamada where convidado=eu.id;
   evento:='entrou para a tripulação';
 elsif acao='recusar' then delete from expedicao.chamada where convidado=eu.id and equipe=alvo;
 elsif acao='recompensa' then
   if rotulo is null or alvo=eu.id or n not between 1 and 10000 then raise exception 'Confira o alvo e o valor';end if;
   update expedicao.capitao set saldo=saldo-n where id=eu.id and saldo>=n;
   if not found then raise exception 'Saldo insuficiente';end if;
   insert into expedicao.captura(autor,alvo,valor) values(eu.id,alvo,n);
 elsif acao='cancelar' then
   delete from expedicao.captura t where t.autor=eu.id and t.alvo=(args->>'id')::bigint returning valor into total;
   if found then update expedicao.capitao set saldo=saldo+total where id=eu.id;end if;
 elsif g.id is null then raise exception 'Entre em uma tripulação';
 elsif acao='convidar' and m.cargo in ('Capitão','Imediato') then
   if rotulo is null or exists(select 1 from expedicao.membro where jogador=alvo) then raise exception 'Capitão indisponível';end if;
   delete from expedicao.chamada where ate<now();
   if (select count(*) from expedicao.chamada where equipe=g.id)>=30 then raise exception 'Muitos convites em aberto';end if;
   insert into expedicao.chamada values(g.id,alvo,now()+interval '24 hours')
      on conflict(equipe,convidado) do update set ate=excluded.ate;
   evento:='convidou '||rotulo;
 elsif acao='sair' and m.cargo<>'Capitão' then
   delete from expedicao.membro where jogador=eu.id;evento:='deixou a tripulação';
 elsif acao='depositar' and n between 1 and 10000 then
   update expedicao.capitao set saldo=saldo-n where id=eu.id and saldo>=n;
   if not found then raise exception 'Saldo insuficiente';end if;
   update expedicao.tripulacao set cofre=cofre+n where id=g.id;
   update expedicao.membro set contribuicao=contribuicao+n where jogador=eu.id;
   evento:='depositou '||n||' dobrões';
 elsif m.cargo<>'Capitão' then raise exception 'Somente o capitão pode fazer isso';
 elsif acao in ('promover','rebaixar','expulsar','transferir','pagar') then
   select * into outro from expedicao.membro where jogador=alvo and equipe=g.id and jogador<>eu.id;
   if not found then raise exception 'Escolha um companheiro da tripulação';end if;
   if acao='pagar' then
     if n not between 1 and 10000 or n>g.cofre then raise exception 'Confira o saldo do cofre';end if;
     update expedicao.tripulacao set cofre=cofre-n where id=g.id;
     update expedicao.capitao set saldo=saldo+n where id=alvo;
     update expedicao.membro set vencimentos=vencimentos+n where jogador=alvo;
     evento:='pagou '||n||' dobrões a '||rotulo;
   elsif acao='expulsar' then
     delete from expedicao.membro where jogador=alvo;evento:='dispensou '||rotulo;
   elsif acao='transferir' then
     if rotulo is null then raise exception 'Companheiro indisponível';end if;
     update expedicao.membro set cargo='Imediato' where jogador=eu.id;
     update expedicao.membro set cargo='Capitão' where jogador=alvo;evento:='passou o comando a '||rotulo;
   else
     update expedicao.membro set cargo=case when acao='promover' then 'Imediato' else 'Tripulante' end where jogador=alvo;
     evento:='mudou o cargo de '||rotulo;
   end if;
 elsif acao='dividir' then
   select count(*) into total from expedicao.membro where equipe=g.id;
   if total<2 or n not between 1 and 10000 or total*n>g.cofre then raise exception 'Confira o valor por pessoa e o saldo disponível';end if;
   update expedicao.tripulacao set cofre=cofre-n*total where id=g.id;
   update expedicao.capitao set saldo=saldo+n where id in(select jogador from expedicao.membro where equipe=g.id);
   update expedicao.membro set vencimentos=vencimentos+n where equipe=g.id;
   evento:='dividiu '||(n*total)||' dobrões entre '||total||' membros';
 elsif acao='base' then
   localidade:=args->>'ilha';
   if not exists(select 1 from expedicao.porto p join expedicao.membro a on a.jogador=p.comandante
      where p.ilha=localidade and a.equipe=g.id) then raise exception 'Conquiste esse porto primeiro';end if;
   if g.nivel>=5 or g.cofre<50*(g.nivel+1) or (g.sede is not null and g.sede<>localidade) then raise exception 'Verifique o porto da sede, o nível e o cofre';end if;
   update expedicao.tripulacao set sede=localidade,nivel=nivel+1,cofre=cofre-50*(g.nivel+1) where id=g.id;
   evento:='ampliou a base em '||localidade;
   insert into expedicao.noticia(texto) values(g.nome||' ampliou sua base em '||localidade);
 elsif acao='aliar' and alvo<>g.id and exists(select 1 from expedicao.tripulacao where id=alvo) then
   insert into expedicao.liga values(g.id,alvo) on conflict do nothing;
   evento:='propôs uma aliança com a equipe '||alvo;
 elsif acao='romper' then
   delete from expedicao.liga where (origem=g.id and destino=alvo) or (origem=alvo and destino=g.id);
   evento:='encerrou a proposta com a equipe '||alvo;
 else raise exception 'Ação indisponível'; end if;
 if evento is not null then
   insert into expedicao.extrato_equipe_log(equipe,texto,saldo) select id,eu.nome||' '||evento,cofre from expedicao.tripulacao where id=org;
 end if;
 select * into m from expedicao.membro where jogador=eu.id;
 select * into g from expedicao.tripulacao where id=m.equipe;
 return jsonb_build_object(
  'eu',eu.id,'saldo',(select saldo from expedicao.capitao where id=eu.id),'cargo',m.cargo,'grupo',to_jsonb(g),
  'convites',(select jsonb_agg(jsonb_build_object('id',t.id,'nome',t.nome)) from expedicao.chamada c join expedicao.tripulacao t on t.id=c.equipe where c.convidado=eu.id and c.ate>now()),
  'membros',(select jsonb_agg(jsonb_build_object('id',c.id,'nome',c.nome,'cargo',a.cargo,'doado',a.contribuicao,'recebido',a.vencimentos) order by a.jogador)
    from expedicao.membro a join expedicao.capitao c on c.id=a.jogador where a.equipe=m.equipe),
  'historico',(select jsonb_agg(z) from (select texto,saldo,quando from expedicao.extrato_equipe_log where equipe=m.equipe order by id desc limit 15) z),
  'ligas',(select jsonb_agg(z) from (select t.id,t.nome,
     exists(select 1 from expedicao.liga l where l.origem=g.id and l.destino=t.id) enviada,
     exists(select 1 from expedicao.liga l where l.origem=t.id and l.destino=g.id) recebida
    from expedicao.tripulacao t where t.id<>g.id order by recebida desc,enviada desc,t.id limit 60) z),
  'territorios',(select jsonb_agg(p.ilha) from expedicao.porto p join expedicao.membro a on a.jogador=p.comandante where a.equipe=g.id),
  'copa',(select jsonb_agg(z) from (select c.id,c.nome,count(*) vitorias from expedicao.copa t join expedicao.capitao c on c.id=t.vencedor
    where semana=date_trunc('week',now() at time zone 'UTC')::date group by c.id,c.nome order by 3 desc,c.id limit 20)z),
  'procurados',(select jsonb_agg(z) from (select c.id,c.nome,sum(t.valor) premio,bool_or(t.autor=eu.id) minha
    from expedicao.captura t join expedicao.capitao c on c.id=t.alvo group by c.id,c.nome order by 4 desc,3 desc limit 80)z)
 );
end $$;
revoke all on function public.tripulacoes(uuid,text,jsonb) from public;
grant execute on function public.tripulacoes(uuid,text,jsonb) to anon,authenticated;
commit;
