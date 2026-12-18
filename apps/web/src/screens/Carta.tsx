import { useEffect, useRef, useState } from "react";
import { UI } from "@quieto/core";
import { Header, Icon } from "../components/ui";
import type { useCartas, Carta as CartaT, Motivo } from "../lib/useCartas";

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
  const [why, setWhy] = useState<string | null>(null);
  const [worry, setWorry] = useState(false);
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

  const sendReport = async (letter: string, r: Motivo) => {
    const m = await k.report(letter, r);
    setWhy(null);
    if (m) return setNote(m);
    setReported((x) => [...x, letter]);
    if (r === "self_harm") setWorry(true);
    setNote(r === "minor" ? T.reportedMinor : r === "self_harm" ? T.reportedSelfHarm : T.reported);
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
              reported.includes(c.id) ? <p className="small">{T.reported}</p>
              : why === c.id ? (
                <div className="why" role="group" aria-label={T.reportWhy}>
                  <p className="small">{T.reportWhy}</p>
                  {(Object.keys(T.reasons) as Motivo[]).map((r) => (
                    <button key={r} className="link quiet-link" onClick={() => void sendReport(c.id, r)}>{T.reasons[r]}</button>
                  ))}
                  <button className="link quiet-link" onClick={() => setWhy(null)}>{T.cancel}</button>
                </div>
              ) : (
                <button className="link quiet-link" onClick={() => setWhy(c.id)}>{T.report}</button>
              )
            )}
          </article>
        ))}
        <div ref={end} />
      </div>

      {cartas.some((c) => !c.mine) && (
        worry ? (
          <div className="worry fade-in">
            {T.worryLines.map((l) => <p key={l} className="small">{l}</p>)}
            <button className="ghost-btn" onClick={onHelp}>{T.worryHelp}</button>
          </div>
        ) : (
          <button className="link quiet-link worry-link" onClick={() => setWorry(true)}>{T.worry}</button>
        )
      )}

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
