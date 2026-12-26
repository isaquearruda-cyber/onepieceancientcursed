begin;
create table expedicao.campanha(
 jogador bigint primary key references expedicao.capitao, org text, merito int default 0,
 banco int default 0 check(banco>=0), ordem int default 0, preso timestamptz, busca timestamptz,
 ultima timestamptz default now(), feridas int default 0, ciclo bigint, voto text,
 carga text, indicios text[] default '{}', legado int default 0, dominio int default 0, ramo text
);
create table expedicao.memoria(
 jogador bigint primary key references expedicao.capitao, revisao int default 0, dados jsonb, anterior jsonb,
 atualizado timestamptz, codigo uuid unique, validade timestamptz
);
create table expedicao.fruto(
 nome text primary key, dono bigint references expedicao.capitao, ativo boolean default false, preco int check(preco between 1 and 20000)
);
create unique index um_poder on expedicao.fruto(dono) where ativo;
insert into expedicao.fruto(nome) values ('Maré'),('Cristal'),('Sol'),('Tempestade'),('Cinza'),('Âmbar'),('Plasma'),('Névoa'),('Granito'),('Som'),('Lótus'),('Vórtice');
create table expedicao.arena(
 id bigint generated always as identity primary key, a bigint references expedicao.capitao,b bigint references expedicao.capitao,
 tipo text, etapa text default 'aguarda', expira timestamptz default now()+interval '3 minutes',
 hp int[] default array[160,160,350], acao text[] default array['','',''], ultimo timestamptz[] default array[null::timestamptz,null::timestamptz], combo int[] default array[0,0],
 vencedor bigint, aviso text, turnos int default 0, ilha text
);
create index confrontos_a on expedicao.arena(a,expira);
create index confrontos_b on expedicao.arena(b,expira);
create table expedicao.leilao(
 id bigint generated always as identity primary key, lote bigint references expedicao.carga,
 vendedor bigint references expedicao.capitao, comprador bigint references expedicao.capitao, valor int check(valor between 1 and 20000), fim timestamptz default now()+interval '5 minutes', concluido boolean default false
);
create unique index leilao_unico on expedicao.leilao(lote) where not concluido;
create table expedicao.provincia(ilha text primary key, governador bigint references expedicao.capitao, taxa int default 0, lei text default 'Porto livre', caixa int default 0);
create table expedicao.reliquia(ilha text primary key, dono bigint references expedicao.capitao, quando timestamptz default now());
create table expedicao.movimento(id bigint generated always as identity primary key,jogador bigint, saldo int,banco int, motivo text, quando timestamptz default now());
create index extrato on expedicao.movimento(jogador,id desc);
create table expedicao.mesa(jogador bigint references expedicao.capitao, barco uuid references expedicao.viagem on delete cascade, rodada bigint, jogo text, valor int,primary key(jogador,barco,rodada,jogo));
create table expedicao.presenca(jogador bigint primary key, localidade text, x int, y int, cor text, em timestamptz);
create index presentes on expedicao.presenca(localidade,em);
do $$ declare t text;begin
 foreach t in array array['campanha','memoria','fruto','arena','leilao','provincia','reliquia','movimento','presenca','mesa'] loop
   execute format('alter table expedicao.%I enable row level security',t);
   execute format('revoke all on expedicao.%I from public,anon,authenticated',t);
 end loop;
end $$;
create function expedicao.registro() returns trigger
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
begin
 if new.saldo is distinct from old.saldo then
  insert into expedicao.movimento(jogador,saldo,banco,motivo) values(new.id,new.saldo,(select banco from expedicao.campanha where jogador=new.id),coalesce(nullif(current_setting('expedicao.origem',true),''),'Frota'));
 end if;
 return new;
end $$;
create trigger fluxo after update of saldo on expedicao.capitao for each row execute function expedicao.registro();
create function expedicao.reservar() returns trigger language plpgsql set search_path=pg_catalog,pg_temp as $$
begin
 if exists(select 1 from expedicao.leilao l where l.lote=old.id and not l.concluido) then raise exception 'Carga reservada no leilão'; end if;
 return new;
