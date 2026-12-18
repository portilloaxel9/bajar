-- Cuidado en las cartas:
-- 1) Antes de la primera carta, cada persona confirma que tiene 18 años o más y acepta las reglas (letter_pacts).
--    Sin eso no se puede invitar ni aceptar una invitación.
-- 2) Al reportar una carta se puede decir por qué. "Parece menor de edad" y "Habla de hacerse daño"
--    llegan primero a quien modera; "Parece menor de edad" además termina la conversación en el momento.

create table public.letter_pacts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  accepted_at timestamptz not null default now()
);
alter table public.letter_pacts enable row level security;
-- Sin políticas: solo las funciones la usan.

create or replace function public.accept_letter_pact()
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_linked() then
    raise exception 'Para escribirse hace falta entrar con Google.' using errcode = 'P0001';
  end if;
  insert into public.letter_pacts (user_id) values (auth.uid()) on conflict do nothing;
end $$;

create or replace function public.has_letter_pact()
returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.letter_pacts where user_id = auth.uid()) $$;

-- Invitar: ahora también pide el pacto de quien invita.
create or replace function public.invite_to_write(door uuid)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare me uuid := auth.uid(); other uuid; conv uuid;
begin
  if me is null or not public.is_linked() then raise exception 'Para escribirse hace falta entrar con Google.' using errcode = 'P0001'; end if;
  if not exists (select 1 from public.letter_pacts where user_id = me) then
    raise exception 'Antes de escribirse, aceptá las reglas de las cartas.' using errcode = 'P0001';
  end if;
  select user_id into other from public.doors where id = door;
  if other is null or other = me then raise exception 'Esa luz ya no está.' using errcode = 'P0001'; end if;
  if exists (select 1 from public.blocks where (blocker = me and blocked = other) or (blocker = other and blocked = me)) then
    raise exception 'Esa luz ya no está.' using errcode = 'P0001';
  end if;
  if exists (select 1 from public.conversations where least(a, b) = least(me, other) and greatest(a, b) = greatest(me, other) and status <> 'closed') then
    raise exception 'Ya se están escribiendo, o la invitación está esperando.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.conversations where a = me and status = 'invited') >= 3 then
    raise exception 'Ya tenés invitaciones esperando. Cuando las contesten, podés invitar a otra luz.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.conversations where a = me and created_at > now() - interval '1 day') >= 10 then
    raise exception 'Por hoy ya invitaste a varias luces. Mañana podés seguir.' using errcode = 'P0001';
  end if;
  insert into public.conversations (a, b) values (me, other) returning id into conv;
  return conv;
end $$;

-- Aceptar: también pide el pacto. "Ahora no" se puede siempre.
create or replace function public.answer_invite(conv uuid, yes boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if yes and not exists (select 1 from public.letter_pacts where user_id = auth.uid()) then
    raise exception 'Antes de escribirse, aceptá las reglas de las cartas.' using errcode = 'P0001';
  end if;
  update public.conversations
     set status = case when yes then 'open' else 'closed' end,
         opened_at = case when yes then now() end,
         closed_at = case when yes then null else now() end
   where id = conv and b = auth.uid() and status = 'invited';
  if not found then raise exception 'Esa invitación ya no está.' using errcode = 'P0001'; end if;
end $$;

-- Reportar con motivo.
alter table public.letter_reports add column reason text not null default 'other'
  check (reason in ('other', 'hurts', 'minor', 'self_harm'));

drop function public.report_letter(uuid);
create function public.report_letter(letter uuid, reason text default 'other')
returns void
language plpgsql security definer set search_path = ''
as $$
declare conv uuid; why text := coalesce(reason, 'other');
begin
  if why not in ('other', 'hurts', 'minor', 'self_harm') then why := 'other'; end if;
  select l.conversation_id into conv
    from public.letters l join public.conversations c on c.id = l.conversation_id
   where l.id = letter and l.sender <> auth.uid() and auth.uid() in (c.a, c.b) and l.deliver_at <= now();
  if conv is null then raise exception 'Esa carta ya no está.' using errcode = 'P0001'; end if;
  insert into public.letter_reports (letter_id, reporter, reason) values (letter, auth.uid(), why)
    on conflict (letter_id, reporter) do update set reason = excluded.reason;
  -- Si parece menor de edad, la conversación termina ya, sin esperar a quien modera.
  if why = 'minor' then
    update public.conversations set status = 'closed', closed_at = now() where id = conv and status <> 'closed';
  end if;
end $$;

drop function public.reported_letters();
create function public.reported_letters()
returns table (report_id uuid, letter_id uuid, conversation_id uuid, body text, reason text, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select r.id, l.id, l.conversation_id, l.body, r.reason, r.created_at
    from public.letter_reports r join public.letters l on l.id = r.letter_id
   where public.is_moderator()
   -- Primero lo urgente.
   order by case r.reason when 'self_harm' then 0 when 'minor' then 1 else 2 end, r.created_at
$$;

do $$
declare f text;
begin
  foreach f in array array[
    'public.accept_letter_pact()', 'public.has_letter_pact()', 'public.invite_to_write(uuid)',
    'public.answer_invite(uuid, boolean)', 'public.report_letter(uuid, text)', 'public.reported_letters()'
  ] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
