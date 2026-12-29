-- Somente em banco descartável com as migrações instaladas.
begin;
do $$
declare
  k uuid[]:='{}'; ids bigint[]:='{}'; c bigint; t bigint; outro bigint; sala bigint; r jsonb; bloqueado boolean; partida bigint;
begin
 for i in 1..21 loop
  k[i]:=gen_random_uuid();
  insert into expedicao.capitao(chave,nome) values(k[i],'Teste '||i) returning id into c;
  ids[i]:=c;
  insert into expedicao.atelie(jogador,raca,modelo) values(c,'Humano','{}');
  insert into expedicao.costa(jogador,ilha,x,z,giro,em) values(c,'east-foosha',0,-38,0,now());
 end loop;
 perform public.horizonte(k[1],'grupo','{"raca":"Oni","modelo":{"barba":4,"rosto":1,"asas":true}}');
 assert (select raca='Humano' and modelo='{"barba":4,"rosto":1}'::jsonb from expedicao.atelie where jogador=ids[1]);
 perform public.horizonte(k[1],'grupo','{"raca":"Humano","modelo":{"barba":5,"penteado":2}}');
 assert (select modelo='{"penteado":2}'::jsonb from expedicao.atelie where jogador=ids[1]);
 perform public.horizonte(k[1],'grupo','{"raca":"Humano","modelo":{"vArma":112,"vRoupa":202,"vAcessorio":315,"vNaval":210,"vReliquia":401,"preco":299999}}');
 assert (select modelo='{"vArma":112,"vRoupa":202,"vAcessorio":315,"vNaval":210,"vReliquia":401}'::jsonb from expedicao.atelie where jogador=ids[1]);
 perform public.horizonte(k[1],'grupo','{"raca":"Humano","modelo":{"penteado":1,"vArma":"112","vRoupa":225,"vNaval":{},"vAcessorio":-1,"vReliquia":982}}');
 assert (select modelo='{"penteado":1}'::jsonb from expedicao.atelie where jogador=ids[1]);
 perform public.litoral(k[1],'entrar','{"ilha":"east-foosha","x":0,"z":-38,"giro":0,"raca":"Humano","modelo":{"vArma":112,"vRoupa":202}}');
 perform public.litoral(k[1],'ver','{"ilha":"east-foosha","x":0,"z":-38,"giro":0,"gesto":"forte"}');
 r:=public.litoral(k[2],'ver','{"ilha":"east-foosha","x":1,"z":-38,"giro":0}');
 assert exists(select 1 from jsonb_array_elements(r->'pessoas') p where (p->>'id')::bigint=ids[1]
    and p->>'gesto'='forte' and p->'modelo' @> '{"vArma":112,"vRoupa":202}'::jsonb);
 perform public.litoral(k[1],'ver','{"ilha":"east-foosha","x":0,"z":-38,"giro":0,"gesto":"aparar"}');
 r:=public.litoral(k[2],'ver','{"ilha":"east-foosha","x":0,"z":-38,"giro":0}');
 assert exists(select 1 from jsonb_array_elements(r->'pessoas') p where (p->>'id')::bigint=ids[1] and p->>'gesto'='aparar');
 r:=public.tripulacoes(k[1],'criar','{"nome":"Maré de teste"}');
 t:=(r#>>'{grupo,id}')::bigint;
 assert r->>'cargo'='Capitão';
 perform public.tripulacoes(k[1],'convidar',jsonb_build_object('id',ids[2]));
 perform public.tripulacoes(k[2],'aceitar',jsonb_build_object('id',t));
 perform public.tripulacoes(k[2],'depositar','{"valor":100}');
 bloqueado:=false;
 begin
   perform public.tripulacoes(k[2],'dividir','{"valor":5}');
 exception when raise_exception then bloqueado:=true;end;
 assert bloqueado;
 perform public.tripulacoes(k[1],'promover',jsonb_build_object('id',ids[2]));
 perform public.tripulacoes(k[1],'pagar',jsonb_build_object('id',ids[2],'valor',10));
 r:=public.tripulacoes(k[1],'dividir','{"valor":10}');
 assert (r#>>'{grupo,cofre}')::int=70 and (r->>'saldo')::int=130;
 insert into expedicao.porto(ilha,lado,comandante) values('east-foosha','Piratas',ids[1])
  on conflict(ilha) do update set comandante=excluded.comandante;
 perform public.tripulacoes(k[1],'base','{"ilha":"east-foosha"}');
 r:=public.tripulacoes(k[3],'criar','{"nome":"Navegantes de teste"}');
 outro:=(r#>>'{grupo,id}')::bigint;
 perform public.tripulacoes(k[3],'aliar',jsonb_build_object('id',t));
 perform public.tripulacoes(k[1],'aliar',jsonb_build_object('id',outro));
 perform public.tripulacoes(k[1],'recompensa',jsonb_build_object('id',ids[3],'valor',50));
 perform public.tripulacoes(k[1],'cancelar',jsonb_build_object('id',ids[3]));
 perform public.tripulacoes(k[1],'recompensa',jsonb_build_object('id',ids[3],'valor',50));
 for i in 1..2 loop
   insert into expedicao.arena(a,b,tipo) values(ids[2],ids[3],'Duelo') returning id into partida;
   update expedicao.arena set etapa='fim',turnos=5,vencedor=ids[2] where id=partida;
 end loop;
 r:=public.tripulacoes(k[2],'listar');
 assert (r->>'saldo')::int=90 and (r#>>'{copa,0,vitorias}')::int=1;
 r:=public.incursao(k[1],'criar');sala:=(r#>>'{equipe,id}')::bigint;
 for i in 2..21 loop
   perform public.incursao(k[1],'convidar',jsonb_build_object('id',ids[i]));
   begin
     perform public.incursao(k[i],'aceitar',jsonb_build_object('id',sala));
     assert i<21;
   exception when raise_exception then assert i=21;end;
 end loop;
 update expedicao.costa set x=1 where jogador=ids[20];
 r:=public.litoral(k[1],'ver','{"x":0,"z":-38,"giro":0,"ilha":"east-foosha"}');
 assert jsonb_array_length(r->'pessoas')=19;
 assert exists(select 1 from jsonb_array_elements(r->'pessoas') v where (v->>'id')::bigint=ids[20]);
 r:=public.incursao(k[1],'iniciar');
 assert (r#>>'{equipe,total}')::int=4800;
 perform public.incursao(k[3],'lutar','{"golpe":"aparar"}');
 r:=public.incursao(k[1],'lutar','{"golpe":"golpe"}');
 assert (r#>>'{equipe,chefe}')::int=4760;
 for n in 1..11 loop
   update expedicao.aliado set ultima=now()-interval '1 second' where expedicao.aliado.sala=(r#>>'{equipe,id}')::bigint;
   for i in 1..20 loop
      r:=public.incursao(k[i],'lutar','{"golpe":"golpe"}');
      exit when r#>>'{equipe,estado}'='vitoria';
   end loop;
   exit when r#>>'{equipe,estado}'='vitoria';
 end loop;
 assert r#>>'{equipe,estado}'='vitoria',r#>>'{equipe,chefe}';
 assert (select count(*) from expedicao.capitao where id=any(ids) and pontos=20)=20;
end $$;
rollback;
