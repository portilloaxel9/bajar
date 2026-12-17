import { LogoQ } from "../components/LogoQ";
import { useEffect, useMemo, useRef, useState } from "react";
import { WELCOME, WELCOME_TIMING as T, placeLights, syncDelaySeconds, welcomeCompanyLabel, LEGAL_LINKS } from "@quieto/core";
import { Icon, Soul, MiniSoul } from "../components/ui";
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
export function Welcome({ returning, onGoogle, onHelp, onEnter, others, mySeed, onLegal }: {
  /** ya vio el onboarding (por ejemplo, volvió de Google sin entrar): va directo al final */
  returning: boolean;
  /** entra con Google; false si no se pudo (se puede volver a probar) */
  onGoogle: () => Promise<boolean>;
  /** la Ayuda se abre siempre, sin cuenta */
  onHelp: () => void;
  onLegal: (k: "terminos" | "privacidad") => void;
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
  // El mar viene prendido. Los navegadores no dejan sonar nada antes de que la persona toque
  // algo, así que entra despacio con el primer toque (salvo que ese toque sea para apagarlo).
  const [sea, setSea] = useState(true);
  const seaOn = useRef(true);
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
    const timers = steps.map(([s, at]) => setTimeout(() => setStage((cur) => (cur === "souls" ? cur : s)), at));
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

  // El mar viene prendido y entra con el primer toque en cualquier lado (los navegadores
  // no dejan sonar antes). Si ese toque es para apagarlo, no suena.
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

      <h1 className={"logo-h lockup small me-mark" + (stage === "dark" ? "" : " on")}><LogoQ size={18} /><img className="wordmark small" src={`${import.meta.env.BASE_URL}logotipo.svg`} alt="quieto" /></h1>
      <button className="sea-ico" aria-pressed={sea} aria-label={WELCOME.sea} title={WELCOME.sea} onClick={toggleSea}>{Icon.mar}</button>

      {/* Un solo escenario: tu alma es el hilo y viaja de una escena a otra; las escenas se superponen al cambiar. */}
      <div className="stage">
        <div className="stage-art" aria-hidden="true">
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
              <MiniSoul />
            </span>
          );
        })}
        </div>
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
            {googleFailed && <p className="small">{WELCOME.googleFailed}</p>}
          </div>
        </div>
        {/* "Saltear" y "Entrar sin cuenta" se cruzan en el mismo lugar. */}
        <div className="skip-slot">
          <button className={"link quiet-link skip" + (soulsIn ? " gone" : "")} onClick={() => setStage("souls")}
            disabled={leaving || soulsIn} tabIndex={soulsIn ? -1 : 0}>{WELCOME.skip}</button>
          {onEnter && (
            <button className={"main ghost enter slot-item" + (soulsIn ? " on" : "")} style={{ ["--at" as string]: `${enterAt + 600}ms` }}
              onClick={enter} disabled={leaving || !soulsIn} tabIndex={soulsIn ? 0 : -1}>{WELCOME.enterDev}</button>
          )}
        </div>
        {/* Aparece junto con Google: entrar es aceptar, y los textos están a un toque. */}
        <p className={"consent small" + (soulsIn ? " on" : "")} style={{ ["--at" as string]: `${enterAt + 900}ms` }}>
          {LEGAL_LINKS.consent} <button className="inline-link" onClick={() => onLegal("terminos")} tabIndex={soulsIn ? 0 : -1}>{LEGAL_LINKS.terms}</button>{" "}
          {LEGAL_LINKS.and} <button className="inline-link" onClick={() => onLegal("privacidad")} tabIndex={soulsIn ? 0 : -1}>{LEGAL_LINKS.privacy}</button>.
        </p>
        <button className="help-btn" onClick={onHelp} disabled={leaving}>{WELCOME.help}</button>
      </div>
    </section>
  );
}

