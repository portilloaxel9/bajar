import { useState } from "react";
import { LEGAL_LINKS, MAX_TOPICS, SOURCE, TOPICS, UI, WELCOME, type TopicId } from "@quieto/core";
import { GoogleG, Header, MiniSoul } from "../components/ui";
import type { Session } from "../lib/session";

/**
 * Personalizar: lo que te está pasando y tu luz (la cuenta), en un solo lugar.
 * "¿Qué te está pasando?" es opcional, de una lista cerrada (nunca texto libre), como mucho tres.
 * "Pienso en hacerme daño" no se guarda: lleva directo a Ayuda.
 */
export function Contar({ onBack, onHelp, topics, where, save, clear, sharing, setSharing, session, onLegal }: {
  onBack: () => void; onHelp: () => void;
  topics: TopicId[]; where: "account" | "device";
  save: (t: TopicId[]) => Promise<boolean>; clear: () => Promise<boolean>;
  sharing: boolean; setSharing: (v: boolean) => void;
  session: Session;
  onLegal: (k: "terminos" | "privacidad") => void;
}) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const google = async () => {
    setBusy(true);
    const r = await session.linkProvider("google");
    if (r.message) setMsg(r.message);
    setBusy(false);
  };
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
      <Header title={UI.contar.screen} subtitle={UI.contar.screenSub} onBack={onBack} onHelp={onHelp} />
      <h2 className="part">{UI.contar.title}</h2>
      <p className="soft">{UI.contar.sub} {UI.contar.lead}</p>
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

      {/* Tu luz: la cuenta, en el mismo lugar, sin pedir nada. */}
      <div className="part-sep" aria-hidden="true" />
      <h2 className="part">{UI.cuenta.title}</h2>
      <div className="two one" aria-hidden="true"><span><MiniSoul me /></span></div>
      {session.isLinked ? (
        <p className="soft">{UI.cuenta.linked}</p>
      ) : (
        <>
          <p className="soft">{UI.cuenta.unlinked}</p>
          <button className="with-g" onClick={google} disabled={busy}>{GoogleG}{WELCOME.google}</button>
          <p className="small">{msg || UI.cuenta.privacy}</p>
        </>
      )}
      <p className="small legal-links">
        <button className="inline-link" onClick={() => onLegal("terminos")}>{LEGAL_LINKS.terms}</button>
        {" · "}
        <button className="inline-link" onClick={() => onLegal("privacidad")}>{LEGAL_LINKS.privacy}</button>
      </p>
      <a className="small source-link" href={SOURCE.url} target="_blank" rel="noopener noreferrer">{SOURCE.label}</a>
    </section>
  );
}
