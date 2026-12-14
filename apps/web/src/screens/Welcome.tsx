import { useEffect, useMemo, useRef, useState } from "react";
import { WELCOME, WELCOME_TIMING as T, placeLights, syncDelaySeconds, welcomeCompanyLabel } from "@bajar/core";
import { Icon, Soul } from "../components/ui";
import { Ambience } from "../lib/audio";

/** Como mucho, cuántas almas se dibujan alrededor (el número del texto sí es el real). */
const MAX_PEERS = 14;
/** Estrellas del fondo: atmósfera, nunca personas. Son fijas, chiquitas y no respiran. */
const STARS = Array.from({ length: 22 }, (_, i) => {
  const x = (i * 0.7548776662 + 0.13) % 1, y = (i * 0.5698402910 + 0.41) % 1;
  return { x, y, d: 6 + ((i * 37) % 9), o: -((i * 13) % 9) };
});

type Stage = "dark" | "feel" | "made" | "scenes" | "souls";
type SceneId = (typeof WELCOME.scenes)[number]["id"];

/**
 * Primera vez: un onboarding muy calmo.
 * Tu alma aparece sola con dos frases, después tres escenas cuentan lo que se
 * puede hacer (avanzan cuando la persona quiere), y al final llegan las almas
 * conectadas de verdad y la invitación a entrar con Google (hace falta cuenta;
 * la Ayuda no).
 * Nunca se inventan almas: las de las escenas son dibujos; las del final, reales.
 */
