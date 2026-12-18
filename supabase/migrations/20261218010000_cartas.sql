-- Cartas: conversaciones lentas entre dos luces que aceptaron escribirse.
-- Sin nombres, sin "escribiendo…", sin visto. Cada carta llega un rato después de enviarse,
-- y hasta que la otra luz no contesta no se puede mandar otra. Se puede terminar, bloquear y reportar.
-- Nadie ve el id de la otra persona: todo pasa por funciones que lo resuelven adentro.

-- Puertas: un id al azar por persona, distinto de su cuenta, que viaja en Compañía para invitarla.
create table public.doors (
  user_id uuid primary key references auth.users (id) on delete cascade,
  id uuid not null unique default gen_random_uuid(),
  created_at timestamptz not null default now()
);
alter table public.doors enable row level security;
-- Sin políticas: solo las funciones la leen.

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  a uuid not null references auth.users (id) on delete cascade, -- quien invita
  b uuid not null references auth.users (id) on delete cascade, -- quien recibe la invitación
  status text not null default 'invited' check (status in ('invited', 'open', 'closed')),
  created_at timestamptz not null default now(),
  opened_at timestamptz,
  closed_at timestamptz,
  check (a <> b)
);
-- Entre dos luces, una sola conversación viva a la vez.
create unique index conversations_one_live on public.conversations (least(a, b), greatest(a, b)) where status <> 'closed';
create index on public.conversations (a);
create index on public.conversations (b);
alter table public.conversations enable row level security;

create table public.letters (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations (id) on delete cascade,
  sender uuid not null references auth.users (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  created_at timestamptz not null default now(),
  -- Llega un rato después: sin apuro, sin ida y vuelta de chat.
  deliver_at timestamptz not null default now() + interval '3 minutes'
);
create index on public.letters (conversation_id, created_at);
alter table public.letters enable row level security;

create table public.blocks (
  blocker uuid not null references auth.users (id) on delete cascade,
  blocked uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked)
);
alter table public.blocks enable row level security;

create table public.letter_reports (
  id uuid primary key default gen_random_uuid(),
  letter_id uuid not null references public.letters (id) on delete cascade,
  reporter uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (letter_id, reporter)
);
alter table public.letter_reports enable row level security;
-- Ninguna de estas tablas tiene políticas: se usan solo desde las funciones de abajo.

-- La puerta propia (se crea la primera vez). Solo con cuenta de Google.
create or replace function public.my_door()
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare d uuid;
begin
  if auth.uid() is null or not public.is_linked() then return null; end if;
  select id into d from public.doors where user_id = auth.uid();
  if d is null then
    insert into public.doors (user_id) values (auth.uid()) returning id into d;
  end if;
  return d;
end $$;

-- Invitar a la luz de una puerta. Devuelve el id de la conversación.
create or replace function public.invite_to_write(door uuid)
returns uuid
language plpgsql security definer set search_path = ''
as $$
declare me uuid := auth.uid(); other uuid; conv uuid;
begin
  if me is null or not public.is_linked() then raise exception 'Para escribirse hace falta entrar con Google.' using errcode = 'P0001'; end if;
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

-- Mis conversaciones, sin el id de la otra persona.
create or replace function public.my_conversations()
returns table (id uuid, status text, invited_me boolean, created_at timestamptz, last_at timestamptz, my_turn boolean, letters integer)
language sql stable security definer set search_path = ''
as $$
  select c.id, c.status, c.b = auth.uid(), c.created_at,
    (select max(l.created_at) from public.letters l where l.conversation_id = c.id and (l.sender = auth.uid() or l.deliver_at <= now())),
    -- Te toca si la última carta que te llegó es de la otra luz (o si todavía nadie escribió).
    coalesce((select l.sender <> auth.uid() from public.letters l
               where l.conversation_id = c.id and (l.sender = auth.uid() or l.deliver_at <= now())
               order by l.created_at desc limit 1), true),
    (select count(*)::int from public.letters l where l.conversation_id = c.id and (l.sender = auth.uid() or l.deliver_at <= now()))
  from public.conversations c
  where auth.uid() in (c.a, c.b)
    and (c.status <> 'closed' or c.closed_at > now() - interval '7 days')
  order by coalesce((select max(l.created_at) from public.letters l where l.conversation_id = c.id), c.created_at) desc
  limit 50
$$;

