import { supabase } from "./supabase";

/**
 * Aviso de carta: opcional y apagado por defecto. Solo dice "Te llegó una carta", nunca el texto ni quién.
 * Es el único aviso de quieto: no hay recordatorios ni nada para volver.
 */
const VAPID_PUBLIC_KEY = "BO7gWZSnukA61T0xcqII7agyZhVwgXa-bSrXYtvUlRbe6yyzoW9fdoc3MCH_zHkK8WX-V3_QYMBwNpX5GIw7r5o";

export const canNotify =
  typeof window !== "undefined" && "serviceWorker" in navigator && "PushManager" in window && "Notification" in window;

function key(b64: string) {
  const pad = "=".repeat((4 - (b64.length % 4)) % 4);
  const raw = atob((b64 + pad).replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}

async function current() {
  const reg = await navigator.serviceWorker.ready;
  return { reg, sub: await reg.pushManager.getSubscription() };
}

/** ¿Está prendido en este dispositivo? */
export async function avisoOn(): Promise<boolean> {
  if (!canNotify || Notification.permission !== "granted") return false;
  try { return (await current()).sub !== null; } catch { return false; }
}

/** Prenderlo: pide permiso, se suscribe y lo guarda en la cuenta. Devuelve "" o el motivo. */
export async function avisoEnable(): Promise<string> {
  if (!canNotify || !supabase) return "Este dispositivo no puede recibir avisos.";
  const perm = await Notification.requestPermission();
  if (perm !== "granted") return "Sin permiso no te podemos avisar. Lo podés cambiar en los ajustes del teléfono.";
  try {
    const { reg, sub: had } = await current();
    const sub = had ?? await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key(VAPID_PUBLIC_KEY) });
    const j = sub.toJSON() as { endpoint?: string; keys?: { p256dh?: string; auth?: string } };
    const { error } = await supabase.rpc("save_push_subscription", { sub_endpoint: j.endpoint, sub_p256dh: j.keys?.p256dh, sub_auth: j.keys?.auth });
    if (error) { await sub.unsubscribe().catch(() => {}); return "No se pudo prender ahora. Probá más tarde."; }
    return "";
  } catch { return "No se pudo prender ahora. Probá más tarde."; }
}

/** Apagarlo: se borra del dispositivo y de la cuenta. */
export async function avisoDisable(): Promise<void> {
  if (!canNotify) return;
  try {
    const { sub } = await current();
    if (!sub) return;
    await supabase?.rpc("remove_push_subscription", { sub_endpoint: sub.endpoint });
    await sub.unsubscribe();
  } catch { /* nada */ }
}
