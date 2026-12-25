-- Credencial de uso único, entregue por canal privado. Apenas o operador do banco pode emiti-la.
begin;
create table expedicao.convite_mestre (
  jogador bigint primary key references expedicao.capitao(id),
  chave uuid not null unique,
  expira timestamptz not null default now()+interval '7 days'
);
alter table expedicao.convite_mestre enable row level security;
revoke all on expedicao.convite_mestre from public,anon,authenticated;

create function public.assumir_painel(segredo uuid,convite uuid) returns jsonb
language plpgsql security definer set search_path=pg_catalog,pg_temp as $$
declare
  autor bigint;
begin
  delete from expedicao.convite_mestre m using expedicao.capitao c
    where c.id=m.jogador and c.chave=segredo and m.chave=convite and m.expira>now()
    returning m.jogador into autor;
  if autor is null then raise exception 'Confira se está no mesmo personagem e navegador que entrou na frota. O convite só vale uma vez.'; end if;
  insert into expedicao.mestre values(autor) on conflict do nothing;
  return jsonb_build_object('ok',true);
end;
$$;
revoke all on function public.assumir_painel(uuid,uuid) from public;
grant execute on function public.assumir_painel(uuid,uuid) to anon,authenticated;
notify pgrst,'reload schema';
commit;
