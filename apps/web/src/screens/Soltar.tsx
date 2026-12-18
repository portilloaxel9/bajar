import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { AFTER_RELEASE, AFTER_RELEASE_HELP, LOOK_QUESTIONS, UI, soltarFor, type TopicId } from "@quieto/core";
import { Header, Icon } from "../components/ui";

/** Cuánto hay que mantener apretado, y cuánto tarda todo en irse. */
const HOLD_MS = 1100;
const WAVE_MS = 1100;   // la ola que recorre el texto, de la primera a la última letra
const FLIGHT_MS = 2900; // lo que tarda una letra en subir y desaparecer
const SETTLE_MS = 1200; // lo que tarda la caja en volver a su lugar

/** Lo escrito se parte en palabras (que nunca se cortan al medio) y cada palabra en letras. */
function Letters({ text }: { text: string }) {
  return (
    <>
      {text.split("\n").map((line, l) => (
        <span className="out-line" key={l}>
          {line.split(/(\s+)/).map((w, i) =>
            /^\s+$/.test(w) ? w : (
              <span className="out-word" key={i}>{[...w].map((ch, j) => <span className="out-ch" key={j}>{ch}</span>)}</span>
            ))}
          {line === "" ? " " : null}
        </span>
      ))}
    </>
  );
}

