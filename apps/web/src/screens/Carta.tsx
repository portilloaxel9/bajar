import { useEffect, useRef, useState } from "react";
import { UI } from "@quieto/core";
import { Header, Icon } from "../components/ui";
import type { useCartas, Carta as CartaT } from "../lib/useCartas";

type K = ReturnType<typeof useCartas>;
const T = UI.cartas;

/**
 * Una conversación lenta: cartas que llegan en un rato, una a la vez.
 * Sin "escribiendo…", sin visto, sin horas exactas. Se puede terminar, bloquear y reportar.
 */
export function Carta({ id, k, onBack, onHelp }: { id: string; k: K; onBack: () => void; onHelp: () => void }) {
  const conv = k.list.find((c) => c.id === id);
  const [cartas, setCartas] = useState<CartaT[]>([]);
  const [mine, setMine] = useState("");
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [ask, setAsk] = useState<"" | "end" | "block">("");
  const [reported, setReported] = useState<string[]>([]);
  const end = useRef<HTMLDivElement>(null);

  const refresh = async () => setCartas(await k.letters(id));
  useEffect(() => {
    void refresh();
    // Sin apuro: se mira cada un minuto, nada en vivo.
    const t = setInterval(() => { if (document.visibilityState === "visible") { void refresh(); void k.load(); } }, 60000);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);
  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [cartas.length]);

  const open = conv?.status === "open";
  const last = cartas[cartas.length - 1];
  const waiting = open && last?.mine === true;

  const send = async () => {
    if (!mine.trim() || busy) return;
    setBusy(true);
    const m = await k.send(id, mine);
    setBusy(false);
    if (m) return setNote(m);
    setMine(""); setNote(T.sentNote); void refresh();
  };

  const confirm = async () => {
    if (ask === "end") { await k.close(id); setNote(T.ended); }
    if (ask === "block") { await k.block(id); setNote(T.blocked); }
    setAsk("");
  };

  return (
    <section className="view carta">
      <Header title={T.title} subtitle={T.sub} onBack={onBack} onHelp={onHelp} />
      <div className="cartas" aria-live="polite">
        {cartas.length === 0 && <p className="soft">{T.empty}</p>}
        {cartas.map((c) => (
          <article key={c.id} className={"letra" + (c.mine ? " mine" : "")}>
            <p className="who">{c.mine ? T.mine : T.theirs}</p>
            <p className="body">{c.body}</p>
            {!c.mine && (
              <button className="link quiet-link" disabled={reported.includes(c.id)}
                onClick={async () => { const m = await k.report(c.id); setReported((r) => [...r, c.id]); setNote(m || T.reported); }}>
                {reported.includes(c.id) ? T.reported : T.report}
              </button>
            )}
          </article>
        ))}
        <div ref={end} />
      </div>

      {open ? (
        waiting ? <p className="small">{T.waitNote}</p> : (
          <>
            <div className="leave">
              <textarea rows={3} aria-label={T.label} maxLength={500} value={mine} placeholder={T.placeholder}
                autoComplete="off" autoCorrect="on" spellCheck onChange={(e) => setMine(e.target.value)} />
              <button onClick={send} disabled={busy || !mine.trim()} aria-label={T.send}>{Icon.enviar}</button>
            </div>
            <p className="small">{T.rules}</p>
          </>
        )
      ) : (
        <p className="soft">{conv?.status === "invited" ? T.waitingInvite : T.ended}</p>
      )}
      <p className="after fade-in" key={note} role="status">{note}</p>

      {conv && conv.status !== "closed" && (
        ask ? (
          <div className="ask">
            <p className="small">{ask === "end" ? T.endConfirm : T.blockConfirm}</p>
            <div className="acts">
              <button onClick={confirm}>{ask === "end" ? T.end : T.block}</button>
              <button className="link quiet-link" onClick={() => setAsk("")}>{T.cancel}</button>
            </div>
          </div>
        ) : (
          <p className="small legal-links">
            <button className="inline-link" onClick={() => setAsk("end")}>{T.end}</button>
            {" · "}
            <button className="inline-link" onClick={() => setAsk("block")}>{T.block}</button>
          </p>
        )
      )}
    </section>
  );
}
