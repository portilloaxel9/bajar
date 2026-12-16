import { useEffect, useState } from "react";
import { supabase, ensureAnonymousSession } from "./supabase";

/**
 * Por ahora, mientras se prueba, se puede entrar sin cuenta (con una luz anónima) y Google queda como opción.
 * Para volver a pedir cuenta, cambiar esto a `supabase !== null`.
 */
export const accountRequired = false;

const WELCOMED_KEY = "quieto.welcomed";

function readWelcomed(): boolean {
  // En la demo, la Bienvenida se ve cada vez.
  if (import.meta.env.VITE_DEMO === "1") return false;
  try { return localStorage.getItem(WELCOMED_KEY) === "1"; } catch { return false; }
}

export interface Session {
  /** id anónimo o de cuenta; null si no hay backend */
  userId: string | null;
  /** true si la persona entró con Google (o vinculó un mail o proveedor) */
  isLinked: boolean;
  email: string | null;
  /** ya vio el onboarding alguna vez */
  welcomed: boolean;
  /** false hasta saber si hay una sesión guardada: evita mostrar la Bienvenida un instante de más */
  ready: boolean;
  /** Un solo toque: crea la sesión anónima y entra. */
  enter: () => Promise<void>;
  /**
   * Entrar con Google. Si había una sesión anónima de antes, se le vincula Google
   * (el id no cambia); si no, se entra directo con Google.
   * Si sale bien, la página se va a Google y vuelve ya adentro. Si no, devuelve false.
   */
  enterWithGoogle: () => Promise<boolean>;
  /** Vincula la luz a un mail con link mágico (sin contraseña). */
  linkEmail: (email: string) => Promise<{ ok: boolean; message: string }>;
  /** Vincula la luz a Google o Apple. */
  linkProvider: (provider: "google" | "apple") => Promise<{ ok: boolean; message: string }>;
}

export function useSession(): Session {
  const [userId, setUserId] = useState<string | null>(null);
  const [isLinked, setLinked] = useState(false);
  const [email, setEmail] = useState<string | null>(null);
  const [welcomed, setWelcomed] = useState(readWelcomed);
  const [ready, setReady] = useState(!supabase);

  useEffect(() => {
    if (!supabase) return;
    const apply = (u: { id: string; is_anonymous?: boolean; email?: string | null } | null | undefined) => {
      setUserId(u?.id ?? null);
      setLinked(!!u && u.is_anonymous === false);
      setEmail(u?.email ?? null);
    };
    supabase.auth.getUser().then(({ data }) => { apply(data.user); setReady(true); });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => apply(s?.user));
    // Volviendo de Google: si esa cuenta ya tenía su luz (otro dispositivo), se entra con ella.
    const back = new URLSearchParams(location.hash.slice(1) + "&" + location.search.slice(1));
    const oauthError = back.get("error_code") ?? back.get("error");
    if (oauthError) {
      history.replaceState(null, "", location.pathname);
      if (oauthError === "identity_already_exists") {
        void supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin } });
        return () => sub.subscription.unsubscribe();
      }
    }
    return () => sub.subscription.unsubscribe();
  }, []);

  const enter = async () => {
    try { localStorage.setItem(WELCOMED_KEY, "1"); } catch { /* sin almacenamiento: igual entra */ }
    setWelcomed(true);
    const id = await ensureAnonymousSession();
    if (id) setUserId(id);
  };

  const enterWithGoogle = async () => {
    if (!supabase) return false;
    // Se marca antes de irse a Google: si vuelve sin entrar, no repite todo el onboarding.
    try { localStorage.setItem(WELCOMED_KEY, "1"); } catch { /* sin almacenamiento */ }
    const options = { redirectTo: location.origin };
    const { data } = await supabase.auth.getSession();
    const { error } = data.session
      ? await supabase.auth.linkIdentity({ provider: "google", options })
      : await supabase.auth.signInWithOAuth({ provider: "google", options });
    return !error;
  };

  const linkEmail = async (address: string) => {
    if (!supabase) return { ok: false, message: "No hay conexión ahora." };
    const { error } = await supabase.auth.updateUser({ email: address.trim() });
    if (error) return { ok: false, message: "No pudimos enviarlo. Revisá el mail e intentá de nuevo." };
    return { ok: true, message: "Te mandamos un link. Abrilo y tu luz queda guardada." };
  };

  const linkProvider = async (provider: "google" | "apple") => {
    if (!supabase) return { ok: false, message: "No hay conexión ahora." };
    const { error } = await supabase.auth.linkIdentity({ provider, options: { redirectTo: window.location.origin } });
    if (error) return { ok: false, message: "No se pudo vincular ahora." };
    return { ok: true, message: "" };
  };

  return { userId, isLinked, email, welcomed, ready, enter, enterWithGoogle, linkEmail, linkProvider };
}
