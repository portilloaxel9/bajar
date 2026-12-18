import { useEffect, useRef, useState } from "react";
import { UI, TERMS, PRIVACY, LEGAL_LINKS } from "@quieto/core";
import { Toast, type ToastAction } from "./components/ui";
import { LogoQ } from "./components/LogoQ";
import { accountRequired, useSession } from "./lib/session";
import { checkModerator, useCompania, type Note } from "./lib/useCompania";
import { useCartas } from "./lib/useCartas";
import { Welcome } from "./screens/Welcome";
import { Home } from "./screens/Home";
import { Apagar } from "./screens/Apagar";
import { Soltar } from "./screens/Soltar";
import { Compania } from "./screens/Compania";
import { Carta } from "./screens/Carta";
import { Ayuda } from "./screens/Ayuda";
import { Contar } from "./screens/Contar";
import { ConCuenta } from "./screens/ConCuenta";
import { Legal } from "./screens/Legal";
import { Plan } from "./screens/Plan";
import { readPref, writePref, SHARE_KEY } from "./lib/prefs";
import { useSituation } from "./lib/useSituation";

export type Screen = "home" | "apagar" | "soltar" | "compania" | "cartas" | "ayuda" | "contar" | "plan" | "terminos" | "privacidad";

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
  const [toastAction, setToastAction] = useState<ToastAction | null>(null);
  const [caller, setCaller] = useState<number | null>(null);
  const callerTimer = useRef<number>();
  const [lit, setLit] = useState(false);
  const [incoming, setIncoming] = useState<Note | null>(null);
  const toastTimer = useRef<number>();
  const lastPulse = useRef(0);
  // Sin cuenta no hay Compañía: tu luz solo aparece en el cielo si entraste con Google.
  const c = useCompania(session.isLinked ? session.userId : null, isModerator);
  // Cartas: conversaciones lentas entre dos luces que aceptaron (solo con cuenta).
  const k = useCartas(session.isLinked ? session.userId : null, isModerator);
  const [cartaId, setCartaId] = useState<string | null>(null);
  // Lo que a la persona le está pasando, si lo contó: personaliza Apagar, Soltar y Compañía.
  const sit = useSituation(session.userId);
  // "Que quien pasa por lo mismo sepa que vos también": opcional, solo en este dispositivo.
  const [sharing, setSharing] = useState(() => readPref(SHARE_KEY, false));
  const changeSharing = (v: boolean) => { setSharing(v); writePref(SHARE_KEY, v || null); };
  c.share(sharing ? sit.topics : []);
  // Se entró con "Necesito bajar ahora": Descansar arranca solo.
  const [now, setNow] = useState(false);
  const readLegal = useRef(false);
  useEffect(() => { if (screen !== "apagar") setNow(false); }, [screen]);
  // Atajo del ícono instalado ("Necesito bajar ahora", /?ahora): entra directo a Descansar.
  const shortcut = useRef(new URLSearchParams(location.search).has("ahora"));
  // Tocar el aviso de carta (/?cartas): entra a Compañía, donde están las cartas.
  const toCartas = useRef(new URLSearchParams(location.search).has("cartas"));

  useEffect(() => { void checkModerator(session.userId).then(setModerator); }, [session.userId]);

  const toast = (t: string, action: ToastAction | null = null) => {
    setToastText(t);
    setToastAction(action);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => { setToastText(null); setToastAction(null); }, action ? 8000 : 3800);
  };

  /** Devolver la luz a quien te acompañó: un solo toque, sin saber quién es. */
  const giveBack = (to: number) => {
    c.sendPulse(to, true);
    setCaller(null);
    toast(UI.compania.givenBack);
  };

  // Alguien te acompaña, o te llega una nota que viajó hasta vos.
  c.on.onPulse = (from, back, topics) => {
    const same = !back && topics.some((t) => (sit.topics as readonly string[]).includes(t));
    if (Date.now() - lastPulse.current < 3000) return;
    lastPulse.current = Date.now();
    setLit(true); setTimeout(() => setLit(false), 2500);
    if (back) toast(UI.compania.returned);
    else if (from !== null) {
      // Su luz queda encendida un rato en Compañía, para devolvérsela también desde ahí.
      setCaller(from);
      window.clearTimeout(callerTimer.current);
      callerTimer.current = window.setTimeout(() => setCaller(null), 8000);
      toast(same ? UI.compania.same : UI.compania.accompanied, { label: UI.compania.giveBack, onClick: () => giveBack(from) });
    } else toast(same ? UI.compania.same : UI.compania.accompanied);
    try { navigator.vibrate?.(40); } catch { /* sin vibración */ }
  };
  c.on.onInvite = () => { void k.load(); toast(UI.cartas.incoming); };
  c.on.onNote = (n) => { toast("Te llegó una nota de alguien"); if (screen !== "compania") go("compania"); setTimeout(() => setIncoming(n), 400); };

  // Cada pantalla queda en el historial: el Atrás del celular vuelve, en vez de cerrar quieto.
  const go = (s: Screen) => {
    if (s === "home") return back();
    history.pushState({ quieto: s }, "");
    setScreen(s); window.scrollTo(0, 0);
  };
  const back = () => {
    if (history.state?.quieto) history.back();
    else { setScreen("home"); window.scrollTo(0, 0); }
  };
  const home = back;
  const help = () => go("ayuda");
  useEffect(() => {
    const pop = (e: PopStateEvent) => { setScreen((e.state?.quieto as Screen | undefined) ?? "home"); window.scrollTo(0, 0); };
    window.addEventListener("popstate", pop);
    return () => window.removeEventListener("popstate", pop);
  }, []);
  useEffect(() => {
    document.title = screen === "home" ? "quieto" : `${screen === "contar" ? UI.contar.screen : screen === "terminos" ? TERMS.title : screen === "privacidad" ? PRIVACY.title : UI[screen].title} · quieto`;
  }, [screen]);

  // Hasta saber si hay una sesión guardada, solo la noche (sin flash de la Bienvenida).
  // Mientras se sabe si hay sesión: la q se enciende despacio, sola, en la noche.
  if (!session.ready) return <main className="app loading"><LogoQ size={72} animated label="quieto" /></main>;

  // Para usar quieto hace falta cuenta de Google. La Ayuda nunca: se puede abrir sin cuenta.
  const gated = accountRequired ? !session.isLinked : !session.welcomed;
  // Quien volvió de leer los Términos desde la Bienvenida vuelve al final, no al principio del recorrido.
  // Términos y Privacidad: se abren con o sin cuenta, y se pasa de uno al otro.
  const legal = screen === "terminos"
    ? <Legal doc={TERMS} onBack={home} onOther={() => go("privacidad")} otherLabel={LEGAL_LINKS.readPrivacy} />
    : <Legal doc={PRIVACY} onBack={home} onOther={() => go("terminos")} otherLabel={LEGAL_LINKS.readTerms} />;
  if (shortcut.current && !gated) {
    shortcut.current = false;
    history.replaceState(null, "", location.pathname);
    queueMicrotask(() => { setNow(true); go("apagar"); });
  }
  if (toCartas.current && !gated && session.isLinked) {
    toCartas.current = false;
    history.replaceState(null, "", location.pathname);
    queueMicrotask(() => go("compania"));
  }
  if (gated) {
    if (screen === "ayuda") return <main className="app"><Ayuda onBack={home} /></main>;
    if (screen === "terminos" || screen === "privacidad") return <main className="app">{legal}</main>;
    return (
      <main className="app">
        <Welcome returning={session.welcomed || readLegal.current} onGoogle={session.enterWithGoogle} onHelp={() => go("ayuda")} onLegal={(k) => { readLegal.current = true; go(k); }}
          onEnter={accountRequired ? undefined : session.enter} others={demoSouls ?? c.others} mySeed={c.mySeed} />
      </main>
    );
  }

  return (
    <main className="app">
      {screen === "home" && <Home go={go} lit={lit} topics={sit.topics} onNow={() => { setNow(true); go("apagar"); }} />}
      {screen === "apagar" && <Apagar onBack={home} onHelp={help} lit={lit} peers={c.seeds.length} topics={sit.topics} now={now} />}
      {screen === "soltar" && <Soltar onBack={home} onHelp={help} topics={sit.topics} />}
      {(screen === "compania" || screen === "contar") && !session.isLinked && (
        <ConCuenta what={screen} onBack={home} session={session} onLegal={(k) => go(k)} />
      )}
      {screen === "cartas" && session.isLinked && cartaId && <Carta id={cartaId} k={k} onBack={back} onHelp={help} />}
      {(screen === "compania" || (screen === "cartas" && !cartaId)) && session.isLinked && <Compania onBack={home} onHelp={help} topics={sit.topics} c={c} k={k} onCarta={(id) => { setCartaId(id); go("cartas"); }} toast={toast} isModerator={isModerator} litSelf={lit} incoming={incoming} caller={caller} onGiveBack={giveBack}
        onHouseLight={(text) => { setLit(true); setTimeout(() => setLit(false), 2500); toast(text); try { navigator.vibrate?.(40); } catch { /* nada */ } }} />}
      {screen === "ayuda" && <Ayuda onBack={home} onPlan={() => go("plan")} />}
      {screen === "plan" && <Plan onBack={home} />}
      {(screen === "terminos" || screen === "privacidad") && legal}
      {screen === "contar" && session.isLinked && <Contar onBack={home} onHelp={help} topics={sit.topics} where={sit.where} save={sit.save} clear={sit.clear} sharing={sharing} setSharing={changeSharing} session={session} onLegal={(k) => go(k)} />}
      <Toast text={toastText} action={toastAction} onHold={(h) => {
        window.clearTimeout(toastTimer.current);
        if (!h) toastTimer.current = window.setTimeout(() => { setToastText(null); setToastAction(null); }, 4000);
      }} />
    </main>
  );
}
