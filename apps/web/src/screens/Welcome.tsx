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

type Stage = "dark" | "tap" | "feel" | "made" | "scenes" | "souls";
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
  const [stage, setStage] = useState<Stage>(returning ? "souls" : "dark");
  const [started, setStarted] = useState(false);
  const [scene, setScene] = useState(0);
  const [settled, setSettled] = useState(reduce);
  // El mar viene prendido. Los navegadores no dejan sonar nada antes de que la persona toque
  // algo, así que entra despacio con el primer toque (salvo que ese toque sea para apagarlo).
  const [sea, setSea] = useState(true);
  const seaOn = useRef(true);
  const [leaving, setLeaving] = useState(false);
  const [googleFailed, setGoogleFailed] = useState(false);
  const ambience = useRef<Ambience | null>(null);
  const delay = useMemo(() => `${syncDelaySeconds()}s`, []);

  // Tu alma aparece en la oscuridad y espera que la toques.
  useEffect(() => {
    if (returning) return;
    const t = setTimeout(() => setStage((s) => (s === "dark" ? "tap" : s)), reduce ? 0 : T.selfAppears);
    return () => clearTimeout(t);
  }, [reduce, returning]);

  // Después del toque, las dos frases sin apuro, y las escenas.
  useEffect(() => {
    if (!started) return;
    const steps: [Stage, number][] = reduce
      ? [["made", 2500], ["scenes", 5000]]
      : [["made", T.made - T.feel], ["scenes", T.scenes - T.feel]];
    const timers = steps.map(([s, at]) => setTimeout(() => setStage((cur) => (cur === "souls" ? cur : s)), at));
    return () => timers.forEach(clearTimeout);
  }, [started, reduce]);

  // Cada escena se deja ver un rato antes de ofrecer "Seguir".
  useEffect(() => {
    if (stage !== "scenes" || reduce) return;
    setSettled(false);
    const t = setTimeout(() => setSettled(true), T.sceneSettle);
    return () => clearTimeout(t);
  }, [stage, scene, reduce]);

  // Al entrar (o al irse), el mar se apaga despacio.
  useEffect(() => () => ambience.current?.fadeOut(4), []);

  // El mar suena desde el primer toque (los navegadores no dejan antes, sin excepciones).
  // Si ese toque es para apagarlo, no suena.
  const seaStarted = useRef(false);
  const startSea = () => {
    if (seaStarted.current || !seaOn.current) return;
    seaStarted.current = true;
    ambience.current ??= new Ambience();
    ambience.current.play("mar");
  };
  useEffect(() => {
    const first = (e: Event) => {
      window.removeEventListener("pointerdown", first);
      window.removeEventListener("keydown", first);
      if ((e.target as Element | null)?.closest?.(".sea-ico")) return;
      startSea();
    };
    window.addEventListener("pointerdown", first);
    window.addEventListener("keydown", first);
    return () => { window.removeEventListener("pointerdown", first); window.removeEventListener("keydown", first); };
  }, []);

  const toggleSea = () => {
    ambience.current ??= new Ambience();
    if (sea) ambience.current.fadeOut(3);
    else { ambience.current.play("mar"); seaStarted.current = true; }
    seaOn.current = !sea;
    setSea(!sea);
  };

  /** El primer toque: suena el mar y empieza todo. */
  const begin = () => {
    startSea();
    setStarted(true);
    setStage("feel");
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
      <div className="stage">
        <div className="stage-art" aria-hidden="true">
        <SceneDefs />
        {/* La misma ventana para las tres escenas: ocupan exactamente el mismo lugar. */}
        <svg className={"window" + (stage === "scenes" ? " on" : "")} viewBox="0 0 200 200"><circle cx="100" cy="100" r="78" /></svg>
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
        {stage === "tap" && <button className="tap-soul" onClick={begin} aria-label={WELCOME.tapLabel} />}
      </div>

      <div className="words" role="status">
        <p className={"w1" + (stage === "tap" ? " on" : "")}>{WELCOME.tap}<span className="w2">{WELCOME.tapSoft}</span></p>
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

/** Lo que comparten las escenas, definido una sola vez en la página: el núcleo de las almas y la ventana. */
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
        <clipPath id="sc-window"><circle cx="100" cy="100" r="77" /></clipPath>
      </defs>
    </svg>
  );
}

