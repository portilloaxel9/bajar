import { useEffect, useRef, useState } from "react";
import { UI, ANCHORS, ANCHOR_INTERVAL_MS, SLEEP_LINES, SLEEP_INTERVAL_MS, anchorsFor, type TopicId, BREATH_CUE, SESSION_END, breathAt, breathingWithLabel, syncDelaySeconds } from "@quieto/core";
import { Header, Icon, Soul } from "../components/ui";
import { Ambience, type Sound } from "../lib/audio";
import { canSpeak, canVibrate, hush, speak, startBreathVibration } from "../lib/guide";

const SOUNDS: { id: Sound; label: string }[] = [
  { id: "lluvia", label: "Lluvia" },
  { id: "mar", label: "Mar" },
  { id: "marron", label: "Ruido marrón" },
  { id: "silencio", label: "Silencio" },
];

type Mode = "respirar" | "anclar" | "dormir";

/** Lo último que elegiste queda en este dispositivo, para empezar con un toque la próxima vez. */
const KEY = "quieto.apagar";
interface Remembered { sound: Sound; minutes: number; vibe: boolean; voice: boolean }
function remembered(): Remembered {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      sound: SOUNDS.some((s) => s.id === v.sound) ? v.sound : "mar",
      minutes: [0, 10, 20, 30, 60].includes(v.minutes) ? v.minutes : 0,
      vibe: v.vibe === true,
      voice: v.voice === true,
    };
  } catch { return { sound: "mar", minutes: 0, vibe: false, voice: false }; }
}
function remember(v: Remembered) {
  try { localStorage.setItem(KEY, JSON.stringify(v)); } catch { /* sin guardado: no pasa nada */ }
}

