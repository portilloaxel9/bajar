-- Aviso de carta: opcional y apagado por defecto. Cuando una carta llega (pasaron sus 3 minutos),
-- quien la recibe ve un solo aviso: "Te llegó una carta". Nunca el texto, nunca quién.
-- No hay avisos para volver, ni recordatorios, ni nada más: solo esto, y solo si la persona lo pidió.

create extension if not exists pg_net with schema extensions;

-- Dónde avisarle a cada persona (una por dispositivo). Sin políticas: solo las funciones y el servidor la usan.
create table public.push_subscriptions (
  endpoint text primary key check (endpoint like 'https://%' and char_length(endpoint) < 1000),
  user_id uuid not null references auth.users (id) on delete cascade,
  p256dh text not null check (char_length(p256dh) < 200),
  auth text not null check (char_length(auth) < 100),
  created_at timestamptz not null default now()
);
create index on public.push_subscriptions (user_id);
alter table public.push_subscriptions enable row level security;

create or replace function public.save_push_subscription(sub_endpoint text, sub_p256dh text, sub_auth text)
returns void
language plpgsql security definer set search_path = ''
as $$
begin
  if auth.uid() is null or not public.is_linked() then
    raise exception 'Para los avisos hace falta entrar con Google.' using errcode = 'P0001';
  end if;
  if (select count(*) from public.push_subscriptions s where s.user_id = auth.uid()) >= 5 then
    delete from public.push_subscriptions s
     where s.endpoint = (select s2.endpoint from public.push_subscriptions s2 where s2.user_id = auth.uid() order by s2.created_at limit 1);
  end if;
  insert into public.push_subscriptions (endpoint, user_id, p256dh, auth)
  values (sub_endpoint, auth.uid(), sub_p256dh, sub_auth)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth;
end $$;

create or replace function public.remove_push_subscription(sub_endpoint text)
returns void
language sql security definer set search_path = ''
as $$ delete from public.push_subscriptions s where s.endpoint = sub_endpoint and s.user_id = auth.uid() $$;

revoke all on function public.save_push_subscription(text, text, text) from public, anon;
grant execute on function public.save_push_subscription(text, text, text) to authenticated;
revoke all on function public.remove_push_subscription(text) from public, anon;
grant execute on function public.remove_push_subscription(text) to authenticated;

-- Cada carta avisa una sola vez.
alter table public.letters add column notified_at timestamptz;
-- Las cartas viejas no avisan.
update public.letters set notified_at = now() where notified_at is null;

-- Para el servidor (la función avisar-cartas, con la llave de servicio): las cartas que ya llegaron y no avisaron,
-- con a quién avisarle. Las marca como avisadas en el mismo paso, así nunca se avisa dos veces.
create or replace function public.take_due_letter_pushes()
returns table (endpoint text, p256dh text, auth text)
language sql security definer set search_path = ''
as $$
  with due as (
    update public.letters l set notified_at = now()
     where l.notified_at is null and l.deliver_at <= now()
     returning l.conversation_id, l.sender
  ), recipients as (
    select distinct case when c.a = d.sender then c.b else c.a end as user_id
      from due d join public.conversations c on c.id = d.conversation_id
     where c.status = 'open'
  )
  select s.endpoint, s.p256dh, s.auth
    from recipients r join public.push_subscriptions s on s.user_id = r.user_id
$$;
revoke all on function public.take_due_letter_pushes() from public, anon, authenticated;
grant execute on function public.take_due_letter_pushes() to service_role;

-- Un dispositivo que ya no existe se borra.
create or replace function public.drop_push_subscription(sub_endpoint text)
returns void
language sql security definer set search_path = ''
as $$ delete from public.push_subscriptions s where s.endpoint = sub_endpoint $$;
revoke all on function public.drop_push_subscription(text) from public, anon, authenticated;
grant execute on function public.drop_push_subscription(text) to service_role;

-- Cada minuto se mira si hay cartas que llegaron. La función es idempotente: llamarla de más no avisa dos veces.
select cron.schedule(
  'quieto-aviso-cartas',
  '* * * * *',
  -- Solo llama al servidor si hay alguna carta que llegó y todavía no avisó.
  $$ select net.http_post(
       url := 'https://xaywoegaqesgoghdhjqi.supabase.co/functions/v1/avisar-cartas',
       headers := '{"Content-Type": "application/json"}'::jsonb,
       body := '{}'::jsonb
     )
     where exists (select 1 from public.letters where notified_at is null and deliver_at <= now()) $$
);