/** Lo que comparten las escenas, definido una sola vez en la página: el núcleo de las almas y el desvanecido de los costados. */
function SceneDefs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }}>
      <defs>
        {/* Las almas dibujadas, con la estética de la b: cuerpo lavanda lleno y brillo abajo a la derecha. */}
        <radialGradient id="sc-core" fx=".6" fy=".64">
          <stop offset="0" stopColor="#fff" stopOpacity=".95" />
          <stop offset=".22" stopColor="#dce3ff" stopOpacity=".95" />
          <stop offset=".5" stopColor="#b0beff" stopOpacity=".9" />
          <stop offset=".72" stopColor="#a0b0ff" stopOpacity=".55" />
          <stop offset="1" stopColor="#96a6ff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="sc-halo">
          <stop offset="0" stopColor="#a9b8ff" stopOpacity=".35" />
          <stop offset="1" stopColor="#a9b8ff" stopOpacity="0" />
        </radialGradient>
        <filter id="sc-soft"><feGaussianBlur stdDeviation="2" /></filter>
        {/* El mar no tiene puntas: se pierde despacio hacia los costados. */}
        <linearGradient id="sc-fade-x-g" gradientUnits="userSpaceOnUse" x1="0" x2="200" y1="0" y2="0">
          <stop offset=".04" stopColor="#fff" stopOpacity="0" />
          <stop offset=".3" stopColor="#fff" />
          <stop offset=".7" stopColor="#fff" />
          <stop offset=".96" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="sc-fade-x" maskUnits="userSpaceOnUse" x="-40" y="0" width="280" height="200">
          <rect x="-40" width="280" height="200" fill="url(#sc-fade-x-g)" />
        </mask>
      </defs>
    </svg>
  );
}

/** Una ola larga: el período es de 60, así que al correrse 60 vuelve a empezar sin que se note. */
const wave = (y: number, h: number) => `M-80 ${y} q15 -${h} 30 0` + " t30 0".repeat(13);
const THREAD = "M62 82 Q100 56 138 72";
/** Ancho de cada letra en Figtree Light (en em, de la tabla hmtx de la fuente): con un paso fijo se leía "dormi r". */
const FIGTREE_300: Record<string, number> = {
  a: .501, b: .582, c: .539, d: .582, e: .543, f: .36, g: .582, h: .554, i: .22, j: .26, k: .465, l: .21, m: .843,
  n: .554, o: .579, p: .587, q: .572, r: .322, s: .466, t: .368, u: .554, v: .506, w: .764, x: .452, y: .507, z: .497,
  á: .501, é: .543, í: .22, ó: .579, ú: .554, ñ: .554, " ": .25,
};
/** Tamaño de las letras de Soltar (igual que .sc-glyph) y aire extra entre letras, para que cada una viaje sola. */
const GLYPH = 9, TRACK = 1.1;
/** Centro de cada letra de una frase, con su ancho real, y la frase centrada en `cx`. */
function glyphCenters(phrase: string, cx: number) {
  const adv = [...phrase].map((ch) => (FIGTREE_300[ch.toLowerCase()] ?? 0.52) * GLYPH + TRACK);
  const total = adv.reduce((a, b) => a + b, 0) - TRACK;
  let x = cx - total / 2;
  return adv.map((a) => { const c = x + (a - TRACK) / 2; x += a; return c; });
}
/** Dónde está tu alma en Soltar (arriba a la derecha): hacia ahí suben las letras. */
const LIGHT = { x: 150, y: 46 };
/** Las otras almas de Compañía: lugar, tamaño y vagar propio de cada una (respiran con el reloj compartido, como todas). */
/** Ancho del canvas de una luz chica por cada unidad de radio: su cuerpo ocupa cerca del 19% del canvas. */
const KIN_SCALE = 2.24;
const KIN = [
  { x: 138, y: 72, r: 18, wander: 23, w: -5 },
  { x: 116, y: 138, r: 20, wander: 29, w: -17 },
  { x: 66, y: 142, r: 16, wander: 26, w: -9 },
];

/**
 * Las ilustraciones de cada escena. Tu alma (la del escenario) viaja a su lugar en cada una;
 * las otras almas de acá son dibujo, no personas: nunca se cuentan.
 * Todo respira a su propio ritmo y nada empieza ni termina de golpe.
 */
