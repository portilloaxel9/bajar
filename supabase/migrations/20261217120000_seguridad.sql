-- Seguridad: menos superficie expuesta, nada de spam desde luces anónimas
-- y una nota reportada por varias personas deja de mostrarse hasta que alguien la revise.

-- 1. Funciones -----------------------------------------------------------------

-- search_path fijo (el linter lo marcaba como mutable).
alter function public.bajar_topics_ok(text[]) set search_path = '';

-- El trigger del límite de notas no se llama por la API.
revoke all on function public.limit_pending_notes() from public, anon, authenticated;

-- is_moderator solo la usan las políticas de quien entró: sin sesión no hace falta.
revoke all on function public.is_moderator() from public, anon;
grant execute on function public.is_moderator() to authenticated;

-- approve_note: solo para quien entró (adentro vuelve a chequear que sea moderador).
revoke all on function public.approve_note(uuid) from public, anon;
grant execute on function public.approve_note(uuid) to authenticated;

-- 2. Luces anónimas: pueden usar bajar, pero no escribir notas ni reportar. ----
-- (Una luz anónima se crea con un toque; sin esto, cada una sumaría tres notas por día.)
create or replace function public.is_linked()
returns boolean
language sql stable set search_path = ''
as $$ select coalesce((auth.jwt() ->> 'is_anonymous')::boolean, true) is false $$;

create policy "solo con cuenta se deja una nota" on public.pending_notes
  as restrictive for insert to authenticated with check (public.is_linked());
create policy "solo con cuenta se reporta" on public.reports
  as restrictive for insert to authenticated with check (public.is_linked());

-- 3. Reportes: con tres reportes distintos, la nota deja de mostrarse. -----------
-- Quien modera la sigue viendo y decide: borrarla, o cerrar los reportes y que vuelva.
alter table public.notes add column if not exists report_count integer not null default 0;

create or replace function public.count_reports()
returns trigger
language plpgsql security definer set search_path = ''
as $$
begin
  if tg_op = 'INSERT' then
    update public.notes set report_count = report_count + 1 where id = new.note_id;
    return new;
  end if;
  update public.notes set report_count = greatest(report_count - 1, 0) where id = old.note_id;
  return old;
end $$;
revoke all on function public.count_reports() from public, anon, authenticated;

drop trigger if exists reports_count on public.reports;
create trigger reports_count after insert or delete on public.reports
  for each row execute function public.count_reports();

update public.notes n set report_count = (select count(*) from public.reports r where r.note_id = n.id);

drop policy if exists "cualquiera lee notas" on public.notes;
create policy "cualquiera lee notas no reportadas" on public.notes
  for select to anon, authenticated using (report_count < 3);
create policy "moderadores leen todas las notas" on public.notes
  for select to authenticated using (public.is_moderator());

-- Nadie cambia el contador a mano (ni el resto de la nota): no hay política de update,
-- y por las dudas se quita el permiso.
revoke update on public.notes from anon, authenticated;

-- 4. Retención: también se borran las luces anónimas sin uso en 30 días. ----------
-- (Con ellas se va todo lo suyo, en cascada.) Las cuentas de Google no se tocan.
create or replace function public.cleanup_old_rows()
returns void
language sql security definer set search_path = ''
as $$
  delete from public.pending_notes where created_at < now() - interval '30 days';
  delete from public.note_log where created_at < now() - interval '30 days';
  delete from auth.users u
   where u.is_anonymous
     and u.created_at < now() - interval '30 days'
     and not exists (
       select 1 from auth.sessions s
        where s.user_id = u.id
          and coalesce(s.refreshed_at, s.updated_at, s.created_at) > now() - interval '30 days'
     );
$$;
revoke all on function public.cleanup_old_rows() from public, anon, authenticated;
