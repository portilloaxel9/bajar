import { useEffect, useMemo, useRef, useState } from "react";
import { BREATH_CUE, WELCOME, WELCOME_TIMING as T, breathAt, placeLights, syncDelaySeconds, welcomeCompanyLabel } from "@bajar/core";
import { Icon, Soul } from "../components/ui";
import { Ambience } from "../lib/audio";
import type { Screen } from "../App";

/** Como mucho, cuántas almas se dibujan alrededor (el número del texto sí es el real). */
const MAX_PEERS = 14;
/** Estrellas del fondo: atmósfera, nunca personas. Son fijas, chiquitas y no respiran. */
const STARS = Array.from({ length: 22 }, (_, i) => {
  const x = (i * 0.7548776662 + 0.13) % 1, y = (i * 0.5698402910 + 0.41) % 1;
  return { x, y, d: 6 + ((i * 37) % 9), o: -((i * 13) % 9) };
});

type Stage = "dark" | "self" | "stay" | "breathe" | "souls";

/**
 * Primera vez: una presentación de almas muy suave.
 * Tu alma aparece sola, respiran juntos una vez, y de a una llegan las demás
 * almas conectadas, respirando al mismo ritmo. Casi sin palabras.
 * Nunca se inventan almas: solo aparecen las que están de verdad.
 */
export function Welcome({ onEnter, onGoogle, others, mySeed }: {
  onEnter: (to: Screen) => Promise<void>;
  /** vincula Google; false si no se pudo (la persona igual puede entrar sin cuenta) */
  onGoogle: () => Promise<boolean>;
  /** semillas de las demás luces conectadas, sin la propia */
  others: number[];
  mySeed: number;
}) {
  const reduce = useMemo(() => matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const [stage, setStage] = useState<Stage>(reduce ? "souls" : "dark");
  const [cue, setCue] = useState("");
  const [sea, setSea] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [googleFailed, setGoogleFailed] = useState(false);
  const ambience = useRef<Ambience | null>(null);
  const delay = useMemo(() => `${syncDelaySeconds()}s`, []);

  // La secuencia, sin apuro.
  useEffect(() => {
    if (reduce) return;
    const steps: [Stage, number][] = [["self", T.selfAppears], ["stay", T.stayText], ["breathe", T.breathe], ["souls", T.soulsArrive]];
    const timers = steps.map(([s, at]) => setTimeout(() => setStage(s), at));
    return () => timers.forEach(clearTimeout);
  }, [reduce]);

  // Mientras respiran juntos, la palabra sigue el reloj compartido.
  useEffect(() => {
    if (stage !== "breathe") return;
    const tick = () => setCue(BREATH_CUE[breathAt().phase]);
    tick();
    const t = setInterval(tick, 250);
    return () => clearInterval(t);
  }, [stage]);

  // Al entrar (o al irse), el mar se apaga despacio.
  useEffect(() => () => ambience.current?.fadeOut(4), []);

  const toggleSea = () => {
    ambience.current ??= new Ambience();
    if (sea) ambience.current.fadeOut(3);
    else ambience.current.play("mar");
    setSea(!sea);
  };

  const enter = async (to: Screen) => {
    setLeaving(true);
    await Promise.all([onEnter(to), new Promise((r) => setTimeout(r, 1100))]);
  };

  const google = async () => {
    setLeaving(true);
    // Si sale bien, la página se va a Google y vuelve ya adentro.
    if (await onGoogle()) return;
    setLeaving(false);
    setGoogleFailed(true);
  };

  // Las almas de ahora, en un anillo suelto alrededor de la tuya. Las que llegan tarde también entran suave.
  const peers = placeLights(others, mySeed).filter((l) => !l.isMe).slice(0, MAX_PEERS);
  const soulsIn = stage === "souls";
  const enterAt = reduce ? 0 : peers.length * T.soulStagger + T.enterAfter;
  const shown = (s: Stage[]) => s.includes(stage);

  return (
    <section className={"welcome-v" + (leaving ? " leaving" : "")}>
      <div className="stars" aria-hidden="true">
        {STARS.map((s, i) => (
          <i key={i} style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, animationDuration: `${s.d}s`, animationDelay: `${s.o}s` }} />
        ))}
      </div>

      <img className={"wordmark small me-mark" + (stage === "dark" ? "" : " on")} src={`${import.meta.env.BASE_URL}logotipo.svg`} alt="bajar" />
      <button className="sea-ico" aria-pressed={sea} aria-label={WELCOME.sea} title={WELCOME.sea} onClick={toggleSea}>{Icon.mar}</button>

      <div className="stage" aria-hidden="true">
        <div className={"me" + (stage === "dark" ? "" : " on")}>
          <Soul breathing={shown(["breathe", "souls"])} delay={delay} />
        </div>
        {soulsIn && peers.map((l, k) => {
          // Ángulos parejos alrededor, con un poco de variación para que no sea una figura.
          const angle = ((k + 0.5) / peers.length + mySeed + (l.y - 0.5) * 0.35 / Math.max(peers.length, 1)) * Math.PI * 2, r = 36 + l.y * 12;
          return (
            <span key={l.seed} className="peer"
              style={{
                left: `${50 + Math.cos(angle) * r}%`, top: `${50 + Math.sin(angle) * r}%`,
                ["--in" as string]: `${reduce ? 0 : (k * T.soulStagger) / 1000}s`,
                ["--d" as string]: `${l.wanderSeconds.toFixed(1)}s`, ["--o" as string]: `${l.wanderOffset.toFixed(1)}s`, ["--r" as string]: l.reverse ? "reverse" : "normal",
              }}>
              <i style={{ animationDelay: delay }} />
            </span>
          );
        })}
      </div>

      <div className="words" role="status">
        <p className={"w1" + (shown(["stay"]) ? " on" : "")}>{WELCOME.stay}</p>
        <p className={"w1" + (shown(["breathe"]) ? " on" : "")}>{WELCOME.breathe}<span className="w2">{cue}</span></p>
        <p className={"w1" + (soulsIn ? " on" : "")}>{WELCOME.notAlone}<span className="w2">{welcomeCompanyLabel(others.length)}</span></p>
      </div>

      <div className="foot">
        <div className={"fade-late invite" + (soulsIn ? " on" : "")} style={{ transitionDelay: soulsIn ? `${enterAt}ms` : "0ms" }}>
          <button className="main" onClick={google} disabled={leaving || !soulsIn || googleFailed} tabIndex={soulsIn ? 0 : -1}>{WELCOME.google}</button>
          <button className="main ghost" onClick={() => enter("home")} disabled={leaving || !soulsIn} tabIndex={soulsIn ? 0 : -1}>{WELCOME.enter}</button>
          <p className="small">{googleFailed ? WELCOME.googleFailed : WELCOME.googleWhy}</p>
        </div>
        {!soulsIn && <button className="link quiet-link" onClick={() => enter("home")} disabled={leaving}>{WELCOME.skip}</button>}
        <button className="help-btn quiet-link" onClick={() => enter("ayuda")} disabled={leaving}>{Icon.ayuda}{WELCOME.help}</button>
      </div>
    </section>
  );
}
