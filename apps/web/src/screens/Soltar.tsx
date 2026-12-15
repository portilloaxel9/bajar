import { useEffect, useRef, useState } from "react";
import { AFTER_RELEASE, LOOK_QUESTIONS, UI } from "@bajar/core";
import { Header, Icon } from "../components/ui";

/** Todo vive en memoria del componente: nada se guarda ni se envía. */
export function Soltar({ onBack, onHelp }: { onBack: () => void; onHelp: () => void }) {
  const [text, setText] = useState("");
  const [answers, setAnswers] = useState(["", "", ""]);
  const [look, setLook] = useState(false);
  const [releasing, setReleasing] = useState<string | null>(null);
  const [after, setAfter] = useState("");
  const out = useRef<HTMLDivElement>(null);
  const view = useRef<HTMLElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const released = useRef(false);
  const hold = useRef<{ start: number; raf: number } | null>(null);

  const release = () => {
    const all = [text, ...answers].map((t) => t.trim()).filter(Boolean).join("\n\n");
    if (!all) return;
    setText(""); setAnswers(["", "", ""]); setLook(false); setAfter("");
    setReleasing(all);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      out.current?.querySelectorAll("span").forEach((s) => {
        s.style.transitionDelay = `${Math.random() * 1.5}s`;
        s.style.transform = `translate(${(Math.random() - 0.5) * 80}px,${-40 - Math.random() * 120}px) rotate(${(Math.random() - 0.5) * 40}deg)`;
        s.style.opacity = "0";
        s.style.filter = "blur(6px)";
      });
    }));
    released.current = true;
    setTimeout(() => {
      setReleasing(null);
      setAfter(AFTER_RELEASE[Math.floor(Math.random() * AFTER_RELEASE.length)]!);
    }, 6000);
  };

  // Soltar es un gesto: se mantiene apretado (~1 s) y lo escrito se va levantando.
  // Tirar lo escrito, y no solo tocar un botón, es lo que ayuda a soltarlo.
  const HOLD_MS = 1100;
  const setHold = (p: number) => view.current?.style.setProperty("--hold", p.toFixed(3));
  const stopHold = () => { if (hold.current) cancelAnimationFrame(hold.current.raf); hold.current = null; };
  const startHold = () => {
    if (releasing !== null || !hasText) return;
    stopHold();
    const h = { start: performance.now(), raf: 0 };
    hold.current = h;
    const step = (t: number) => {
      const p = Math.min(1, (t - h.start) / HOLD_MS);
      setHold(p);
      if (p >= 1) { stopHold(); setHold(0); try { navigator.vibrate?.(20); } catch { /* sin vibración */ } release(); return; }
      h.raf = requestAnimationFrame(step);
    };
    h.raf = requestAnimationFrame(step);
  };
  const endHold = () => { if (!hold.current) return; stopHold(); setHold(0); };
  useEffect(() => stopHold, []);
  // Después de soltar, el foco vuelve al campo vacío: si querés, podés soltar otra cosa.
  useEffect(() => {
    if (releasing === null && released.current) { released.current = false; field.current?.focus({ preventScroll: true }); }
  }, [releasing]);
  const hasText = [text, ...answers].some((t) => t.trim());
  const noAssist = { spellCheck: false, autoCorrect: "off", autoCapitalize: "sentences", autoComplete: "off" } as const;

  return (
    <section className="view soltar" ref={view}>
      <Header title={UI.soltar.title} subtitle={UI.soltar.sub} onBack={onBack} onHelp={onHelp} />
      <div className="write">
        <div className="box">
          {releasing === null ? (
            <textarea className="main-text" ref={field} aria-label={UI.soltar.label} {...noAssist} value={text} onChange={(e) => setText(e.target.value)} placeholder={UI.soltar.placeholder} />
          ) : (
            <div className="out" ref={out} aria-hidden="true">
              {[...releasing].map((ch, i) => (ch === "\n" ? <br key={i} /> : <span key={i}>{ch === " " ? " " : ch}</span>))}
            </div>
          )}
        </div>
        {releasing === null && (
          <button className="link look-toggle" aria-expanded={look} onClick={() => setLook(!look)}>{look ? "Ocultar preguntas" : "Mirarlo antes de soltarlo"}</button>
        )}
        {look && (
          <div className="look box">
            {LOOK_QUESTIONS.map((q, i) => (
              <label key={q}>{q}
                <textarea rows={2} {...noAssist} value={answers[i]} onChange={(e) => setAnswers(answers.map((a, j) => (j === i ? e.target.value : a)))} />
              </label>
            ))}
          </div>
        )}
        <button className="main hold" disabled={releasing !== null || !hasText} aria-describedby="hold-hint"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); startHold(); }}
          onPointerUp={endHold} onPointerCancel={endHold} onLostPointerCapture={endHold}
          onContextMenu={(e) => e.preventDefault()}
          onClick={(e) => { if (e.detail === 0) release(); /* con teclado, alcanza con Enter */ }}>
          {Icon.chispa}Soltar
        </button>
        {releasing === null && hasText && <p className="small hold-hint" id="hold-hint">{UI.soltar.hold}</p>}
        <p className="after">{after}</p>
        <p className="small">{UI.soltar.privacy}</p>
      </div>
    </section>
  );
}