export function Welcome({ returning, onGoogle, onHelp, onEnter, others, mySeed }: {
  /** ya vio el onboarding (por ejemplo, volvió de Google sin entrar): va directo al final */
  returning: boolean;
  /** entra con Google; false si no se pudo (se puede volver a probar) */
  onGoogle: () => Promise<boolean>;
  /** la Ayuda se abre siempre, sin cuenta */
  onHelp: () => void;
  /** solo sin backend (desarrollo): entrar sin cuenta */
  onEnter?: () => Promise<void>;
  /** semillas de las demás luces conectadas, sin la propia */
  others: number[];
  mySeed: number;
}) {
  const reduce = useMemo(() => matchMedia("(prefers-reduced-motion: reduce)").matches, []);
  const [stage, setStage] = useState<Stage>(returning ? "souls" : reduce ? "feel" : "dark");
  const [scene, setScene] = useState(0);
  const [settled, setSettled] = useState(reduce);
  const [sea, setSea] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [googleFailed, setGoogleFailed] = useState(false);
  const ambience = useRef<Ambience | null>(null);
  const delay = useMemo(() => `${syncDelaySeconds()}s`, []);

  // Las dos frases del principio, sin apuro. Con movimiento reducido, todo queda a mano.
  useEffect(() => {
    if (returning) return;
    const steps: [Stage, number][] = reduce
      ? [["made", 2500], ["scenes", 5000]]
      : [["feel", T.feel], ["made", T.made], ["scenes", T.scenes]];
    const timers = steps.map(([s, at]) => setTimeout(() => setStage(s), at));
    return () => timers.forEach(clearTimeout);
  }, [reduce, returning]);

  // Cada escena se deja ver un rato antes de ofrecer "Seguir".
  useEffect(() => {
    if (stage !== "scenes" || reduce) return;
    setSettled(false);
    const t = setTimeout(() => setSettled(true), T.sceneSettle);
    return () => clearTimeout(t);
  }, [stage, scene, reduce]);

  // Al entrar (o al irse), el mar se apaga despacio.
  useEffect(() => () => ambience.current?.fadeOut(4), []);

  const toggleSea = () => {
    ambience.current ??= new Ambience();
    if (sea) ambience.current.fadeOut(3);
    else ambience.current.play("mar");
    setSea(!sea);
  };

  const next = () => {
    if (!reduce) setSettled(false);
    if (scene < WELCOME.scenes.length - 1) setScene(scene + 1);
    else setStage("souls");
  };

  const enter = async () => {
    if (!onEnter) return;
    setLeaving(true);
    await Promise.all([onEnter(), new Promise((r) => setTimeout(r, 1100))]);
  };

  const google = async () => {
    setLeaving(true);
    // Si sale bien, la página se va a Google y vuelve ya adentro.
    if (await onGoogle()) return;
    setLeaving(false);
    setGoogleFailed(true);
  };

  // Las almas de ahora, en un anillo suelto alrededor de la tuya.
  const peers = placeLights(others, mySeed).filter((l) => !l.isMe).slice(0, MAX_PEERS);
  const soulsIn = stage === "souls";
  // Tu alma vuelve al centro antes de que lleguen las demás (1,6 s).
  const enterAt = reduce ? 0 : 1600 + peers.length * T.soulStagger + T.enterAfter;
  const current = WELCOME.scenes[scene]!;

  return (
    <section className={"welcome-v" + (leaving ? " leaving" : "")} data-step={stage === "scenes" ? `s${scene}` : stage}>
      <div className="stars" aria-hidden="true">
        {STARS.map((s, i) => (
          <i key={i} style={{ left: `${s.x * 100}%`, top: `${s.y * 100}%`, animationDuration: `${s.d}s`, animationDelay: `${s.o}s` }} />
        ))}
      </div>

      <img className={"wordmark small me-mark" + (stage === "dark" ? "" : " on")} src={`${import.meta.env.BASE_URL}logotipo.svg`} alt="bajar" />
      <button className="sea-ico" aria-pressed={sea} aria-label={WELCOME.sea} title={WELCOME.sea} onClick={toggleSea}>{Icon.mar}</button>

      {/* Un solo escenario: tu alma es el hilo y viaja de una escena a otra; las escenas se superponen al cambiar. */}
      <div className="stage" aria-hidden="true">
        <SceneDefs />
        {WELCOME.scenes.map((s, i) => (
          <div key={s.id} className={"layer" + (stage === "scenes" && scene === i ? " on" : "")}>
            <SceneArt id={s.id} delay={delay} />
          </div>
        ))}
        <div className={"me" + (stage === "dark" ? "" : " on")} data-at={stage === "scenes" ? current.id : stage}>
          <Soul breathing delay={delay} />
        </div>
        {soulsIn && peers.map((l, k) => {
          // Ángulos parejos alrededor, con un poco de variación para que no sea una figura.
          const angle = ((k + 0.5) / peers.length + mySeed + (l.y - 0.5) * 0.35 / Math.max(peers.length, 1)) * Math.PI * 2, r = 36 + l.y * 12;
          return (
            <span key={l.seed} className="peer"
              style={{
                left: `${50 + Math.cos(angle) * r}%`, top: `${50 + Math.sin(angle) * r}%`,
                ["--in" as string]: `${reduce ? 0 : 1.6 + (k * T.soulStagger) / 1000}s`,
                ["--d" as string]: `${l.wanderSeconds.toFixed(1)}s`, ["--o" as string]: `${l.wanderOffset.toFixed(1)}s`, ["--r" as string]: l.reverse ? "reverse" : "normal",
              }}>
              <i style={{ animationDelay: delay }} />
            </span>
          );
        })}
      </div>

      <div className="words" role="status">
        <p className={"w1" + (stage === "feel" ? " on" : "")}>{WELCOME.feel}<span className="w2">{WELCOME.feelSoft}</span></p>
        <p className={"w1" + (stage === "made" ? " on" : "")}>{WELCOME.made}<span className="w2">{WELCOME.madeSoft}</span></p>
        {WELCOME.scenes.map((s, i) => (
          <p key={s.id} className={"w1" + (stage === "scenes" && scene === i ? " on" : "")}>
            {s.name}<span className="w2">{s.line}</span>
          </p>
        ))}
        <p className={"w1" + (soulsIn ? " on" : "")}>{WELCOME.notAlone}<span className="w2">{welcomeCompanyLabel(others.length)}</span></p>
      </div>

      <div className="foot">
        {/* "Seguir" y Google comparten un lugar de alto fijo y se cruzan: nada de arriba salta. */}
        <div className="foot-slot">
          <button className={"main ghost slot-item" + (stage === "scenes" && settled ? " on" : "")} onClick={next}
            disabled={stage !== "scenes" || !settled} tabIndex={stage === "scenes" && settled ? 0 : -1}>{WELCOME.next}</button>
          <div className={"invite slot-item" + (soulsIn ? " on" : "")} style={{ ["--at" as string]: `${enterAt}ms` }}>
            <button className="main" onClick={google} disabled={leaving || !soulsIn} tabIndex={soulsIn ? 0 : -1}>{WELCOME.google}</button>
            {onEnter && <button className="main ghost" onClick={enter} disabled={leaving || !soulsIn} tabIndex={soulsIn ? 0 : -1}>{WELCOME.enterDev}</button>}
            {googleFailed && <p className="small">{WELCOME.googleFailed}</p>}
          </div>
        </div>
        <button className={"link quiet-link skip" + (soulsIn ? " gone" : "")} onClick={() => setStage("souls")}
          disabled={leaving || soulsIn} tabIndex={soulsIn ? -1 : 0}>{WELCOME.skip}</button>
        <button className="help-btn quiet-link" onClick={onHelp} disabled={leaving}>{Icon.ayuda}{WELCOME.help}</button>
      </div>
    </section>
  );
}