/** `now`: se entró con "Necesito bajar ahora": arranca solo, respirando, con lo último elegido. */
export function Apagar({ onBack, onHelp, lit, peers, topics = [], now = false }: { onBack: () => void; onHelp: () => void; lit: boolean; peers: number; topics?: TopicId[]; now?: boolean }) {
  const ambience = useRef(new Ambience()).current;
  const [mode, setMode] = useState<Mode>("respirar");
  const last = useRef(remembered()).current;
  const [sound, setSound] = useState<Sound | null>(null);
  const [chosen, setChosen] = useState<Sound>(last.sound);
  const [minutes, setMinutes] = useState(last.minutes);
  const [vibe, setVibe] = useState(last.vibe);
  const [voice, setVoice] = useState(last.voice);
  const [volume, setVolume] = useState(0.35);
  const [cue, setCue] = useState("");
  const [quiet, setQuiet] = useState(false);
  const [adjust, setAdjust] = useState(false);
  // El reloj de respiración se fija una vez: el alma ya respira en fase cuando empieza a hacerlo.
  const [delay] = useState(() => `${syncDelaySeconds()}s`);
  const running = sound !== null;

  // Texto de la respiración o del anclaje
  useEffect(() => {
    if (!running) return;
    if (mode === "respirar") {
      const t = setInterval(() => setCue(BREATH_CUE[breathAt().phase]), 250);
      return () => clearInterval(t);
    }
    if (mode === "dormir") {
      // Pocas frases, lentas; cuando se terminan, queda solo el sonido.
      let i = 0;
      setCue(SLEEP_LINES[0]!);
      const t = setInterval(() => { i++; setCue(i < SLEEP_LINES.length ? SLEEP_LINES[i]! : ""); if (i >= SLEEP_LINES.length) clearInterval(t); }, SLEEP_INTERVAL_MS);
      return () => clearInterval(t);
    }
    let i = 0;
    // Anclar habla también de lo que le pasa, si lo contó (una frase del tema, una de siempre).
    const anchors = anchorsFor(topics, ANCHORS);
    setCue(anchors[0]!);
    const t = setInterval(() => { i++; setCue(anchors[i % anchors.length]!); }, ANCHOR_INTERVAL_MS);
    return () => clearInterval(t);
  }, [running, mode, topics]);

  // Duración y apagado gradual
  useEffect(() => {
    if (!running || !minutes) return;
    const t = setTimeout(() => {
      // Para dormir, el sonido se va más despacio: un minuto.
      ambience.fadeOut(mode === "dormir" ? 60 : 30);
      setSound(null);
      setQuiet(false);
      setCue(SESSION_END);
    }, minutes * 60000);
    return () => clearTimeout(t);
  }, [running, minutes, ambience, mode]);

  // La interfaz desaparece si no la tocás
  useEffect(() => {
    if (!running || mode === "anclar") return;
    const after = mode === "dormir" ? 12000 : 9000;
    let t = setTimeout(() => setQuiet(true), after);
    const wake = () => { setQuiet(false); clearTimeout(t); t = setTimeout(() => setQuiet(true), after); };
    window.addEventListener("pointerdown", wake);
    window.addEventListener("keydown", wake);
    return () => { clearTimeout(t); window.removeEventListener("pointerdown", wake); window.removeEventListener("keydown", wake); };
  }, [running, mode]);

  useEffect(() => () => { ambience.keepPlaying(false); ambience.stop(); hush(); }, [ambience]);

  // Dormir: el sonido sigue con el teléfono bloqueado.
  useEffect(() => {
    ambience.keepPlaying(running && mode === "dormir");
  }, [running, mode, ambience]);

  const chooseMode = (m: Mode) => {
    setMode(m);
    // Para dormir conviene que el sonido se apague solo: si estaba "Sin fin", queda en 30 minutos (sin guardarlo).
    if (m === "dormir" && minutes === 0) setMinutes(30);
  };

  // Vibración que marca la respiración (si el dispositivo la tiene y la elegiste).
  useEffect(() => {
    if (!running || mode !== "respirar" || !vibe) return;
    return startBreathVibration();
  }, [running, mode, vibe]);

  // Voz suave para cada frase de Anclar.
  useEffect(() => {
    if (!running || mode !== "anclar" || !voice) { hush(); return; }
    speak(cue, Math.min(1, 0.5 + volume));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cue, running, mode, voice]);

  const save = (v: Partial<Remembered>) => remember({ sound: chosen, minutes, vibe, voice, ...v });
  const pick = (s: Sound) => { ambience.play(s); setSound(s); setChosen(s); save({ sound: s }); };
  const pickMinutes = (m: number) => { setMinutes(m); save({ minutes: m }); };
  const toggleVibe = () => { const v = !vibe; setVibe(v); save({ vibe: v }); if (v) try { navigator.vibrate(60); } catch { /* nada */ } };
  const toggleVoice = () => { const v = !voice; setVoice(v); save({ voice: v }); if (!v) hush(); };

  // "Necesito bajar ahora": arranca solo, sin pedir nada.
  const started = useRef(false);
  useEffect(() => {
    if (!now || started.current) return;
    started.current = true;
    pick(chosen);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [now]);

  return (
    <section className={"view" + (quiet ? " quiet" : "") + (mode === "dormir" ? " night" : "")}>
      <Header title={UI.apagar.title} subtitle={now ? UI.apagar.nowSub : mode === "dormir" ? UI.apagar.sleepSub : UI.apagar.sub} onBack={onBack} onHelp={onHelp} />
      <Soul breathing={running && mode !== "anclar"} dim={mode === "anclar"} lit={lit} delay={delay} />
      {/* Empezar y la frase ocupan el mismo lugar: al arrancar, nada salta. */}
      <div className={"lead" + (mode === "anclar" ? " long" : "")}>
        {running
          ? <div key={cue} className={"cue" + (mode === "anclar" ? " long" : "")}>{cue}</div>
          : <button className="main start" onClick={() => pick(chosen)}>{Icon[chosen]}{UI.apagar.start}</button>}
      </div>
      {/* Dormir a un toque, sin tener que abrir Ajustar. */}
      {!running && mode !== "dormir" && (
        <button className="link sleep-start" onClick={() => { chooseMode("dormir"); pick(chosen); }}>{UI.apagar.sleepStart}</button>
      )}
      {!running && cue && <p className="pres fade-in">{cue}</p>}
      <p className="pres ctrl">{breathingWithLabel(peers)}</p>
      {/* Mientras suena, el botón guarda su lugar (invisible) para que nada salte. */}
      <button className={"link adjust-toggle" + (running ? " held" : "")} aria-expanded={running || adjust} aria-controls="ajustes"
        onClick={() => setAdjust(!adjust)} tabIndex={running ? -1 : 0} aria-hidden={running || undefined}>
        {adjust ? UI.apagar.hideAdjust : UI.apagar.adjust}
      </button>
      <div id="ajustes" className={"adjust" + (running || adjust ? " open" : "")} hidden={!running && !adjust}>
      <div className="ctrl modes">
        {(["respirar", "anclar", "dormir"] as const).map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => chooseMode(m)}>{UI.apagar.modes[m]}</button>
        ))}
      </div>
      <div className="ctrl sounds">
        {SOUNDS.map((s) => (
          <button key={s.id} aria-pressed={(sound ?? chosen) === s.id} onClick={() => pick(s.id)}>{Icon[s.id]}{s.label}</button>
        ))}
      </div>
      <div className="ctrl under">
        <select aria-label="Duración" value={minutes} onChange={(e) => pickMinutes(+e.target.value)}>
          <option value={10}>10 min</option><option value={20}>20 min</option><option value={30}>30 min</option><option value={60}>1 hora</option><option value={0}>Sin fin</option>
        </select>
        <input className="vol" type="range" min={0} max={1} step={0.01} value={volume} aria-label="Volumen"
          onChange={(e) => { setVolume(+e.target.value); ambience.setVolume(+e.target.value); }} />
      </div>
      {(canVibrate || canSpeak) && (
        <div className="ctrl modes guides">
          {canVibrate && <button aria-pressed={vibe} onClick={toggleVibe}>{UI.apagar.vibe}</button>}
          {canSpeak && <button aria-pressed={voice} onClick={toggleVoice}>{UI.apagar.voice}</button>}
        </div>
      )}
      </div>
      <p className="hint ctrl">{mode === "dormir" ? (running ? UI.apagar.sleepHint : "") : UI.apagar.hint}</p>
    </section>
  );
}
