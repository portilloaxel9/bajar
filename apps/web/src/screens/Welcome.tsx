import { useEffect, useRef, useState } from "react";
import { EXHALE_MS, INHALE_MS, WELCOME, placeLights, syncDelaySeconds, welcomeCompanyLabel } from "@bajar/core";
import { Icon, Soul } from "../components/ui";
import { Ambience } from "../lib/audio";
import type { Screen } from "../App";

/** Como mucho, cuántas almas se dibujan alrededor (el número sí es el real). */
const MAX_PEERS = 12;

/**
 * Primera vez: en lugar de explicar la app, la hace sentir.
 * Una respiración juntos (con el mar, si la persona quiere), después las otras
 * almas que están ahora y una pregunta sin apuro. Siempre se puede saltear,
 * y "Hablar con alguien" está en todas las etapas.
 */
export function Welcome({ onEnter, others, mySeed }: {
  onEnter: (to: Screen) => Promise<void>;
  /** semillas de las demás luces conectadas, sin la propia */
  others: number[];
  mySeed: number;
}) {
  const [stage, setStage] = useState<"start" | "breath" | "together">("start");
  const [cue, setCue] = useState("Inhalá…");
  const [sea, setSea] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const ambience = useRef<Ambience | null>(null);

  useEffect(() => {
    if (stage !== "breath") return;
    setCue("Inhalá…");
    const a = setTimeout(() => setCue("Exhalá…"), INHALE_MS);
    const b = setTimeout(() => setStage("together"), INHALE_MS + EXHALE_MS);
    return () => { clearTimeout(a); clearTimeout(b); };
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
    await Promise.all([onEnter(to), new Promise((r) => setTimeout(r, 900))]);
  };

  // Las almas de ahora, en un anillo suelto alrededor de la tuya.
  const peers = placeLights(others, mySeed).filter((l) => !l.isMe).slice(0, MAX_PEERS);
  const delay = `${syncDelaySeconds()}s`;

  return (
    <section className="view home-view welcome" style={{ opacity: leaving ? 0 : 1, transition: "opacity .9s" }}>
      <p className="logo">bajar</p>

      {stage === "together" ? (
        <div className="welcome-souls">
          <Soul variant="home" />
          <div className="peers" aria-hidden="true">
            {peers.map((l, k) => {
              const angle = l.x * Math.PI * 2, r = 40 + l.y * 9;
              return (
                <span key={l.seed} className="intro-in"
                  style={{
                    left: `${50 + Math.cos(angle) * r}%`, top: `${50 + Math.sin(angle) * r}%`,
                    ["--in" as string]: `${0.6 + k * 0.35}s`,
                    ["--d" as string]: `${l.wanderSeconds.toFixed(1)}s`, ["--o" as string]: `${l.wanderOffset.toFixed(1)}s`, ["--r" as string]: l.reverse ? "reverse" : "normal",
                  }}>
                  <i style={{ animationDelay: delay }} />
                </span>
              );
            })}
          </div>
        </div>
      ) : (
        <Soul key={stage} breathing={stage === "breath"} delay="0s" />
      )}

      {stage === "start" && (
        <div className="intro-text">
          <p className="tag" style={{ color: "#dfe3ee", fontSize: 18 }}>{WELCOME.stay}</p>
          <p className="tag">{WELCOME.breathe}</p>
        </div>
      )}
      {stage === "breath" && <div className="cue">{cue}</div>}
      {stage === "together" && (
        <div className="intro">
          <div className="intro-text intro-in" role="status">
            <p className="tag" style={{ color: "#dfe3ee", fontSize: 18 }}>{WELCOME.notAlone}</p>
            <p className="tag">{welcomeCompanyLabel(others.length)}</p>
          </div>
          <p className="tag intro-in" style={{ textAlign: "center", animationDelay: "2.4s" }}>{WELCOME.ask}</p>
          {WELCOME.places.map((p, i) => (
            <button className="intro-row intro-in" key={p.id} style={{ animationDelay: `${3 + i * 0.5}s` }}
              onClick={() => enter(p.id)} disabled={leaving}>
              <span className="intro-ico">{Icon[p.id]}</span>
              <span className="intro-label"><b>{p.name}</b><br />{p.line}</span>
            </button>
          ))}
          <button className="link intro-in" style={{ alignSelf: "center", animationDelay: "4.6s" }}
            onClick={() => enter("home")} disabled={leaving}>{WELCOME.nothing}</button>
        </div>
      )}

      <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
        {(stage !== "together" || sea) && (
          <button className="sea" aria-pressed={sea} onClick={toggleSea}>{Icon.mar}{WELCOME.sea}</button>
        )}
        {stage === "start" && <button className="main" onClick={() => setStage("breath")}>{WELCOME.start}</button>}
        {stage !== "together" && (
          <button className="link" style={{ alignSelf: "center" }} onClick={() => enter("home")} disabled={leaving}>{WELCOME.skip}</button>
        )}
        {stage === "start" && <p className="small">{WELCOME.privacy}</p>}
        <button className="help-btn" onClick={() => enter("ayuda")} disabled={leaving}>{Icon.ayuda}{WELCOME.help}</button>
      </div>
    </section>
  );
}
