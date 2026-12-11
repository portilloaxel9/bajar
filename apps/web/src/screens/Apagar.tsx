import { useEffect, useRef, useState } from "react";
import { ANCHORS, ANCHOR_INTERVAL_MS, BREATH_CUE, SESSION_END, breathAt, breathingWithLabel, syncDelaySeconds } from "@bajar/core";
import { Header, Icon, Soul } from "../components/ui";
import { Ambience, type Sound } from "../lib/audio";

const SOUNDS: { id: Sound; label: string }[] = [
  { id: "lluvia", label: "Lluvia" },
  { id: "mar", label: "Mar" },
  { id: "marron", label: "Ruido marrón" },
  { id: "silencio", label: "Silencio" },
];

export function Apagar({ onBack, lit, peers }: { onBack: () => void; lit: boolean; peers: number }) {
  const ambience = useRef(new Ambience()).current;
  const [mode, setMode] = useState<"respirar" | "anclar">("respirar");
  const [sound, setSound] = useState<Sound | null>(null);
  const [minutes, setMinutes] = useState(0);
  const [volume, setVolume] = useState(0.35);
  const [cue, setCue] = useState("Elegí un sonido para empezar");
  const [quiet, setQuiet] = useState(false);
  const [delay, setDelay] = useState("0s");
  const running = sound !== null;

  // Texto de la respiración o del anclaje
  useEffect(() => {
    if (!running) return;
    if (mode === "respirar") {
      setDelay(`${syncDelaySeconds()}s`);
      const t = setInterval(() => setCue(BREATH_CUE[breathAt().phase]), 250);
      return () => clearInterval(t);
    }
    let i = 0;
    setCue(ANCHORS[0]!);
    const t = setInterval(() => { i++; setCue(ANCHORS[i % ANCHORS.length]!); }, ANCHOR_INTERVAL_MS);
    return () => clearInterval(t);
  }, [running, mode]);

  // Duración y apagado gradual
  useEffect(() => {
    if (!running || !minutes) return;
    const t = setTimeout(() => {
      ambience.fadeOut(8);
      setSound(null);
      setQuiet(false);
      setCue(SESSION_END);
    }, minutes * 60000);
    return () => clearTimeout(t);
  }, [running, minutes, ambience]);

  // La interfaz desaparece si no la tocás
  useEffect(() => {
    if (!running || mode !== "respirar") return;
    let t = setTimeout(() => setQuiet(true), 9000);
    const wake = () => { setQuiet(false); clearTimeout(t); t = setTimeout(() => setQuiet(true), 9000); };
    window.addEventListener("pointerdown", wake);
    window.addEventListener("keydown", wake);
    return () => { clearTimeout(t); window.removeEventListener("pointerdown", wake); window.removeEventListener("keydown", wake); };
  }, [running, mode]);

  useEffect(() => () => ambience.stop(), [ambience]);

  const pick = (s: Sound) => { ambience.play(s); setSound(s); };

  return (
    <section className={"view" + (quiet ? " quiet" : "")}>
      <Header title="Apagar" subtitle="Respirá. Todo baja." onBack={onBack} />
      <Soul breathing={running && mode === "respirar"} dim={mode === "anclar"} lit={lit} delay={delay} />
      <div className={"cue" + (mode === "anclar" ? " long" : "")}>{cue}</div>
      <p className="pres ctrl">{breathingWithLabel(peers)}</p>
      <div className="ctrl modes">
        {(["respirar", "anclar"] as const).map((m) => (
          <button key={m} aria-pressed={mode === m} onClick={() => setMode(m)}>{m === "respirar" ? "Respirar" : "Anclar"}</button>
        ))}
      </div>
      <div className="ctrl sounds">
        {SOUNDS.map((s) => (
          <button key={s.id} aria-pressed={sound === s.id} onClick={() => pick(s.id)}>{Icon[s.id]}{s.label}</button>
        ))}
      </div>
      <div className="ctrl under">
        <select aria-label="Duración" value={minutes} onChange={(e) => setMinutes(+e.target.value)}>
          <option value={1}>1 min</option><option value={5}>5 min</option><option value={20}>20 min</option><option value={0}>Sin fin</option>
        </select>
        <input className="vol" type="range" min={0} max={1} step={0.01} value={volume} aria-label="Volumen"
          onChange={(e) => { setVolume(+e.target.value); ambience.setVolume(+e.target.value); }} />
      </div>
      <p className="hint ctrl">Si respirar así te incomoda, probá Anclar o solo escuchá. Después de un rato todo se oscurece; tocá para volver.</p>
    </section>
  );
}
