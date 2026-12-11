-- Retención: las notas pendientes y el registro del límite diario se borran a los 30 días.
-- cleanup_old_rows() ya existía, pero nada la ejecutaba. Ahora corre una vez por día con pg_cron.

create extension if not exists pg_cron with schema pg_catalog;

select cron.schedule(
  'bajar-limpieza-diaria',
  '15 4 * * *',
  $$ select public.cleanup_old_rows() $$
);

-- La limpieza la corre solo el sistema: nadie la llama por la API.
revoke all on function public.cleanup_old_rows() from public, anon, authenticated;
