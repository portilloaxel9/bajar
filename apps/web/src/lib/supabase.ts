import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** null si no hay configuración: la app funciona igual, sin Compañía en vivo. */
export const supabase: SupabaseClient | null = url && key ? createClient(url, key) : null;

/** Sesión anónima: nadie se registra ni deja datos personales. */
export async function ensureAnonymousSession(): Promise<string | null> {
  if (!supabase) return null;
  const { data } = await supabase.auth.getSession();
  if (data.session) return data.session.user.id;
  const { data: signed, error } = await supabase.auth.signInAnonymously();
  if (error) return null;
  return signed.user?.id ?? null;
}