/** Todo vive en memoria del componente: nada se guarda ni se envía. */
export function Soltar({ onBack, onHelp, topics = [] }: { onBack: () => void; onHelp: () => void; topics?: TopicId[] }) {
  // El disparador y las preguntas, a medida de lo que le pasa (si lo contó).
  const own = soltarFor(topics, { placeholder: UI.soltar.placeholder, questions: LOOK_QUESTIONS });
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
  const timers = useRef<number[]>([]);

  const hasText = [text, ...answers].some((t) => t.trim());
  const busy = releasing !== null;

  const setHold = (p: number) => view.current?.style.setProperty("--hold", p.toFixed(3));
  /** La caja vuelve a su lugar despacio (nunca de golpe). */
  const settle = () => {
    view.current?.classList.remove("holding");
    setHold(0);
  };

  const release = () => {
    if (!hasText || busy) return;
    view.current?.classList.remove("holding");
    setHold(1); // con teclado no hubo gesto: la caja se levanta igual, suave
    setAfter("");
    released.current = true;
    setReleasing(text.trim());
    setText("");
  };

  // Las letras salen en una ola que recorre el texto: cada una sube con su propio vaivén,
  // acelera de a poco (como algo que se levanta), se desdibuja y se apaga.
  useLayoutEffect(() => {
    if (releasing === null) return;
    const chars = [...(out.current?.querySelectorAll<HTMLElement>(".out-ch") ?? [])];
    const anims: Animation[] = [];
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const n = Math.max(1, chars.length - 1);
    chars.forEach((el, i) => {
      if (reduced) {
        anims.push(el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 1800, delay: (i / n) * 600, easing: "ease-in-out", fill: "forwards" }));
        return;
      }
      const dx = (Math.random() - 0.5) * 70;
      const dy = 90 + Math.random() * 110;
      const sway = (Math.random() - 0.5) * 26;
      const rot = (Math.random() - 0.5) * 34;
      anims.push(el.animate([
        { transform: "translate(0, 0) rotate(0deg)", opacity: 1, filter: "blur(0px)", color: "#c3c8d6", textShadow: "0 0 0 rgba(169,184,255,0)" },
        { transform: `translate(${sway}px, ${-dy * 0.3}px) rotate(${rot * 0.3}deg)`, opacity: 0.95, filter: "blur(0px)", color: "#dfe5ff", textShadow: "0 0 10px rgba(169,184,255,.75)", offset: 0.35 },
        { transform: `translate(${dx * 0.7}px, ${-dy * 0.7}px) rotate(${rot * 0.7}deg)`, opacity: 0.3, filter: "blur(2px)", color: "#a9b8ff", textShadow: "0 0 14px rgba(169,184,255,.6)", offset: 0.7 },
        { transform: `translate(${dx}px, ${-dy}px) rotate(${rot}deg)`, opacity: 0, filter: "blur(5px)", color: "#a9b8ff", textShadow: "0 0 18px rgba(169,184,255,0)" },
      ], {
        duration: FLIGHT_MS * (0.85 + Math.random() * 0.3),
        delay: (i / n) * WAVE_MS + Math.random() * 220,
        easing: "cubic-bezier(.42, 0, .58, 1)",
        fill: "both",
      }));
    });
    // Cuando se apagó la última letra, la caja vuelve. (Las respuestas, si las hubo,
    // se desdibujan en su lugar al mismo tiempo.) Sin letras, se espera lo que tarda en apagarse.
    let done = false;
    const finish = () => {
      if (done) return; done = true;
      setReleasing(null);
      setAnswers(["", "", ""]); // las preguntas quedan abiertas y vacías: cerrarlas haría saltar todo
      settle();
      timers.current.push(window.setTimeout(() => setAfter(AFTER_RELEASE[Math.floor(Math.random() * AFTER_RELEASE.length)]!), SETTLE_MS * 0.6));
    };
    if (anims.length) void Promise.all(anims.map((a) => a.finished)).then(finish, finish);
    else timers.current.push(window.setTimeout(finish, 1800));
  }, [releasing]);

  // Soltar es un gesto: se mantiene apretado (~1 s) y lo escrito se va levantando.
  // Tirar lo escrito, y no solo tocar un botón, es lo que ayuda a soltarlo.
  const stopHold = () => { if (hold.current) cancelAnimationFrame(hold.current.raf); hold.current = null; };
  const startHold = () => {
    if (busy || !hasText) return;
    stopHold();
    view.current?.classList.add("holding");
    const h = { start: performance.now(), raf: 0 };
    hold.current = h;
    const step = (t: number) => {
      // Se levanta desacelerando, como algo que pesa cada vez menos.
      const p = Math.min(1, (t - h.start) / HOLD_MS);
      setHold(1 - (1 - p) * (1 - p));
      if (p >= 1) { stopHold(); try { navigator.vibrate?.(20); } catch { /* sin vibración */ } release(); return; }
      h.raf = requestAnimationFrame(step);
    };
    h.raf = requestAnimationFrame(step);
  };
  const endHold = () => { if (!hold.current) return; stopHold(); settle(); };

  useEffect(() => () => { stopHold(); timers.current.forEach(clearTimeout); }, []);
  // Después de soltar, el foco vuelve al campo vacío: si querés, podés soltar otra cosa.
  useEffect(() => {
    if (releasing === null && released.current) { released.current = false; field.current?.focus({ preventScroll: true }); }
  }, [releasing]);

  const noAssist = { spellCheck: false, autoCorrect: "off", autoCapitalize: "sentences", autoComplete: "off" } as const;

  return (
    <section className={"view soltar" + (busy ? " releasing" : "")} ref={view}>
      <Header title={UI.soltar.title} subtitle={UI.soltar.sub} onBack={onBack} onHelp={onHelp} />
      <div className="write">
        <div className="box main-box">
          {releasing === null ? (
            <textarea className="main-text" ref={field} aria-label={UI.soltar.label} {...noAssist} value={text}
              onChange={(e) => { setText(e.target.value); if (after) setAfter(""); }} placeholder={own.placeholder} />
          ) : (
            <div className="out" ref={out} aria-hidden="true"><Letters text={releasing} /></div>
          )}
        </div>
        {/* Mientras se suelta, nada se saca del lugar: solo se apaga. Así nada salta. */}
        <button className="link look-toggle calm-hide" aria-expanded={look} onClick={() => setLook(!look)} disabled={busy}>
          {look ? "Ocultar preguntas" : "Mirarlo antes de soltarlo"}
        </button>
        {look && (
          <div className="look box calm-hide">
            {own.questions.map((q, i) => (
              <label key={q}>{q}
                <textarea rows={2} {...noAssist} value={answers[i]} readOnly={busy}
                  onChange={(e) => setAnswers(answers.map((a, j) => (j === i ? e.target.value : a)))} />
              </label>
            ))}
          </div>
        )}
        <button className="main hold" disabled={busy || !hasText} aria-describedby="hold-hint"
          onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); startHold(); }}
          onPointerUp={endHold} onPointerCancel={endHold} onLostPointerCapture={endHold}
          onContextMenu={(e) => e.preventDefault()}
          onClick={(e) => { if (e.detail === 0) release(); /* con teclado, alcanza con Enter */ }}>
          {Icon.chispa}Soltar
        </button>
        <p className={"small hold-hint" + (hasText && !busy ? " on" : "")} id="hold-hint">{UI.soltar.hold}</p>
        <p key={after} className="after fade-in">{after}</p>
        {after && <button className="link quiet-link after-help fade-in" onClick={onHelp}>{AFTER_RELEASE_HELP}</button>}
        <p className="small">{UI.soltar.privacy}</p>
      </div>
    </section>
  );
}