function SceneArt({ id, delay }: { id: SceneId; delay: string }) {
  return (
    <>
    <svg className={"scene scene-" + id} viewBox="0 0 200 200">
      {id === "apagar" && (
        <g>
          {/* Tu alma se recuesta sobre el horizonte; su luz se refleja en el agua y el sonido se abre hacia afuera. */}
          <g mask="url(#sc-fade-x)">
            <path className="sc-line" d="M10 122 H190" opacity=".35" />
            <g className="sc-swell"><path className="sc-line sc-wave" d={wave(142, 7)} /></g>
            <g className="sc-swell late"><path className="sc-line sc-wave slow" d={wave(158, 6)} opacity=".6" /></g>
          </g>
          {[[92, 108, 131], [95, 105, 137], [97, 103, 150]].map(([x1, x2, y], i) => (
            <path key={i} className="sc-line sc-glint" d={`M${x1} ${y} H${x2}`} style={{ animationDelay: `${-i * 2.3}s`, animationDuration: `${6.5 + i * 1.7}s` }} />
          ))}
          <path className="sc-line sc-sound" d="M146 78 q8 14 0 28" />
          <path className="sc-line sc-sound late" d="M156 70 q13 22 0 44" />
        </g>
      )}

      {id === "soltar" && (
        <g>
          {/* Cada frase se escribe letra por letra, se queda un momento para leerse y después
              sus letras se sueltan en el mismo orden y suben meciéndose hasta tu luz.
              Cada letra va en su propio lugar fijo, así nada se superpone. */}
          {WELCOME.released.map((phrase, i) => {
            // Mismo ritmo para las tres y en cascada (de arriba hacia abajo): las letras que suben nunca cruzan una frase que se está leyendo.
            const dur = 15, start = 1.2 + i * 1.7, y = 104 + i * 24;
            const xs = glyphCenters(phrase, 96);
            return (
              <g key={phrase} style={{ ["--dur" as string]: `${dur}s` }}>
                {[...phrase].map((ch, k) => {
                  if (ch === " ") return null;
                  const x = xs[k]!;
                  return (
                    <text key={k} className="sc-glyph" x={x.toFixed(1)} y={y} textAnchor="middle"
                      style={{
                        animationDelay: `${(start + k * 0.14).toFixed(2)}s`,
                        // Suben hacia tu luz pero cada una por su lado, abiertas en abanico: no se amontonan.
                        ["--tx" as string]: `${((LIGHT.x - x) * 0.5 + (k - phrase.length / 2) * 1.6).toFixed(1)}px`, ["--ty" as string]: `${((LIGHT.y - y) * 0.7 - (k % 3) * 4).toFixed(1)}px`,
                        ["--sx" as string]: `${(k % 2 ? 1 : -1) * (2 + (k % 4))}px`,
                      }}>{ch}</text>
                  );
                })}
              </g>
            );
          })}
        </g>
      )}

      {id === "compania" && (
        <g>
          {/* Tu alma (la del escenario) está en la punta del hilo; por él viaja una chispa, y el alma que la recibe se enciende un poco. */}
          <path className="sc-line sc-thread" d={THREAD} />
          <circle cx={KIN[0]!.x} cy={KIN[0]!.y} r="30" fill="url(#sc-halo)" className="sc-smil" opacity="0">
            <animate attributeName="opacity" dur="7s" begin="-1.2s" repeatCount="indefinite" values="0;0;.9;0" keyTimes="0;.52;.66;1" calcMode="spline" keySplines="0 0 1 1;.4 0 .2 1;.4 0 .2 1" />
          </circle>
          <circle className="sc-spark sc-smil" r="4" fill="url(#sc-core)" opacity="0">
            <animateMotion dur="7s" begin="-1.2s" repeatCount="indefinite" path={THREAD} keyPoints="0;1;1" keyTimes="0;.6;1" calcMode="spline" keySplines=".45 0 .55 1;0 0 1 1" />
            <animate attributeName="opacity" dur="7s" begin="-1.2s" repeatCount="indefinite" values="0;.9;.9;0;0" keyTimes="0;.15;.5;.62;1" />
          </circle>
        </g>
      )}
    </svg>
    {/* Las otras almas son la misma luz viva que la tuya (canvas), no un dibujo aparte. Van encima del hilo. */}
    {id === "compania" && (
      <div className="kin">
        {KIN.map((k, i) => {
          const size = k.r * KIN_SCALE; // % del escenario: el cuerpo de la luz mide como el círculo que había antes
          return (
            <span key={i} className="kin-soul" style={{ left: `${k.x / 2}%`, top: `${k.y / 2}%`, width: `${size}%`,
              marginLeft: `${-size / 2}%`, marginTop: `${-size / 2}%`, animationDuration: `${k.wander}s`, animationDelay: `${k.w}s` }}>
              <MiniSoul />
            </span>
          );
        })}
      </div>
    )}
    </>
  );
}
