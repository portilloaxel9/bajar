import { useEffect, useRef, useState } from "react";
import { NOTE_MAX_LENGTH, placeLights, presenceLabel, syncDelaySeconds } from "@bajar/core";
import { Header, Icon } from "../components/ui";
import type { useCompania, Note } from "../lib/useCompania";

type C = ReturnType<typeof useCompania>;

export function Compania({ onBack, c, toast, isModerator, litSelf, incoming }: {
  onBack: () => void; c: C; toast: (t: string) => void; isModerator: boolean; litSelf: boolean; incoming: Note | null;
}) {
  const [idx, setIdx] = useState(0);
  const [shown, setShown] = useState<Note | null>(null);
  const [visible, setVisible] = useState(true);
  const [arrive, setArrive] = useState(false);
  const [lit, setLit] = useState<number | null>(null);
  const [mine, setMine] = useState("");
  const [sent, setSent] = useState("Tu nota no lleva tu nombre. La leemos antes de que la vea alguien.");
  const [repLabel, setRepLabel] = useState("Reportar");
  const card = useRef<HTMLDivElement>(null);
  const fly = useRef<HTMLDivElement>(null);
  const lastSent = useRef(0);
  const lights = placeLights(c.seeds, c.mySeed);
  const delay = `${syncDelaySeconds()}s`;
  const current = shown ?? c.notes[idx % c.notes.length]!;

  /** Una nota entra como luciérnaga desde un borde. */
  const land = (n: Note) => {
    setVisible(false);
    const f = fly.current, r = card.current?.getBoundingClientRect();
    if (!f || !r || matchMedia("(prefers-reduced-motion: reduce)").matches) { setTimeout(() => { setShown(n); setVisible(true); }, 500); return; }
    f.style.transition = "none";
    f.style.left = `${Math.random() < 0.5 ? -20 : innerWidth + 20}px`;
    f.style.top = `${innerHeight * (0.15 + Math.random() * 0.3)}px`;
    f.style.opacity = "0";
    requestAnimationFrame(() => requestAnimationFrame(() => {
      f.style.transition = "";
      f.style.opacity = "1";
      f.style.left = `${r.left + r.width / 2 - 5}px`;
      f.style.top = `${r.top + r.height / 2 - 5}px`;
    }));
    setTimeout(() => {
      f.style.opacity = "0";
      setShown(n); setVisible(true); setArrive(true);
      setTimeout(() => setArrive(false), 1800);
    }, 2500);
  };

  useEffect(() => { if (incoming) land(incoming); }, [incoming]);

  const next = () => { const i = idx + 1; setIdx(i); land(c.notes[i % c.notes.length]!); };

  const tap = (seed: number) => {
    if (seed === c.mySeed) return toast("Esta es tu luz");
    if (Date.now() - lastSent.current < 4000) return toast("Ya le llegó tu compañía");
    lastSent.current = Date.now();
    c.sendPulse(seed);
    setLit(seed); setTimeout(() => setLit(null), 2200);
    toast("Le mandaste compañía a alguien");
  };

  const leave = async () => { const m = await c.leaveNote(mine); if (m) { setSent(m); if (m.startsWith("Gracias")) setMine(""); } };
  const report = async () => { setRepLabel(await c.report(current)); setTimeout(() => setRepLabel("Reportar"), 3000); };

  return (
    <section className="view">
      <Header title="Compañía" subtitle="Acá también hay alguien." onBack={onBack} />
      <div className="sky">
        {lights.map((l) => (
          <button key={l.seed}
            className={[l.isMe && "me", (lit === l.seed || (l.isMe && litSelf)) && "lit"].filter(Boolean).join(" ")}
            style={{ left: `${6 + l.x * 86}%`, top: `${8 + l.y * 78}%`, ["--d" as string]: `${l.wanderSeconds.toFixed(1)}s`, ["--o" as string]: `${l.wanderOffset.toFixed(1)}s`, ["--r" as string]: l.reverse ? "reverse" : "normal" }}
            aria-label={l.isMe ? "Tu luz" : "Acompañar esta luz"} onClick={() => tap(l.seed)}>
            <i style={{ animationDelay: delay }} />
          </button>
        ))}
      </div>
      <p className="pres">{c.live ? presenceLabel(lights.length) : "Las luces en vivo no están disponibles ahora."}</p>
      <p className="small">Tocá una luz para acompañarla. Todas respiran al mismo ritmo.</p>
      <div className={"card" + (arrive ? " arrive" : "")} ref={card}>
        <p className="note" style={{ opacity: visible ? 1 : 0 }}>{current.body}</p>
        <p className="from">{current.author === "alguien" ? "de alguien que también estuvo acá" : "de bajar"}</p>
        <div className="acts">
          <button onClick={next}>Otra nota</button>
          <button className="rep" onClick={report}>{repLabel}</button>
        </div>
      </div>
      <div className="leave">
        <textarea rows={1} maxLength={NOTE_MAX_LENGTH} value={mine} onChange={(e) => setMine(e.target.value)} placeholder="Dejá una nota anónima…" />
        <button onClick={leave} aria-label="Enviar nota">{Icon.enviar}</button>
      </div>
      <p className="small">{sent}</p>

      {isModerator && (
        <div className="mod">
          <h3>Notas por revisar</h3>
          {c.pending.length ? c.pending.map((p) => (
            <div className="mod-row" key={p.id}><p>{p.body}</p>
              <button onClick={() => c.approve(p.id)}>Aprobar</button>
              <button onClick={() => c.discard(p.id)}>Descartar</button>
            </div>
          )) : <p className="pres">No hay notas pendientes.</p>}
          <h3>Reportes</h3>
          {c.reports.length ? c.reports.map((r) => (
            <div className="mod-row" key={r.id}><p>{r.body}</p>
              <button onClick={() => c.removeNote(r)}>Quitar nota</button>
              <button onClick={() => c.ignoreReport(r.id)}>Ignorar</button>
            </div>
          )) : <p className="pres">No hay reportes.</p>}
        </div>
      )}
      <div className="fly" ref={fly} aria-hidden="true" />
    </section>
  );
}
