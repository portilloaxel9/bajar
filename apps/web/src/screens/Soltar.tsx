import { useRef, useState } from "react";
import { AFTER_RELEASE, LOOK_QUESTIONS } from "@bajar/core";
import { Header, Icon } from "../components/ui";

/** Todo vive en memoria del componente: nada se guarda ni se envía. */
export function Soltar({ onBack }: { onBack: () => void }) {
  const [text, setText] = useState("");
  const [answers, setAnswers] = useState(["", "", ""]);
  const [look, setLook] = useState(false);
  const [releasing, setReleasing] = useState<string | null>(null);
  const [after, setAfter] = useState("");
  const out = useRef<HTMLDivElement>(null);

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
    setTimeout(() => {
      setReleasing(null);
      setAfter(AFTER_RELEASE[Math.floor(Math.random() * AFTER_RELEASE.length)]!);
    }, 6000);
  };

  return (
    <section className="view">
      <Header title="Soltar" subtitle="Escribí lo que te pesa." onBack={onBack} />
      <div className="write">
        <div className="box">
          {releasing === null ? (
            <textarea className="main-text" value={text} onChange={(e) => setText(e.target.value)} placeholder="Acá podés soltarlo…" />
          ) : (
            <div className="out" ref={out} aria-hidden="true">
              {[...releasing].map((ch, i) => (ch === "\n" ? <br key={i} /> : <span key={i}>{ch === " " ? " " : ch}</span>))}
            </div>
          )}
        </div>
        {releasing === null && (
          <button className="link" onClick={() => setLook(!look)}>{look ? "Ocultar preguntas" : "Mirarlo antes de soltarlo"}</button>
        )}
        {look && (
          <div className="look box">
            {LOOK_QUESTIONS.map((q, i) => (
              <label key={q}>{q}
                <textarea rows={2} value={answers[i]} onChange={(e) => setAnswers(answers.map((a, j) => (j === i ? e.target.value : a)))} />
              </label>
            ))}
          </div>
        )}
        <button className="main" onClick={release} disabled={releasing !== null}>{Icon.chispa}Soltar</button>
        <p className="after">{after}</p>
        <p className="small">Nada de lo que escribís acá se guarda ni se envía.</p>
      </div>
    </section>
  );
}
