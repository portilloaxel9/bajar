import { useEffect, useState } from "react";
import { supabase, ensureAnonymousSession } from "./supabase";

const WELCOMED_KEY = "bajar.welcomed";

function readWelcomed(): boolean {
  // En la demo, la Bienvenida se ve cada vez.
  if (import.meta.env.VITE_DEMO === "1") return false;
  try { return localStorage.getItem(WELCOMED_KEY) === "1"; } catch { return false; }
}

export interface Session {
  /** id anónimo o de cuenta; null si no hay backend */
  userId: string | null;
  /** true si la persona vinculó un mail o un proveedor */
  isLinked: boolean;
  email: string | null;
  welcomed: boolean;
  /** Un solo toque: crea la sesión anónima y entra. */
  enter: () => Promise<void>;
  /**
   * Desde la Bienvenida: crea la sesión anónima y le vincula Google (el id no cambia).
   * Si sale bien, la página se va a Google y vuelve ya adentro. Si no, devuelve false.
   */
  enterWithGoogle: () => Promise<boolean>;
  /** Desde la Bienvenida: crea la sesión anónima y manda el link para guardarla con ese mail. */
  enterWithEmail: (email: string) => Promise<{ ok: boolean; message: string }>;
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

  useEffect(() => {
    if (!supabase) return;
    const apply = (u: { id: string; is_anonymous?: boolean; email?: string | null } | null | undefined) => {
      setUserId(u?.id ?? null);
      setLinked(!!u && u.is_anonymous === false);
      setEmail(u?.email ?? null);
    };
    supabase.auth.getUser().then(({ data }) => apply(data.user));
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
    // Quien ya entró antes recupera su sesión sin volver a tocar nada.
    if (readWelcomed()) void ensureAnonymousSession();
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
    // Se marca antes de irse a Google, para que al volver no se repita la Bienvenida.
    try { localStorage.setItem(WELCOMED_KEY, "1"); } catch { /* sin almacenamiento */ }
    const id = await ensureAnonymousSession();
    if (!id) return false;
    const { error } = await supabase.auth.linkIdentity({ provider: "google", options: { redirectTo: location.origin } });
    return !error;
  };

  const enterWithEmail = async (address: string) => {
    if (!supabase) return { ok: false, message: "No hay conexión ahora." };
    try { localStorage.setItem(WELCOMED_KEY, "1"); } catch { /* sin almacenamiento */ }
    const id = await ensureAnonymousSession();
    if (!id) return { ok: false, message: "No hay conexión ahora." };
    setUserId(id);
    return linkEmail(address);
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

  return { userId, isLinked, email, welcomed, enter, enterWithGoogle, enterWithEmail, linkEmail, linkProvider };
}