-- Aceptar o no una invitación. "Ahora no" la cierra sin avisarle nada más a la otra luz.
create or replace function public.answer_invite(conv uuid, yes boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  update public.conversations
     set status = case when yes then 'open' else 'closed' end,
         opened_at = case when yes then now() end,
         closed_at = case when yes then null else now() end
   where id = conv and b = auth.uid() and status = 'invited';
  if not found then raise exception 'Esa invitación ya no está.' using errcode = 'P0001'; end if;
end $$;

-- Las cartas de una conversación: las tuyas, y las de la otra luz que ya llegaron.
create or replace function public.conversation_letters(conv uuid)
returns table (id uuid, body text, mine boolean, created_at timestamptz, arrived boolean)
language sql stable security definer set search_path = ''
as $$
  select l.id, l.body, l.sender = auth.uid(), l.created_at, l.deliver_at <= now()
    from public.letters l
    join public.conversations c on c.id = l.conversation_id
   where l.conversation_id = conv and auth.uid() in (c.a, c.b)
     and (l.sender = auth.uid() or l.deliver_at <= now())
   order by l.created_at
$$;

-- Mandar una carta. Una a la vez: hasta que la otra luz conteste, no se manda otra.
create or replace function public.send_letter(conv uuid, body text)
returns void
language plpgsql security definer set search_path = ''
as $$
declare me uuid := auth.uid(); c public.conversations; last_sender uuid; text_ text := btrim(body);
begin
  select * into c from public.conversations where id = conv;
  if c.id is null or me not in (c.a, c.b) then raise exception 'Esa conversación ya no está.' using errcode = 'P0001'; end if;
  if c.status = 'invited' then raise exception 'La otra luz todavía no aceptó. Cuando acepte, podés escribirle.' using errcode = 'P0001'; end if;
  if c.status <> 'open' then raise exception 'Esta conversación terminó.' using errcode = 'P0001'; end if;
  if char_length(text_) = 0 then return; end if;
  if char_length(text_) > 500 then raise exception 'La carta es un poco larga. Probá con menos de 500 letras.' using errcode = 'P0001'; end if;
  select sender into last_sender from public.letters where conversation_id = conv order by created_at desc limit 1;
  if last_sender = me then raise exception 'Ya le escribiste. Cuando conteste, podés seguir.' using errcode = 'P0001'; end if;
  if (select count(*) from public.letters where sender = me and created_at > now() - interval '1 day') >= 20 then
    raise exception 'Por hoy ya escribiste mucho. Mañana podés seguir.' using errcode = 'P0001';
  end if;
  insert into public.letters (conversation_id, sender, body) values (conv, me, text_);
end $$;

-- Terminar la conversación (cualquiera de las dos luces, en cualquier momento).
create or replace function public.close_conversation(conv uuid)
returns void
language sql security definer set search_path = ''
as $$
  update public.conversations set status = 'closed', closed_at = now()
   where id = conv and auth.uid() in (a, b) and status <> 'closed'
$$;

-- Bloquear a la otra luz: termina la conversación y no puede volver a invitarte.
create or replace function public.block_in_conversation(conv uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
declare me uuid := auth.uid(); other uuid;
begin
  select case when a = me then b else a end into other from public.conversations where id = conv and me in (a, b);
  if other is null then raise exception 'Esa conversación ya no está.' using errcode = 'P0001'; end if;
  insert into public.blocks (blocker, blocked) values (me, other) on conflict do nothing;
  update public.conversations set status = 'closed', closed_at = now() where id = conv and status <> 'closed';
end $$;

-- Reportar una carta que te llegó. Quien modera solo lee las cartas reportadas.
create or replace function public.report_letter(letter uuid)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if not exists (
    select 1 from public.letters l join public.conversations c on c.id = l.conversation_id
     where l.id = letter and l.sender <> auth.uid() and auth.uid() in (c.a, c.b) and l.deliver_at <= now()
  ) then raise exception 'Esa carta ya no está.' using errcode = 'P0001'; end if;
  insert into public.letter_reports (letter_id, reporter) values (letter, auth.uid()) on conflict do nothing;
end $$;

-- Para quien modera: las cartas reportadas (solo esas) y qué hacer con ellas.
create or replace function public.reported_letters()
returns table (report_id uuid, letter_id uuid, conversation_id uuid, body text, created_at timestamptz)
language sql stable security definer set search_path = ''
as $$
  select r.id, l.id, l.conversation_id, l.body, r.created_at
    from public.letter_reports r join public.letters l on l.id = r.letter_id
   where public.is_moderator()
   order by r.created_at
$$;

create or replace function public.resolve_letter_report(report uuid, close_it boolean)
returns void
language plpgsql security definer set search_path = ''
as $$
declare conv uuid;
begin
  if not public.is_moderator() then raise exception 'Solo moderadores.' using errcode = '42501'; end if;
  select l.conversation_id into conv from public.letter_reports r join public.letters l on l.id = r.letter_id where r.id = report;
  if close_it and conv is not null then
    update public.conversations set status = 'closed', closed_at = now() where id = conv and status <> 'closed';
  end if;
  delete from public.letter_reports where id = report;
end $$;

-- Todo esto solo para quien entró (adentro, cada función vuelve a chequear quién es).
do $$
declare f text;
begin
  foreach f in array array[
    'public.my_door()', 'public.invite_to_write(uuid)', 'public.my_conversations()', 'public.answer_invite(uuid, boolean)',
    'public.conversation_letters(uuid)', 'public.send_letter(uuid, text)', 'public.close_conversation(uuid)',
    'public.block_in_conversation(uuid)', 'public.report_letter(uuid)', 'public.reported_letters()',
    'public.resolve_letter_report(uuid, boolean)'
  ] loop
    execute format('revoke all on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;

-- Retención: las invitaciones sin contestar se cierran a los 7 días, y las conversaciones
-- terminadas se borran (con sus cartas) a los 30 días de terminar.
create or replace function public.cleanup_old_rows()
returns void
language sql security definer set search_path = ''
as $$
  delete from public.pending_notes where created_at < now() - interval '30 days';
  delete from public.note_log where created_at < now() - interval '30 days';
  update public.conversations set status = 'closed', closed_at = now()
   where status = 'invited' and created_at < now() - interval '7 days';
  delete from public.conversations where status = 'closed' and closed_at < now() - interval '30 days';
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
