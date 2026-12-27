begin;
-- Uma presença por capitão. Os clientes não leem esta tabela diretamente.
create table expedicao.costa (
 jogador bigint primary key references expedicao.capitao on delete cascade,
 ilha text not null, x real not null, z real not null, giro real not null,
 gesto text, em timestamptz not null, visual jsonb not null default '{}',
 mensagem text, falado timestamptz
);
create index costa_presentes on expedicao.costa (ilha,em);
alter table expedicao.costa enable row level security;

create function public.litoral(segredo uuid,acao text,args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare
 eu expedicao.capitao; atual expedicao.costa; rival expedicao.costa; luta expedicao.arena;
 lugar text:=args->>'ilha'; px real; pz real; ang real; anim text; extra jsonb; alvo bigint;
 texto text; gente jsonb; partida jsonb;
begin
 if acao is null or acao not in ('entrar','ver','falar','sair','desafiar','aceitar','recusar','golpe','render')
    or jsonb_typeof(args) is distinct from 'object' or length(args::text)>1450 then raise exception 'Pedido inválido';end if;
 if acao in ('desafiar','aceitar','recusar','golpe','render') then perform pg_advisory_xact_lock(87122712);end if;
 select * into eu from expedicao.capitao where chave=segredo;
 if eu.id is null or eu.suspenso>now() then raise exception 'Entre na frota com uma conta ativa';end if;
 if acao='sair' then
   delete from expedicao.costa where jogador=eu.id;
   return '{}';
 end if;
 if exists(select 1 from expedicao.bordo where jogador=eu.id) then raise exception 'Aguarde o desembarque';end if;
 if not exists(select 1 from expedicao.rota r where r.origem=lugar or r.alvo=lugar) then raise exception 'Ilha desconhecida';end if;
 px:=(args->>'x')::real; pz:=(args->>'z')::real; ang:=(args->>'giro')::real;
 if px is null or pz is null or ang is null or px not between -108 and 69 or pz not between -75 and 69 or ang not between -6.29 and 6.29 then raise exception 'Posição inválida';end if;
 anim:=case when args->>'gesto' in ('golpe','esquivar','aparar','salto','poder') then args->>'gesto' end;
 if acao='entrar' then
    perform public.horizonte(segredo,'grupo',jsonb_build_object('raca',args->>'raca','modelo',args->'modelo'));
    select jsonb_object_agg(key,value) into extra from jsonb_each(args->'modelo')
      where key in ('rosto','boca','nariz','especie') and value::text ~ '^[0-2]$';
    insert into expedicao.costa(jogador,ilha,x,z,giro,em,visual) values(eu.id,lugar,px,pz,ang,now(),coalesce(extra,'{}'))
    on conflict(jogador) do update set ilha=excluded.ilha,x=px,z=pz,giro=ang,em=now(),gesto=null,visual=excluded.visual,mensagem=null;
 else
    select * into atual from expedicao.costa where jogador=eu.id and ilha=lugar for update;
    if atual.jogador is null then raise exception 'Entre novamente na ilha';end if;
    if acao='falar' then
      texto:=trim(regexp_replace(args->>'texto','[[:cntrl:]]',' ','g'));
      if coalesce(length(texto),0) not between 1 and 140 then raise exception 'Escreva até 140 caracteres';end if;
      if atual.falado>now()-interval '3 seconds' then raise exception 'Espere três segundos entre mensagens';end if;
    end if;
    update expedicao.costa set x=px,z=pz,giro=ang,gesto=anim,em=now(),
      mensagem=case when texto is not null then texto when falado>now()-interval '20 seconds' then mensagem end,
      falado=case when texto is not null then now() else falado end where jogador=eu.id;
 end if;
 if acao in ('desafiar','aceitar','recusar','golpe','render') then
    alvo:=(args->>'id')::bigint;
    if acao<>'desafiar' then
       select * into luta from expedicao.arena where id=alvo and eu.id in (a,b) and tipo='Duelo' and ilha='3d-'||lugar and expira>now();
       if luta.id is null then raise exception 'Duelo indisponível';end if;
    end if;
    if acao in ('desafiar','aceitar','golpe') then
       select * into rival from expedicao.costa where jogador=case when acao='desafiar' then alvo when luta.a=eu.id then luta.b else luta.a end
          and ilha=lugar and em>now()-interval '8 seconds';
       if rival.jogador is null then raise exception 'O capitão saiu da ilha';end if;
       if (px-rival.x)^2+(pz-rival.z)^2>(case when acao<>'golpe' then 18 when args->>'op'='Supremo' then 7
          when args->>'op'='Ataque' then 4.5 else 300 end)^2 then raise exception 'Aproxime-se do rival';end if;
    end if;
    perform public.onda(segredo,acao,jsonb_build_object('id',alvo,'local','3d-'||lugar,'op',case when acao='desafiar' then 'Duelo' else args->>'op' end));
 end if;
 select jsonb_build_object('id',d.id,'a',d.a,'b',d.b,'etapa',d.etapa,'hp',d.hp,'combo',d.combo,
    'turnos',d.turnos,'aviso',d.aviso,'vencedor',d.vencedor,'nome',c.nome)
 into partida from expedicao.arena d join expedicao.capitao c on c.id=case when d.a=eu.id then d.b else d.a end
 where eu.id in (d.a,d.b) and d.tipo='Duelo' and d.ilha='3d-'||lugar and d.etapa in ('aguarda','lutando','fim') and d.expira>now()
 order by (d.etapa='lutando') desc,(d.etapa='aguarda') desc,d.id desc limit 1;
 select jsonb_agg(t) into gente from (
   select p.jogador id,c.nome,p.x,p.z,p.giro,p.gesto,p.em,a.raca,coalesce(a.modelo,'{}')||p.visual modelo,
     case when p.falado>now()-interval '20 seconds' and (px-p.x)^2+(pz-p.z)^2<=26^2 then p.mensagem end fala,p.falado
   from expedicao.costa p join expedicao.capitao c on c.id=p.jogador join expedicao.atelie a on a.jogador=p.jogador
   where p.jogador<>eu.id and p.ilha=lugar and p.em>now()-interval '8 seconds' and (c.suspenso is null or c.suspenso<=now())
     and not exists(select 1 from expedicao.bordo where jogador=p.jogador)
   order by (p.jogador in ((partida->>'a')::bigint,(partida->>'b')::bigint)) desc,(px-p.x)^2+(pz-p.z)^2,p.jogador limit 12
 )t;
 return jsonb_build_object('pessoas',coalesce(gente,'[]'),'duelo',partida,'id',eu.id);
end $$;
revoke all on function public.litoral(uuid,text,jsonb) from public;
grant execute on function public.litoral(uuid,text,jsonb) to anon,authenticated;
notify pgrst,'reload schema';
commit;