const wave = (y: number, h: number) => `M-80 ${y} q15 -${h} 30 0` + " t30 0".repeat(13);
const CHAR_W = 5.3;

/**
 * Las escenas, con el mismo trazo fino de los íconos y dentro de la misma ventana.
 * Tu alma (la del escenario) siempre está en el centro; cada escena se arma alrededor.
 * Las otras almas de acá son ilustración, no personas: nunca se cuentan.
 */
function SceneArt({ id, delay }: { id: SceneId; delay: string }) {
  return (
    <svg className={"scene scene-" + id} viewBox="0 0 200 200">
      <g clipPath="url(#sc-window)">
        {id === "apagar" && (
          <g>
            {/* Tu alma descansa sobre el horizonte; abajo, el mar; a los costados, su sonido. */}
            <path className="sc-line faint sc-bob" d="M22 128 H178" />
            <path className="sc-line sc-wave" d={wave(144, 6)} />
            <path className="sc-line sc-wave slow" d={wave(158, 5)} />
            <path className="sc-line sc-sound" d="M134 86 q8 14 0 28" />
            <path className="sc-line sc-sound late" d="M144 78 q13 22 0 44" />
            <path className="sc-line sc-sound" d="M66 86 q-8 14 0 28" />
            <path className="sc-line sc-sound late" d="M56 78 q-13 22 0 44" />
          </g>
        )}

        {id === "soltar" && (
          <g>
            {/* Lo escrito se apaga y sus letras suben hasta tu luz, donde se van. */}
            {WELCOME.released.map((phrase, i) => {
              const dur = 9 + i * 2.3, start = -i * 3.1, y = 140 + i * 14;
              const x0 = 100 - (phrase.length * CHAR_W) / 2;
              const letters = [...phrase].map((ch, k) => ({ ch, k })).filter((l) => l.ch !== " ");
              const picked = [0, 1, 2, 3, 4].map((n) => letters[Math.floor(((n + 0.5) / 5) * letters.length)]!);
              return (
                <g key={phrase} style={{ ["--dur" as string]: `${dur}s` }}>
                  <text className="sc-write sc-words" x="100" y={y} textAnchor="middle" style={{ animationDelay: `${start}s` }}>{phrase}</text>
                  {picked.map((l, n) => {
                    const x = x0 + l.k * CHAR_W + CHAR_W / 2;
                    return (
                      <text key={n} className="sc-letter" x={x} y={y} textAnchor="middle"
                        style={{ animationDelay: `${start + n * 0.3}s`, ["--tx" as string]: `${(100 - x) * 0.85}px`, ["--ty" as string]: `${(100 - y) * 0.8}px` }}>{l.ch}</text>
                    );
                  })}
                </g>
              );
            })}
          </g>
        )}

        {id === "compania" && (
          <g>
            {/* Otras almas en ronda alrededor de la tuya; de la tuya salen pulsos que las alcanzan. */}
            {[0, 1, 2, 3, 4].map((i) => {
              const a = (i / 5) * Math.PI * 2 - Math.PI / 2 + 0.35, x = 100 + Math.cos(a) * 54, y = 100 + Math.sin(a) * 54;
              return (
                <g key={i}>
                  <path className="sc-line sc-thread" d={`M100 100 L${x.toFixed(1)} ${y.toFixed(1)}`} />
                  <g className="sc-float" style={{ ["--d" as string]: `${17 + i * 3}s`, ["--o" as string]: `${-i * 4}s` }}>
                    <circle className="sc-soul" cx={x} cy={y} r={11 + (i % 3) * 2} fill="url(#sc-core)" filter="url(#sc-soft)" style={{ animationDelay: delay }} />
                  </g>
                </g>
              );
            })}
            <circle className="sc-pulse" cx="100" cy="100" r="22" />
            <circle className="sc-pulse late" cx="100" cy="100" r="22" />
          </g>
        )}
      </g>
    </svg>
  );
}
