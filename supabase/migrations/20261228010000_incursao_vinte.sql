begin;
create or replace function public.incursao(segredo uuid,acao text,args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare
 eu expedicao.capitao; a expedicao.aliado; s expedicao.incursao; lugar expedicao.costa;
 alvo bigint; n int; dano int; golpe text; nome text; destino bigint; bonus int;
begin
 if segredo is null or jsonb_typeof(args) is distinct from 'object' or length(args::text)>520 or acao is null then raise exception 'Pedido inválido';end if;
 perform pg_advisory_xact_lock(87122712);
 select * into eu from expedicao.capitao where chave=segredo;
 if eu.id is null or eu.suspenso>now() then raise exception 'Conta indisponível';end if;
 select * into lugar from expedicao.costa where jogador=eu.id and em>now()-interval '14 seconds';
 if lugar.ilha is null or exists(select 1 from expedicao.bordo where jogador=eu.id) then raise exception 'Volte à ilha online';end if;
 select * into a from expedicao.aliado where jogador=eu.id;
 select * into s from expedicao.incursao where id=a.sala and expira>now() for update;
 alvo:=(args->>'id')::bigint;
 if acao='criar' or acao='aceitar' then
    if s.id is not null then raise exception 'Saia do grupo anterior primeiro';end if;
    delete from expedicao.incursao where expira<=now();
    if acao='criar' then
       insert into expedicao.incursao(lider,ilha) values(eu.id,lugar.ilha) returning * into s;
    else
       select i.* into s from expedicao.incursao i join expedicao.chamado d on d.sala=i.id
         where d.jogador=eu.id and d.ate>now() and i.id=alvo and i.ilha=lugar.ilha and i.estado='grupo';
       if s.id is null or (select count(*) from expedicao.aliado where sala=s.id)>=20 then raise exception 'Grupo cheio ou convite expirado';end if;
    end if;
    delete from expedicao.chamado where jogador=eu.id;
    insert into expedicao.aliado(jogador,sala) values(eu.id,s.id);
 elsif acao='recusar' then delete from expedicao.chamado where jogador=eu.id;
 elsif s.id is null then raise exception 'Entre em um grupo primeiro';
 elsif acao='sair' then
    delete from expedicao.aliado where jogador=eu.id;
    select min(jogador) into destino from expedicao.aliado where sala=s.id;
    if destino is null then delete from expedicao.incursao where id=s.id;
    elsif s.lider=eu.id then update expedicao.incursao set lider=destino where id=s.id;end if;
 elsif lugar.ilha<>s.ilha then raise exception 'Volte à ilha do grupo';
 elsif acao='convidar' and s.lider=eu.id and s.estado='grupo' then
    if alvo is null or alvo=eu.id or not exists(select 1 from expedicao.costa p where p.jogador=alvo and p.ilha=s.ilha
       and p.em>now()-interval '8 seconds' and (p.x-lugar.x)^2+(p.z-lugar.z)^2<26^2) then raise exception 'Aproxime-se do capitão';end if;
    insert into expedicao.chamado values(alvo,s.id,now()+interval '60 seconds')
    on conflict(jogador) do update set sala=s.id,ate=excluded.ate;
 elsif acao='falar' then
    if a.quando>now()-interval '2 seconds' or coalesce(length(trim(args->>'texto')),0) not between 1 and 140 then raise exception 'Confira a mensagem e aguarde dois segundos';end if;
    update expedicao.aliado set quando=now(),fala=trim(args->>'texto') where jogador=eu.id;
 elsif acao='iniciar' and s.lider=eu.id and s.estado='grupo' then
    select count(*) into n from expedicao.aliado m join expedicao.costa p on p.jogador=m.jogador
      where m.sala=s.id and p.ilha=lugar.ilha and p.em>now()-interval '10 seconds';
    if n<2 then raise exception 'Reúna pelo menos dois capitães na ilha';end if;
    if n<>(select count(*) from expedicao.aliado where sala=s.id) then raise exception 'Faltam companheiros na ilha. Reúnam o grupo para iniciar.';end if;
    update expedicao.incursao set estado='luta',total=240*n,chefe=240*n,aviso='Sentinela despertou. Reúnam-se no arco das ruínas.' where id=s.id;
 elsif acao='lutar' and s.estado='luta' then
    if a.vida<=0 then raise exception 'Aguarde o resgate de um aliado';end if;
    if (lugar.x)^2+(lugar.z+38)^2>9^2 then raise exception 'Chegue a 9 m do arco das ruínas';end if;
    if a.ultima>now()-interval '850 milliseconds' then raise exception 'Aguarde a recarga';end if;
    if exists(select 1 from expedicao.arena d where d.etapa='lutando' and d.expira>now() and eu.id in(d.a,d.b)) then raise exception 'Termine o duelo';end if;
    golpe:=args->>'golpe';
    if golpe='resgate' then
       update expedicao.aliado set vida=96 where jogador=alvo and sala=s.id and vida=0;
       if not found then raise exception 'Nenhum aliado caído';end if;
       dano:=0;
    elsif golpe='poder' and a.combo>=3 then dano:=67;a.combo:=0;
    elsif golpe='golpe' then dano:=23;a.combo:=least(3,a.combo+1);
    elsif golpe='aparar' then dano:=8;
    else raise exception 'Acumule três golpes para o poder';end if;
    -- A guarda de um companheiro abre uma janela breve de contra-ataque.
    if dano>0 and golpe<>'aparar' then
      select coalesce(max(g.nivel),0) into bonus
        from expedicao.membro m join expedicao.tripulacao g on g.id=m.equipe
        join expedicao.porto p on p.ilha=g.sede join expedicao.membro b on b.jogador=p.comandante and b.equipe=g.id
        where m.jogador=eu.id and g.sede=s.ilha;
      if exists(select 1 from expedicao.aliado b where b.sala=s.id and b.jogador<>eu.id
        and b.vida>0 and b.acao='aparar' and b.ultima>now()-interval '4 seconds') then bonus:=bonus+5;end if;
      if exists(select 1 from expedicao.membro m join expedicao.liga l on l.origem=m.equipe
        join expedicao.liga r on r.origem=l.destino and r.destino=l.origem
        join expedicao.membro u on u.equipe=l.destino join expedicao.aliado b on b.jogador=u.jogador
        where m.jogador=eu.id and b.sala=s.id and b.vida>0 and b.ultima>now()-interval '15 seconds') then bonus:=bonus+3;end if;
      dano:=dano+bonus;
    end if;
    update expedicao.aliado set ultima=now(),acao=golpe,combo=a.combo,contribuicao=contribuicao+dano,guarda=golpe='aparar' where jogador=eu.id;
    s.chefe:=greatest(0,s.chefe-dano);s.rodada:=s.rodada+1;
    s.aviso:=eu.nome||' · '||case when golpe='resgate' then 'Aliado reanimado' else golpe||' · '||dano end;
    if s.chefe=0 then
       s.estado:='vitoria';s.aviso:='Vitória! Cada participante ativo ganhou 20 pontos e 10 moedas de frota.';
       update expedicao.capitao set pontos=pontos+20,saldo=saldo+10 where id in(
         select jogador from expedicao.aliado where sala=s.id and contribuicao>=20 and ultima>now()-interval '2 minutes');
       insert into expedicao.noticia(texto) values('A tripulação de '||(select c.nome from expedicao.capitao c where c.id=s.lider)||' derrotou a Sentinela em '||s.ilha||'.');
    elsif s.rodada%greatest(4,2*(s.total/240))=0 then
       update expedicao.aliado set vida=greatest(0,vida-case when guarda then 0 when s.chefe*2<s.total then 29 else 18 end),guarda=false
          where sala=s.id and contribuicao>0;
       if not exists(select 1 from expedicao.aliado where sala=s.id and vida>0) then s.estado:='derrota';s.aviso:='Grupo derrotado. Formem uma nova equipe.';end if;
    end if;
    update expedicao.incursao set estado=s.estado,chefe=s.chefe,rodada=s.rodada,aviso=s.aviso where id=s.id;
 else raise exception 'Ação indisponível para este capitão';end if;
 return expedicao.ver_incursao(eu.id,lugar.ilha);
end $$;
revoke all on function public.incursao(uuid,text,jsonb) from public;
grant execute on function public.incursao(uuid,text,jsonb) to anon,authenticated;


create or replace function public.litoral(segredo uuid,acao text,args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare
 eu expedicao.capitao; atual expedicao.costa; rival expedicao.costa; luta expedicao.arena;
 lugar text:=args->>'ilha'; px real; pz real; ang real; anim text; extra jsonb; alvo bigint;
 sala_atual bigint; texto text; gente jsonb; partida jsonb;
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
      where key in ('rosto','boca','nariz','especie','ombros','cintura','quadris','pernas','bracos','tronco') and value::text ~ '^[0-2]$';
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
 -- Priorize a própria equipe mesmo quando o cais estiver lotado.
 select a.sala into sala_atual from expedicao.aliado a join expedicao.incursao s on s.id=a.sala
    where a.jogador=eu.id and s.ilha=lugar and s.expira>now();
 select jsonb_agg(t) into gente from (
   select p.jogador id,c.nome,p.x,p.z,p.giro,p.gesto,p.em,a.raca,coalesce(a.modelo,'{}')||p.visual modelo,
     case when p.falado>now()-interval '20 seconds' and (px-p.x)^2+(pz-p.z)^2<=26^2 then p.mensagem end fala,p.falado
   from expedicao.costa p join expedicao.capitao c on c.id=p.jogador join expedicao.atelie a on a.jogador=p.jogador
   where p.jogador<>eu.id and p.ilha=lugar and p.em>now()-interval '8 seconds' and (c.suspenso is null or c.suspenso<=now())
     and not exists(select 1 from expedicao.bordo where jogador=p.jogador)
   order by (p.jogador in ((partida->>'a')::bigint,(partida->>'b')::bigint )) desc nulls last,
     exists(select 1 from expedicao.aliado m where m.sala=sala_atual and m.jogador=p.jogador) desc,
     (px-p.x)^2+(pz-p.z)^2,p.jogador
   limit case when sala_atual is null then 12 else 19 end
 )t;
 return jsonb_build_object('pessoas',coalesce(gente,'[]'),'duelo',partida,'id',eu.id)||expedicao.ver_incursao(eu.id,lugar);
end $$;
revoke all on function public.litoral(uuid,text,jsonb) from public;
grant execute on function public.litoral(uuid,text,jsonb) to anon,authenticated;
notify pgrst,'reload schema';
commit;