/**
 * Lo que comparten las escenas, definido una sola vez en la página:
 * el núcleo de las almas y el "lápiz" (el trazo ondula apenas y tiene grano, como grafito).
 */
function SceneDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        <radialGradient id="sc-core">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".25" stopColor="#e4e9ff" stopOpacity=".75" />
          <stop offset=".6" stopColor="#b4c1ff" stopOpacity=".3" />
          <stop offset="1" stopColor="#a9b8ff" stopOpacity="0" />
        </radialGradient>
        <filter id="sc-soft"><feGaussianBlur stdDeviation="2" /></filter>
        <filter id="sc-pencil" x="-10%" y="-20%" width="120%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="2" seed="7" result="warp" />
          <feDisplacementMap in="SourceGraphic" in2="warp" scale="3.2" xChannelSelector="R" yChannelSelector="G" result="wobbly" />
          <feTurbulence type="fractalNoise" baseFrequency="1.1" numOctaves="1" seed="3" result="grain" />
          <feColorMatrix in="grain" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  1.6 0 0 0 -0.25" result="grainA" />
          <feComposite in="wobbly" in2="grainA" operator="in" />
        </filter>
      </defs>
    </svg>
  );
}

/** Un trazo de lápiz: la línea principal y un segundo trazo apenas corrido, como cuando se repasa a mano. */
function Pencil({ d, className = "", style }: { d: string; className?: string; style?: React.CSSProperties }) {
  return (
    <g className={"sc-pencil " + className} style={style}>
      <path d={d} />
      <path d={d} className="again" transform="translate(.7 .5)" />
    </g>
  );
}

/**
 * Dibujos a lápiz para contar cada espacio. Las almas de acá son ilustración,
 * no personas: por eso viven dentro de la escena y nunca se cuentan.
 */
function SceneArt({ id, delay }: { id: SceneId; delay: string }) {
  return (
    <svg className={"scene scene-" + id} viewBox="0 0 200 200">
      {id === "apagar" && (
        <g>
          {/* Tu alma se recuesta sobre el horizonte (es la del escenario); acá, las olas y el sonido. */}
          <Pencil d="M30 122 C70 120 130 124 170 121" className="faint" />
          <Pencil d="M-20 142 q15 -7 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" className="sc-wave" />
          <Pencil d="M-20 158 q15 -6 30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0 t30 0" className="sc-wave slow" />
          <Pencil d="M146 78 q8 14 0 28" className="sc-sound" />
          <Pencil d="M156 70 q13 22 0 44" className="sc-sound late" />
        </g>
      )}

      {id === "soltar" && (
        <g>
          {/* Frases escritas que se deshacen: sus letras se sueltan, suben y se van. */}
          {WELCOME.released.map((phrase, i) => {
            const y = 98 + i * 24, letters = [...phrase].map((ch, k) => ({ ch, k })).filter((l) => l.ch !== " ");
            const picked = [0, 1, 2, 3, 4].map((n) => letters[Math.floor(((n + 0.5) / 5) * letters.length)]!);
            return (
              <g key={phrase}>
                <text className="sc-row sc-words" x="44" y={y} style={{ animationDelay: `${i * 1.6}s` }}>{phrase}</text>
                {picked.map((l, n) => (
                  <text key={n} className="sc-letter" x={44 + l.k * 5.6} y={y}
                    style={{ animationDelay: `${i * 1.6 + n * 0.22}s`, ["--rot" as string]: `${(n % 2 ? 1 : -1) * (8 + n * 5)}deg` }}>{l.ch}</text>
                ))}
              </g>
            );
          })}
        </g>
      )}

      {id === "compania" && (
        <g>
          {/* Almas lejos y cerca; un pulso viaja de una a otra. */}
          <Pencil d="M62 82 Q100 56 138 72" className="sc-thread" />
          {/* La primera es tu alma (la del escenario, que viaja hasta ahí); estas son las otras. */}
          {[[138, 72, 18], [116, 138, 20], [66, 142, 16]].map(([x, y, r], i) => (
            <circle key={i} className="sc-soul" cx={x} cy={y} r={r} fill="url(#sc-core)" filter="url(#sc-soft)" style={{ animationDelay: delay }} />
          ))}
          <circle className="sc-pulse" cx="62" cy="82" r="10" />
          <circle className="sc-pulse late" cx="138" cy="72" r="10" />
        </g>
      )}
    </svg>
  );
}
