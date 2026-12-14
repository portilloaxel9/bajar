import { useEffect, useRef, useState } from "react";
import { Toast } from "./components/ui";
import { accountRequired, useSession } from "./lib/session";
import { checkModerator, useCompania, type Note } from "./lib/useCompania";
import { Welcome } from "./screens/Welcome";
import { Home } from "./screens/Home";
import { Apagar } from "./screens/Apagar";
import { Soltar } from "./screens/Soltar";
import { Compania } from "./screens/Compania";
import { Ayuda } from "./screens/Ayuda";
import { Cuenta } from "./screens/Cuenta";

export type Screen = "home" | "apagar" | "soltar" | "compania" | "ayuda" | "cuenta";

/**
 * Solo en desarrollo (?almas=6) o en una demo armada con VITE_DEMO=1: simula almas
 * conectadas para mostrar la Bienvenida. Nunca llega a producción.
 */
const isDemo = import.meta.env.VITE_DEMO === "1";
const demoSouls: number[] | null = (() => {
  if (!import.meta.env.DEV && !isDemo) return null;
  const n = Number(new URLSearchParams(location.search).get("almas")) || (isDemo ? 7 : 0);
  return n > 0 ? Array.from({ length: Math.min(n, 40) }, (_, i) => (i + 0.37) / (n + 0.5)) : null;
})();

export function App() {
  const session = useSession();
  const [screen, setScreen] = useState<Screen>("home");
  const [isModerator, setModerator] = useState(false);
  const [toastText, setToastText] = useState<string | null>(null);
  const [lit, setLit] = useState(false);
  const [incoming, setIncoming] = useState<Note | null>(null);
  const toastTimer = useRef<number>();
  const lastPulse = useRef(0);
  const c = useCompania(session.userId, isModerator);

  useEffect(() => { void checkModerator(session.userId).then(setModerator); }, [session.userId]);

  const toast = (t: string) => {
    setToastText(t);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToastText(null), 3800);
  };

  // Alguien te acompaña, o te llega una nota que viajó hasta vos.
  c.on.onPulse = () => {
    if (Date.now() - lastPulse.current < 3000) return;
    lastPulse.current = Date.now();
    setLit(true); setTimeout(() => setLit(false), 2500);
    toast("Alguien te está acompañando");
    try { navigator.vibrate?.(40); } catch { /* sin vibración */ }
  };
  c.on.onNote = (n) => { toast("Te llegó una nota de alguien"); setScreen("compania"); setTimeout(() => setIncoming(n), 400); };

  const go = (s: Screen) => { setScreen(s); window.scrollTo(0, 0); };
  const home = () => go("home");

  // Hasta saber si hay una sesión guardada, solo la noche (sin flash de la Bienvenida).
  if (!session.ready) return <main className="app" />;

  // Para usar bajar hace falta cuenta de Google. La Ayuda nunca: se puede abrir sin cuenta.
  const gated = accountRequired ? !session.isLinked : !session.welcomed;
  if (gated) {
    if (screen === "ayuda") return <main className="app"><Ayuda onBack={home} /></main>;
    return (
      <main className="app">
        <Welcome returning={session.welcomed} onGoogle={session.enterWithGoogle} onHelp={() => go("ayuda")}
          onEnter={accountRequired ? undefined : session.enter} others={demoSouls ?? c.others} mySeed={c.mySeed} />
      </main>
    );
  }

  return (
    <main className="app">
      {screen === "home" && <Home go={go} lit={lit} />}
      {screen === "apagar" && <Apagar onBack={home} lit={lit} peers={c.seeds.length} />}
      {screen === "soltar" && <Soltar onBack={home} />}
      {screen === "compania" && <Compania onBack={home} c={c} toast={toast} isModerator={isModerator} litSelf={lit} incoming={incoming} />}
      {screen === "ayuda" && <Ayuda onBack={home} />}
      {screen === "cuenta" && <Cuenta onBack={home} session={session} />}
      <Toast text={toastText} />
    </main>
  );
}
