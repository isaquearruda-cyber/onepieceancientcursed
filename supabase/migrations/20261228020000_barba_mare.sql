-- O visual compartilhado pelo convés e pela ilha usa a mesma lista de campos.
begin;
do $filtro$
declare
  definicao text := pg_get_functiondef('public.horizonte(uuid,text,jsonb)'::regprocedure);
  original text := $texto$or (key in ('rosto','boca','nariz','especie','ombros','cintura','quadris','pernas','bracos','tronco') and value::text ~ '^[0-2]$');$texto$;
  ampliado text := $texto$or (key = 'barba' and value::text ~ '^[0-4]$')
     $texto$ || original;
begin
  if position(ampliado in definicao)>0 then return;end if;
  if position(original in definicao)=0 then raise exception 'Filtro de visual inesperado';end if;
  execute replace(definicao,original,ampliado);
end
$filtro$;
commit;
