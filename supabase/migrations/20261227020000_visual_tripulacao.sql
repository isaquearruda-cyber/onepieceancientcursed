-- A tripulação recebe as mesmas proporções permitidas pela presença na costa.
-- Altera só a lista de campos do visual, mantendo os demais ramos e os privilégios.
begin;
do $filtro$
declare
  definicao text := pg_get_functiondef('public.horizonte(uuid,text,jsonb)'::regprocedure);
  original text := $texto$or (key in ('altura','musculos','tatuagem','porte','penteado','olhar','traje','acessorio','chapeu') and value::text ~ '^[0-5]$');$texto$;
  ampliado text := $texto$or (key in ('altura','musculos','tatuagem','porte','penteado','olhar','traje','acessorio','chapeu') and value::text ~ '^[0-5]$')
     or (key in ('rosto','boca','nariz','especie','ombros','cintura','quadris','pernas','bracos','tronco') and value::text ~ '^[0-2]$');$texto$;
begin
  if position(ampliado in definicao)>0 then return;end if;
  if position(original in definicao)=0 then raise exception 'Filtro de visual inesperado';end if;
  execute replace(definicao,original,ampliado);
end
$filtro$;
commit;
