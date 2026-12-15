-- Personalizar: lo que a cada persona le está pasando, si quiere contarlo.
-- Solo temas de una lista cerrada (nunca texto libre) y como mucho tres.
-- Cada persona ve, cambia y borra lo suyo, y nadie más: ni otras personas ni quienes moderan.

create or replace function public.bajar_topics_ok(xs text[])
returns boolean
language sql immutable
as $$
  select coalesce(cardinality(xs), 0) <= 3
     and xs <@ array['separacion','pareja','duelo','tristeza','soledad','ansiedad','insomnio','presion','familia']::text[]
$$;

create table public.situations (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  topics text[] not null default '{}' check (public.bajar_topics_ok(topics)),
  updated_at timestamptz not null default now()
);
alter table public.situations enable row level security;

create policy "cada quien ve lo suyo" on public.situations
  for select to authenticated using (user_id = auth.uid());
create policy "cada quien guarda lo suyo" on public.situations
  for insert to authenticated with check (user_id = auth.uid());
create policy "cada quien cambia lo suyo" on public.situations
  for update to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy "cada quien borra lo suyo" on public.situations
  for delete to authenticated using (user_id = auth.uid());

-- Notas para alguien que pasa por algo puntual (opcional). La nota sigue siendo anónima.
alter table public.pending_notes add column topic text
  check (topic is null or public.bajar_topics_ok(array[topic]));
alter table public.notes add column topic text
  check (topic is null or public.bajar_topics_ok(array[topic]));

-- Aprobar: ahora también pasa el tema.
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
  insert into public.notes (body, author, topic) values (p.body, 'alguien', p.topic) returning * into n;
  return n;
end $$;

revoke all on function public.approve_note(uuid) from public, anon;
grant execute on function public.approve_note(uuid) to authenticated;

-- Notas de la casa para cada tema: firmadas por bajar, nunca presentadas como de personas reales.
insert into public.notes (body, author, topic) values
  ('Que algo termine no dice nada malo de vos.', 'bajar', 'separacion'),
  ('Discutir no siempre es perderse. A veces es buscarse.', 'bajar', 'pareja'),
  ('Lo que extrañás habla de lo que quisiste.', 'bajar', 'duelo'),
  ('No hace falta encontrarle el porqué a la tristeza para dejarla pasar.', 'bajar', 'tristeza'),
  ('Ahora mismo alguien más está mirando esta misma noche.', 'bajar', 'soledad'),
  ('Lo que te asusta ahora no es todo lo que va a pasar.', 'bajar', 'ansiedad'),
  ('Descansar también cuenta, aunque no te duermas.', 'bajar', 'insomnio'),
  ('Valés lo mismo con todo hecho o con todo pendiente.', 'bajar', 'presion'),
  ('Podés poner distancia y seguir queriendo.', 'bajar', 'familia');
