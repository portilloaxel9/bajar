// Aviso de carta: manda "Te llegó una carta" a quien pidió el aviso. Nunca el texto ni quién la mandó.
// La llama pg_cron cada minuto, solo si hay cartas que llegaron y no avisaron (ver la migración aviso_cartas).
// Es idempotente: take_due_letter_pushes() marca cada carta en el mismo paso, así nunca se avisa dos veces.
// No pide JWT (supabase/config.jsonc → functions.avisar-cartas.verify_jwt = false): llamarla de más no hace nada.
//
// Secretos (Supabase → Edge Functions → Secrets): VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (mailto:…).
// SUPABASE_URL y SUPABASE_SERVICE_ROLE_KEY ya vienen dadas.
import webpush from "npm:web-push@3.6.7";
import { createClient } from "npm:@supabase/supabase-js@2";

const publicKey = Deno.env.get("VAPID_PUBLIC_KEY") ?? "";
const privateKey = Deno.env.get("VAPID_PRIVATE_KEY") ?? "";
const subject = Deno.env.get("VAPID_SUBJECT") ?? "mailto:portilloaxel9@gmail.com";

const db = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!, {
  auth: { persistSession: false },
});

// Lo único que viaja: un aviso sin contenido de la carta. El tag hace que varios avisos se junten en uno.
const payload = JSON.stringify({ title: "quieto", body: "Te llegó una carta.", tag: "carta", url: "/?cartas" });

Deno.serve(async () => {
  if (!publicKey || !privateKey) return new Response("sin llaves", { status: 503 });
  webpush.setVapidDetails(subject, publicKey, privateKey);

  const { data, error } = await db.rpc("take_due_letter_pushes");
  if (error) return new Response(error.message, { status: 500 });

  const subs = (data ?? []) as { endpoint: string; p256dh: string; auth: string }[];
  let sent = 0;
  await Promise.all(subs.map(async (s) => {
    try {
      await webpush.sendNotification({ endpoint: s.endpoint, keys: { p256dh: s.p256dh, auth: s.auth } }, payload, { TTL: 60 * 60 * 12, urgency: "low" });
      sent++;
    } catch (e) {
      // El dispositivo ya no existe (o sacó el permiso): se borra.
      const code = (e as { statusCode?: number }).statusCode;
      if (code === 404 || code === 410) await db.rpc("drop_push_subscription", { sub_endpoint: s.endpoint });
    }
  }));
  return new Response(JSON.stringify({ sent }), { headers: { "Content-Type": "application/json" } });
});
