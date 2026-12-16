import { useState } from "react";
import { MAX_TOPICS, TOPICS, UI, type TopicId } from "@bajar/core";
import { Header } from "../components/ui";

/**
 * "¿Qué te está pasando?": opcional, de una lista cerrada (nunca texto libre), como mucho tres.
 * "Pienso en hacerme daño" no se guarda: lleva directo a Ayuda.
 */
export function Contar({ onBack, onHelp, topics, where, save, clear, sharing, setSharing }: {
  onBack: () => void; onHelp: () => void;
  topics: TopicId[]; where: "account" | "device";
  save: (t: TopicId[]) => Promise<boolean>; clear: () => Promise<boolean>;
  sharing: boolean; setSharing: (v: boolean) => void;
}) {
  const [picked, setPicked] = useState<TopicId[]>(topics);
  const [status, setStatus] = useState("");
  const full = picked.length >= MAX_TOPICS;
  const changed = picked.join() !== topics.join();

  const toggle = (id: TopicId) => {
    setStatus("");
    setPicked((p) => (p.includes(id) ? p.filter((x) => x !== id) : p.length < MAX_TOPICS ? [...p, id] : p));
  };

  return (
    <section className="view contar">
      <Header title={UI.contar.title} subtitle={UI.contar.sub} onBack={onBack} onHelp={onHelp} />
      <p className="soft">{UI.contar.lead}</p>
      <div className="topics" role="group" aria-label={UI.contar.title}>
        {TOPICS.map((t) => {
          const on = picked.includes(t.id);
          return (
            <button key={t.id} className="topic" aria-pressed={on} disabled={!on && full} onClick={() => toggle(t.id)}>
              {t.label}
            </button>
          );
        })}
      </div>
      <button className="topic harm" onClick={onHelp}>{UI.contar.harm}</button>
      <p className="small">{UI.contar.harmNote}</p>
      <button className="main" disabled={!changed}
        onClick={async () => { await save(picked); setStatus(picked.length ? UI.contar.saved : UI.contar.cleared); }}>
        {UI.contar.save}
      </button>
      <p className="after fade-in" key={status} role="status">{status}</p>
      {topics.length > 0 && (
        <button className="link quiet-link clear-topics" onClick={async () => { await clear(); setPicked([]); setStatus(UI.contar.cleared); }}>
          {UI.contar.clear}
        </button>
      )}
      {topics.length > 0 && (
        <div className="share">
          <button className="topic" aria-pressed={sharing} onClick={() => setSharing(!sharing)}>{UI.contar.share}</button>
          <p className="small">{UI.contar.shareNote}</p>
        </div>
      )}
      <p className="small">{where === "account" ? UI.contar.privacy : UI.contar.privacyLocal}</p>
    </section>
  );
}