end $$;
create trigger lote_reservado before update on expedicao.carga for each row execute function expedicao.reservar();
create function expedicao.avisar(canal text) returns void language plpgsql set search_path=pg_catalog,pg_temp as $$
begin
 if to_regnamespace('realtime') is not null then
  perform realtime.send(jsonb_build_object('reler',true),'atualizar',canal,false);
 end if;
exception when undefined_function then null;
end $$;
create function public.onda(segredo uuid, acao text, args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare
 eu expedicao.capitao; s expedicao.campanha; m expedicao.memoria; duelo expedicao.arena; venda expedicao.leilao; fruta expedicao.fruto; reg expedicao.provincia;
 embarcacao uuid; rodada_atual bigint:=floor(extract(epoch from now())/30); alvo bigint; n int; idx int; rival int; dano int; retorno int; ganho int; estado jsonb; aviso text; outro text;
 lugar text:=left(args->>'local',65); comando text:=args->>'op'; semana bigint:=floor(extract(epoch from now())/604800);
begin
 if acao is null or segredo is null or args is null or length(args::text)>(case when acao='salvar' then 260000 else 1600 end) then raise exception 'Pedido inválido ou arquivo muito grande'; end if;
 if acao='vincular' then
   select * into m from expedicao.memoria where codigo=segredo and validade>now() for update;
   if m.jogador is null then raise exception 'Código inválido ou expirado';end if;
   select * into eu from expedicao.capitao where id=m.jogador;
   if eu.suspenso>now() then raise exception 'Conta suspensa';end if;
   if eu.nome is distinct from args->>'nome' then raise exception 'Entre com o mesmo personagem';end if;
   update expedicao.memoria set codigo=null,validade=null where jogador=eu.id;
   return jsonb_build_object('id',eu.id,'credencial',eu.chave,'revisao',m.revisao,'dados',m.dados);
 end if;
 if acao not in ('mesa','listar','carregar','salvar','codigo','presenca','consultar') then perform pg_advisory_xact_lock(87122712); end if;
 select * into eu from expedicao.capitao where chave=segredo;
 if eu.id is null or eu.suspenso>now() then raise exception 'Entre na frota com uma conta ativa';end if;
 if acao in ('salvar','carregar','codigo') then
    insert into expedicao.memoria(jogador) values(eu.id) on conflict do nothing;
    select * into m from expedicao.memoria where jogador=eu.id for update;
    if acao='codigo' then
      if m.dados is null then raise exception 'Salve a campanha antes de gerar o código';end if;
      update expedicao.memoria set codigo=gen_random_uuid(), validade=now()+interval '5 minutes' where jogador=eu.id returning * into m;
      return jsonb_build_object('codigo',m.codigo);
    elsif acao='carregar' then
      return jsonb_build_object('revisao',m.revisao,'dados',case when comando='anterior' then m.anterior else m.dados end,'atualizado',m.atualizado);
    end if;
    if m.revisao is distinct from (args->>'revisao')::int then raise exception 'Há uma versão mais recente. Abra Nuvem para sincronizar.';end if;
    if jsonb_typeof(args->'dados') is distinct from 'object' then raise exception 'Dados inválidos';end if;
    update expedicao.memoria set revisao=revisao+1,anterior=dados,dados=args->'dados',atualizado=now() where jogador=eu.id returning * into m;
    return jsonb_build_object('revisao',m.revisao);
 end if;
 if acao='mesa' then
    select barco into embarcacao from expedicao.bordo where jogador=eu.id;
    if embarcacao is null then raise exception 'Entre a bordo';end if;
    if comando in ('Dados','Cartas') then
      insert into expedicao.mesa values(eu.id,embarcacao,rodada_atual,comando,1+floor(random()*case when comando='Dados' then 6 else 13 end)) on conflict do nothing;
    end if;
    return jsonb_build_object('faltam',30-floor(extract(epoch from now()))::bigint%30,'jogadas',(select jsonb_agg(t) from (select c.nome,mesa.valor,mesa.jogo,mesa.rodada=rodada_atual atual from expedicao.mesa mesa join expedicao.capitao c on mesa.jogador=c.id where mesa.barco=embarcacao and mesa.rodada>=rodada_atual-1 order by mesa.rodada desc,mesa.valor desc)t));
 end if;
 if acao='presenca' then
    if exists(select 1 from expedicao.bordo where jogador=eu.id) then
       select 'bordo-'||barco into lugar from expedicao.bordo where jogador=eu.id;
    elsif lugar is null or lugar!~'^ilha-[a-z0-9-]+$' then raise exception 'Local indisponível';end if;
    insert into expedicao.presenca values(eu.id,lugar,least(100,greatest(0,(args->>'x')::int)),least(100,greatest(0,(args->>'y')::int)),left(args->>'cor',7),now())
    on conflict(jogador) do update set localidade=excluded.localidade,x=excluded.x,y=excluded.y,cor=excluded.cor,em=now();
    return coalesce((select jsonb_agg(t) from (select p.jogador,c.nome,p.x,p.y,p.cor from expedicao.presenca p join expedicao.capitao c on c.id=p.jogador where p.localidade=lugar and p.jogador<>eu.id and p.em>now()-interval '8 seconds' limit 18)t),'[]');
 end if;
 if exists(select 1 from expedicao.bordo where jogador=eu.id) then raise exception 'Aguarde o desembarque';end if;
 insert into expedicao.campanha(jogador) values(eu.id) on conflict do nothing;
 select * into s from expedicao.campanha where jogador=eu.id;
 perform set_config('expedicao.origem',acao,true);
 alvo:=(args->>'id')::bigint;
 n:=(args->>'valor')::int;
 if s.preso>now() and acao not in ('listar','consultar','fuga','sentenca') then raise exception 'Você está em Impel Down';end if;
 if acao='especializar' then
   if coalesce(comando,'') not in ('Impacto','Regeneração','Resistência') or s.dominio<1 or not exists(select 1 from expedicao.fruto where dono=eu.id and ativo) then raise exception 'Vença com uma fruta antes de escolher um ramo';end if;
   update expedicao.campanha set ramo=comando where jogador=eu.id;
 elsif acao='filiacao' then
   if s.org is not null or coalesce(comando,'') not in ('Piratas','Marinha','Exército Revolucionário','Cipher Pol','Caçadores de Recompensa') then raise exception 'Filiação já definida ou inválida';end if;
   update expedicao.campanha set org=comando where jogador=eu.id;
   aviso:=eu.nome||' se juntou a '||comando||'.';
 elsif acao='depositar' or acao='sacar' then
   if n is null or n not between 1 and 10000 then raise exception 'Valor inválido';end if;
   if acao='sacar' then n:=-n;end if;
   if eu.saldo<n or s.banco+n<0 then raise exception 'Saldo insuficiente';end if;
   update expedicao.campanha set banco=banco+n where jogador=eu.id;
   update expedicao.capitao set saldo=saldo-n where id=eu.id;
 elsif acao='leiloar' then
   if not exists(select 1 from expedicao.carga where id=alvo and dono=eu.id and preco is null and not retirado for update) or n is null or n not between 1 and 19999 then raise exception 'Escolha uma carga livre e valor válido';end if;
   insert into expedicao.leilao(lote,vendedor,valor) values(alvo,eu.id,n);
 elsif acao in ('lance','encerrar') then
   select * into venda from expedicao.leilao where id=alvo and not concluido for update;
   if venda.id is null then raise exception 'Leilão indisponível';end if;
   if acao='lance' then
     if venda.fim<=now() or n is null or n<=venda.valor or n>least(20000,eu.saldo) or venda.vendedor=eu.id or venda.comprador=eu.id then raise exception 'Lance inválido ou leilão encerrado'; end if;
     update expedicao.capitao set saldo=saldo-n where id=eu.id;
     update expedicao.capitao set saldo=saldo+venda.valor where id=venda.comprador;
     update expedicao.leilao set comprador=eu.id,valor=n where id=alvo;
   else
     if venda.fim>now() then raise exception 'Leilão ainda aberto';end if;
     update expedicao.leilao set concluido=true where id=alvo;
     if venda.comprador is not null then
       update expedicao.carga set dono=venda.comprador where id=venda.lote;
       update expedicao.capitao set saldo=saldo+venda.valor where id=venda.vendedor;
     end if;
   end if;
 elsif acao='investigar' then
   if s.busca>now()-interval '5 minutes' then raise exception 'Aguarde cinco minutos entre expedições';end if;
   if not exists(select 1 from expedicao.rota where origem=lugar or rota.alvo=lugar) then raise exception 'Ilha inválida';end if;
   update expedicao.campanha set busca=now(),indicios=case when lugar=any(indicios) then indicios else array_append(indicios,lugar) end where jogador=eu.id;
   select * into fruta from expedicao.fruto where dono is null order by random() limit 1 for update;
   if fruta.nome is not null and (s.busca is null or random()<.20) and not exists(select 1 from expedicao.fruto where dono=eu.id and not ativo) then
      update expedicao.fruto set dono=eu.id where nome=fruta.nome;
      aviso:=eu.nome||' encontrou uma fruta desconhecida em '||lugar||'.';
   end if;
   if random()<.12 then insert into expedicao.reliquia(ilha,dono) values(lugar,eu.id) on conflict do nothing;end if;
 elsif acao in ('comer','oferecer','comprar') then
   select * into fruta from expedicao.fruto where nome=comando and not ativo for update;
   if fruta.dono is null then raise exception 'Fruta indisponível';end if;
   if acao='comprar' then
     if fruta.dono=eu.id or fruta.dono is distinct from alvo or fruta.preco is null or fruta.preco is distinct from n or n>eu.saldo then raise exception 'Confira preço e saldo';end if;
     update expedicao.capitao set saldo=saldo-n where id=eu.id;
     update expedicao.capitao set saldo=saldo+n where id=fruta.dono;
     update expedicao.fruto set preco=null,dono=eu.id where nome=comando;
   elsif fruta.dono<>eu.id then raise exception 'Fruta de outro jogador';
   elsif acao='oferecer' then update expedicao.fruto set preco=nullif(n,0) where nome=comando;
   else
     if exists(select 1 from expedicao.fruto where dono=eu.id and ativo) then raise exception 'Limite de um poder';end if;
     update expedicao.fruto set ativo=true,preco=null where nome=comando;
     aviso:=eu.nome||' despertou o poder de '||comando||'.';
   end if;
 elsif acao='governar' then
    if n is null or n not between 0 and 12 or coalesce(comando,'') not in ('Porto livre','Proteção naval','Comércio aberto') or not exists(select 1 from expedicao.porto where ilha=lugar and comandante=eu.id) then raise exception 'Somente o comandante deste porto pode legislar'; end if;
    insert into expedicao.provincia(ilha,governador,taxa,lei) values(lugar,eu.id,n,comando)
    on conflict(ilha) do update set governador=eu.id,taxa=n,lei=comando;
 elsif acao='reverie' then
   if coalesce(comando,'') not in ('Abolir taxas','Reforçar escoltas') or not exists(select 1 from expedicao.porto where comandante=eu.id) then raise exception 'Apenas governantes participam do Reverie'; end if;
   update expedicao.campanha set ciclo=semana,voto=comando where jogador=eu.id;
 elsif acao in ('carregar_lote','entregar') then
   if not exists(select 1 from expedicao.rota where origem=lugar or rota.alvo=lugar) then raise exception 'Porto inválido';end if;
   if acao='carregar_lote' then
      if s.carga is not null or eu.saldo<20 then raise exception 'Já há carga ou faltam dobrões';end if;
      update expedicao.capitao set saldo=saldo-20 where id=eu.id;
      update expedicao.campanha set carga=lugar,ultima=now() where jogador=eu.id;
   else
      if s.carga is null or s.carga=lugar or s.ultima>now()-interval '60 seconds' then raise exception 'Leve a carga a outro porto após um minuto';end if;
      select p.* into reg from expedicao.provincia p join expedicao.porto q on p.ilha=q.ilha and q.comandante=p.governador where p.ilha=lugar;
      ganho:=24+length(lugar)%9+case when reg.lei='Comércio aberto' then 3 else 0 end;
      n:=coalesce(reg.taxa,0)*ganho/100;
      if (select sum(case when voto='Abolir taxas' then 1 else -1 end) from expedicao.campanha where ciclo=semana-1)>0 then n:=0;end if;
      update expedicao.campanha set carga=null where jogador=eu.id;
      update expedicao.capitao set saldo=saldo+ganho-n where id=eu.id;
      update expedicao.capitao set saldo=saldo+n where id=reg.governador;
   end if;
 elsif acao='desafiar' then
    if alvo is null or alvo=eu.id or coalesce(comando,'') not in ('Duelo','Abordagem','Cerco','Caçada') or not exists(select 1 from expedicao.capitao where id=alvo and coalesce(suspenso,now())<=now()) then raise exception 'Desafio inválido';end if;
    if exists(select 1 from expedicao.arena where expira>now() and ((etapa='aguarda' and a=eu.id) or (etapa='lutando' and eu.id in (a,b)))) then raise exception 'Você já tem um desafio';end if;
    if comando='Cerco' and not exists(select 1 from expedicao.porto where ilha=lugar and comandante=alvo) then raise exception 'Escolha o governante do porto';end if;
    insert into expedicao.arena(a,b,tipo,ilha) values(eu.id,alvo,comando,lugar);

 elsif acao in ('aceitar','recusar','golpe','render') then
   select * into duelo from expedicao.arena where id=alvo and expira>now() and eu.id in(a,b) for update;
   if duelo.id is null then raise exception 'Desafio expirado';end if;
   if acao='recusar' and duelo.etapa='aguarda' then update expedicao.arena set etapa='cancelado' where id=alvo;
   elsif acao='aceitar' and duelo.etapa='aguarda' and duelo.b=eu.id then
     if exists(select 1 from expedicao.arena where expira>now() and etapa='lutando' and (a in (duelo.a,duelo.b) or b in (duelo.a,duelo.b))) or exists(select 1 from expedicao.bordo where jogador=duelo.a) or exists(select 1 from expedicao.campanha where jogador=duelo.a and preso>now()) then raise exception 'Participante indisponível';end if;
     update expedicao.arena set etapa='lutando',expira=now()+interval '10 minutes',aviso='Combate iniciado' where id=alvo;
   elsif duelo.etapa='lutando' and acao in ('golpe','render') then
     idx:=case when eu.id=duelo.a then 1 else 2 end;
     rival:=case when duelo.tipo='Caçada' then 3 else 3-idx end;
     if duelo.hp[idx]<=0 or duelo.ultimo[idx]>now()-interval '1 second' then raise exception 'Aguarde o próximo golpe';end if;
     if acao='render' then duelo.hp[idx]:=0;duelo.aviso:=eu.nome||' se rendeu.';
     else
       if coalesce(comando,'') not in ('Ataque','Esquiva','Contra-ataque','Supremo','Canhão') or (comando='Canhão' and duelo.tipo not in ('Abordagem','Cerco')) then raise exception 'Ação inválida';end if;
       if comando='Supremo' and duelo.combo[idx]<3 then raise exception 'Acumule três ataques';end if;
       dano:=case comando when 'Canhão' then 28 when 'Ataque' then 22 when 'Supremo' then 56 else 0 end;
       if comando in ('Ataque','Canhão') then duelo.combo[idx]:=least(3,duelo.combo[idx]+1);end if;
       if comando='Supremo' then duelo.combo[idx]:=0;end if;
       if dano>0 and exists(select 1 from expedicao.fruto where dono=eu.id and ativo) then
          dano:=dano+4+case when s.ramo='Impacto' then 3 else 0 end+case when s.dominio>=10 and comando='Supremo' then 17 else 0 end;
          if s.ramo='Regeneração' and comando='Supremo' then duelo.hp[idx]:=least(160,duelo.hp[idx]+25);end if;
          if s.ramo='Resistência' and comando='Ataque' then duelo.hp[idx]:=least(160,duelo.hp[idx]+4);end if;
       end if;
       if rival<>3 and comando='Canhão' and exists(select 1 from expedicao.fruto where dono=case when idx=1 then duelo.b else duelo.a end and ativo) then dano:=dano+6;end if;
       if rival<>3 and duelo.ultimo[rival]>now()-interval '2 seconds' then
          if duelo.acao[rival]='Esquiva' then dano:=0;
          elsif duelo.acao[rival]='Contra-ataque' then dano:=dano/2;duelo.hp[idx]:=greatest(0,duelo.hp[idx]-12);end if;
          duelo.acao[rival]:='';
       end if;
       duelo.acao[idx]:=comando;duelo.ultimo[idx]:=now();duelo.turnos:=duelo.turnos+1;
       duelo.hp[rival]:=greatest(0,duelo.hp[rival]-dano);
       if rival=3 and duelo.hp[3]>0 and comando<>'Esquiva' then
          retorno:=case when duelo.hp[3]<110 then 24 else 13 end;
          if comando='Contra-ataque' then duelo.hp[3]:=greatest(0,duelo.hp[3]-14);retorno:=3;end if;
          duelo.hp[idx]:=greatest(0,duelo.hp[idx]-retorno);
       end if;
       duelo.aviso:=eu.nome||' · '||comando||' · '||dano||' de dano';
     end if;
     if (rival=3 and (duelo.hp[3]<=0 or (duelo.hp[1]=0 and duelo.hp[2]=0))) or (rival<>3 and least(duelo.hp[1],duelo.hp[2])<=0) then
       duelo.etapa:='fim';
       if rival=3 then
          if duelo.hp[3]=0 then duelo.vencedor:=eu.id;aviso:='Uma dupla derrotou o colosso do abismo.';end if;
       else
          duelo.vencedor:=case when duelo.hp[1]=0 then duelo.b else duelo.a end;
          alvo:=case when duelo.vencedor=duelo.a then duelo.b else duelo.a end;
          select nome into outro from expedicao.capitao where id=duelo.vencedor;
          aviso:=outro||' venceu uma disputa de '||duelo.tipo||'.';
          if duelo.tipo='Abordagem' then
            update expedicao.fruto set dono=duelo.vencedor,preco=null where nome=(select nome from expedicao.fruto where dono=alvo and not ativo order by nome limit 1);
          elsif duelo.tipo='Cerco' then
            update expedicao.porto set comandante=duelo.vencedor,lado=coalesce((select lado from expedicao.capitao where id=duelo.vencedor),lado),quando=now() where ilha=duelo.ilha and comandante=alvo;
            update expedicao.campanha set preso=now()+(2+least(5,merito/30))*interval '1 minute',feridas=feridas+1 where jogador=alvo;
          end if;
       end if;
       if duelo.vencedor is not null and duelo.turnos>=5 then
          update expedicao.campanha set merito=merito+10,dominio=dominio+case when exists(select 1 from expedicao.fruto f where f.dono=campanha.jogador and f.ativo) then 1 else 0 end where jogador=duelo.vencedor or (rival=3 and jogador in (duelo.a,duelo.b));
       end if;
     end if;
     update expedicao.arena set etapa=duelo.etapa,hp=duelo.hp,ultimo=duelo.ultimo,combo=duelo.combo,acao=duelo.acao,turnos=duelo.turnos,aviso=duelo.aviso,vencedor=duelo.vencedor where id=duelo.id;
   else raise exception 'Ação indisponível';end if;
 elsif acao='resgatar' then
   if eu.saldo<10 then raise exception 'Faltam dobrões';end if;
   update expedicao.campanha set preso=null where jogador=alvo and preso>now() and jogador<>eu.id;
   if not found then raise exception 'Jogador livre';end if;
   update expedicao.capitao set saldo=saldo-10 where id=eu.id;
   aviso:=eu.nome||' libertou um prisioneiro de Impel Down.';
 elsif acao='fuga' then
   if s.preso is null or s.preso<=now() or eu.saldo<15 then raise exception 'Confira a prisão e o saldo';end if;
   update expedicao.campanha set preso=null where jogador=eu.id;
   update expedicao.capitao set saldo=saldo-15 where id=eu.id;
 elsif acao='sentenca' and s.preso>now() and comando='CONFIRMO' then
   update expedicao.campanha set merito=0,dominio=0,ramo=null,preso=null,legado=legado+1,feridas=0 where jogador=eu.id;
   update expedicao.fruto set dono=null,preco=null,ativo=false where dono=eu.id;
   aviso:='Fim da geração de '||eu.nome||'. Sua linhagem assume o leme.';
 elsif acao not in ('listar','consultar') then raise exception 'Comando desconhecido'; end if;
 if aviso is not null then insert into expedicao.noticia(texto) values(aviso);end if;
 if acao not in ('listar','consultar') then perform expedicao.avisar('grand-line');end if;
 select jsonb_build_object('agora',now(),'eu',eu.id,'campanha',(select to_jsonb(c) from expedicao.campanha c where jogador=eu.id),
 'saldo',(select saldo from expedicao.capitao where id=eu.id),
 'lutas',(select jsonb_agg(t) from (select d.*,x.nome nomea,y.nome nomeb from expedicao.arena d join expedicao.capitao x on x.id=d.a join expedicao.capitao y on y.id=d.b where eu.id in(d.a,d.b) and d.expira>now() and d.etapa<>'cancelado' order by (d.etapa='lutando') desc,d.id desc limit 10)t),
 'reinos',(select jsonb_agg(t) from (select q.ilha,q.comandante,q.lado,c.nome,p.taxa,p.lei from expedicao.porto q join expedicao.capitao c on c.id=q.comandante left join expedicao.provincia p on q.ilha=p.ilha and q.comandante=p.governador)t),
 'frutas',(select jsonb_agg(f) from expedicao.fruto f where f.dono=eu.id or f.preco is not null),
 'tesouros',(select jsonb_agg(t) from expedicao.reliquia t where t.dono=eu.id),
 'jogadores',(select jsonb_agg(t) from (select c.id,c.nome,c.bando,c.lado,c.pontos,f.org,f.merito,f.preso from expedicao.capitao c left join expedicao.campanha f on f.jogador=c.id where c.suspenso is null or c.suspenso<=now() order by coalesce(f.merito,0) desc,c.pontos desc,c.id limit 160)t),
 'cargas',(select jsonb_agg(t) from (select id,tipo from expedicao.carga where dono=eu.id and not retirado and preco is null and not exists(select 1 from expedicao.leilao where lote=carga.id and not concluido) limit 50)t),
 'leiloes',(select jsonb_agg(t) from (select l.*,c.tipo from expedicao.leilao l join expedicao.carga c on c.id=l.lote where not concluido order by l.fim limit 50)t),
 'votos',(select jsonb_agg(t) from (select voto,count(*) total from expedicao.campanha where ciclo=semana group by voto)t),
 'extrato',(select jsonb_agg(t) from (select motivo,saldo,banco,quando from expedicao.movimento where jogador=eu.id order by id desc limit 18)t)) into estado;
 return estado;
end $$;
revoke all on function public.onda(uuid,text,jsonb) from public;
grant execute on function public.onda(uuid,text,jsonb) to anon, authenticated;
notify pgrst,'reload schema';
commit;
