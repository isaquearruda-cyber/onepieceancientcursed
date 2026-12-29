-- Compartilha só o identificador gráfico de cada peça. O inventário e os
-- atributos de combate não são enviados nem determinados por este visual.
begin;
do $filtro$
declare
  definicao text := pg_get_functiondef('public.horizonte(uuid,text,jsonb)'::regprocedure);
  original text := $texto$or (key = 'barba' and value::text ~ '^[0-4]$')$texto$;
  ampliado text := $texto$or (key in ('vArma','vRoupa','vAcessorio','vReliquia','vNaval')
         and jsonb_typeof(value)='number' and value::text ~ '^[1-8]([01][0-9]|2[0-4])$')
     $texto$ || original;
begin
  if position(ampliado in definicao)>0 then return;end if;
  if position(original in definicao)=0 then raise exception 'Filtro de visual inesperado';end if;
  execute replace(definicao,original,ampliado);
end
$filtro$;
-- O gesto é visual. O duelo mantém a mesma lista de ações e o mesmo dano.
do $gesto$
declare
  definicao text := pg_get_functiondef('public.litoral(uuid,text,jsonb)'::regprocedure);
  original text := $texto$args->>'gesto' in ('golpe','esquivar','aparar','salto','poder')$texto$;
  ampliado text := $texto$args->>'gesto' in ('golpe','forte','esquivar','aparar','salto','poder')$texto$;
begin
  if position(ampliado in definicao)>0 then return;end if;
  if position(original in definicao)=0 then raise exception 'Filtro de gesto inesperado';end if;
  execute replace(definicao,original,ampliado);
end
$gesto$;
commit;
