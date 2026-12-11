import { useEffect, useState } from "react";
import { EXHALE_MS, INHALE_MS } from "@bajar/core";
import { Icon, Soul } from "../components/ui";

const PLACES = [
  { icon: "apagar", name: "Apagar", line: "Bajá el ritmo con una luz que respira." },
  { icon: "soltar", name: "Soltar", line: "Escribí lo que te pesa y dejalo ir. No se guarda." },
  { icon: "compania", name: "Compañía", line: "Otras luces, sin nombres. No estás solo." },
] as const;

/**
 * Primera vez: en lugar de explicar la app, la hace sentir.
 * Una respiración juntos, después los tres lugares, y adentro. Siempre se puede saltear.
 */
export function Welcome({ onEnter }: { onEnter: () => Promise<void> }) {
  const [stage, setStage] = useState<"start" | "breath" | "places">("start");
  const [cue, setCue] = useState("Inhalá…");
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (stage !== "breath") return;
    setCue("Inhalá…");
    const a = setTimeout(() => setCue("Exhalá…"), INHALE_MS);
    const b = setTimeout(() => setStage("places"), INHALE_MS + EXHALE_MS);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [stage]);

  const enter = async () => {
    setLeaving(true);
    await Promise.all([onEnter(), new Promise((r) => setTimeout(r, 900))]);
  };

  return (
    <section className="view home-view welcome" style={{ opacity: leaving ? 0 : 1, transition: "opacity .9s" }}>
      <p className="logo">bajar</p>

      {stage === "places" ? (
        <Soul variant="home" />
      ) : (
        <Soul key={stage} breathing={stage === "breath"} delay="0s" />
      )}

      {stage === "start" && (
        <div className="intro-text">
          <p className="tag" style={{ color: "#dfe3ee", fontSize: 18 }}>Podés quedarte un rato.</p>
          <p className="tag">Probá respirar una vez conmigo.</p>
        </div>
      )}
      {stage === "breath" && <div className="cue">{cue}</div>}
      {stage === "places" && (
        <div className="intro">
          <p className="tag intro-in" style={{ color: "#dfe3ee", fontSize: 18, textAlign: "center" }}>Eso es bajar. Cuando quieras, hay tres lugares:</p>
          {PLACES.map((p, i) => (
            <div className="intro-row intro-in" key={p.name} style={{ animationDelay: `${0.8 + i * 0.9}s` }}>
              <span className="intro-ico">{Icon[p.icon]}</span>
              <p><b>{p.name}</b><br />{p.line}</p>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
        {stage === "start" && <button className="main" onClick={() => setStage("breath")}>Empezar</button>}
        {stage === "places" && (
          <button className="main intro-in" style={{ animationDelay: "3.6s" }} onClick={enter} disabled={leaving}>Entrar</button>
        )}
        {stage !== "places" && (
          <button className="link" style={{ alignSelf: "center" }} onClick={enter} disabled={leaving}>Entrar directo</button>
        )}
        <p className="small">Sin registro. Lo que escribís en Soltar no se guarda.</p>
      </div>
    </section>
  );
}
