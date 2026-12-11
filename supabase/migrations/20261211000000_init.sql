-- Bajar: notas anónimas moderadas, reportes y moderadores.
-- Soltar no toca la base: lo que se escribe ahí nunca sale del dispositivo.
-- Presencia y pulsos viajan por Supabase Realtime (presence/broadcast), sin tablas.

create extension if not exists pgcrypto;

-- Moderadores ------------------------------------------------------------
create table public.moderators (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.moderators enable row level security;

create or replace function public.is_moderator()
returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.moderators where user_id = auth.uid()) $$;

create policy "moderadores se ven a sí mismos" on public.moderators
  for select to authenticated using (user_id = auth.uid());

-- Notas publicadas -------------------------------------------------------
create table public.notes (
  id uuid primary key default gen_random_uuid(),
  body text not null check (char_length(body) between 1 and 160),
  author text not null default 'alguien' check (author in ('bajar', 'alguien')),
  created_at timestamptz not null default now()
);
alter table public.notes enable row level security;

create policy "cualquiera lee notas" on public.notes
  for select to anon, authenticated using (true);
create policy "moderadores borran notas" on public.notes
  for delete to authenticated using (public.is_moderator());
-- Nadie inserta directo: solo approve_note() o el seed.

-- Notas pendientes de revisión -------------------------------------------
create table public.pending_notes (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 160),
  created_at timestamptz not null default now()
);
alter table public.pending_notes enable row level security;

create policy "cada quien deja su nota" on public.pending_notes
  for insert to authenticated with check (user_id = auth.uid());
create policy "cada quien ve su nota pendiente" on public.pending_notes
  for select to authenticated using (user_id = auth.uid() or public.is_moderator());
create policy "moderadores descartan" on public.pending_notes
  for delete to authenticated using (public.is_moderator());

-- Límite: una nota pendiente por persona y como mucho 3 por día.
create or replace function public.limit_pending_notes()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  if exists (select 1 from public.pending_notes where user_id = new.user_id) then
    raise exception 'Ya tenés una nota esperando revisión.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.note_log where user_id = new.user_id and created_at > now() - interval '1 day') >= 3 then
    raise exception 'Por hoy ya dejaste varias notas. Gracias.' using errcode = 'P0001';
  end if;
  insert into public.note_log (user_id) values (new.user_id);
  return new;
end $$;

-- Registro mínimo para el límite diario (sin el texto).
create table public.note_log (
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.note_log enable row level security;
create index on public.note_log (user_id, created_at);

create trigger pending_notes_limit before insert on public.pending_notes
  for each row execute function public.limit_pending_notes();

-- Reportes ---------------------------------------------------------------
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  note_id uuid not null references public.notes (id) on delete cascade,
  reporter uuid not null default auth.uid() references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (note_id, reporter)
);
alter table public.reports enable row level security;

create policy "cualquiera reporta" on public.reports
  for insert to authenticated with check (reporter = auth.uid());
create policy "moderadores ven reportes" on public.reports
  for select to authenticated using (public.is_moderator());
create policy "moderadores cierran reportes" on public.reports
  for delete to authenticated using (public.is_moderator());

-- Aprobar: mueve la nota de pendientes a publicadas -----------------------
create or replace function public.approve_note(pending_id uuid)
returns public.notes
language plpgsql security definer set search_path = public
as $$
declare
  p public.pending_notes;
  n public.notes;
begin
  if not public.is_moderator() then
    raise exception 'Solo moderadores.' using errcode = '42501';
  end if;
  delete from public.pending_notes where id = pending_id returning * into p;
  if p.id is null then
    raise exception 'La nota ya no está pendiente.';
  end if;
  insert into public.notes (body, author) values (p.body, 'alguien') returning * into n;
  return n;
end $$;

revoke all on function public.approve_note(uuid) from public, anon;
grant execute on function public.approve_note(uuid) to authenticated;

-- Retención: pendientes y registros se borran a los 30 días.
create or replace function public.cleanup_old_rows()
returns void
language sql security definer set search_path = public
as $$
  delete from public.pending_notes where created_at < now() - interval '30 days';
  delete from public.note_log where created_at < now() - interval '30 days';
$$;
