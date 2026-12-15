import { useState } from "react";
import { SOURCE, UI, WELCOME } from "@bajar/core";
import { Header, Icon } from "../components/ui";
import type { Session } from "../lib/session";

/**
 * Opcional y sin presión: guardar la luz para usarla en otro dispositivo.
 * Por ahora solo con Google: el mail necesita un SMTP propio y Apple su propia config
 * (session.linkEmail y linkProvider("apple") quedan listos para cuando estén).
 */
export function Cuenta({ onBack, session, onContar }: { onBack: () => void; session: Session; onContar: () => void }) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const google = async () => {
    setBusy(true);
    const r = await session.linkProvider("google");
    if (r.message) setMsg(r.message);
    setBusy(false);
  };

  return (
    <section className="view">
      <Header title={UI.cuenta.title} subtitle={UI.cuenta.sub} onBack={onBack} />
      <div className="two" aria-hidden="true" style={{ width: 60 }}><i /></div>
      {session.isLinked ? (
        <p className="soft">{UI.cuenta.linked}</p>
      ) : (
        <>
          <p className="soft">{UI.cuenta.unlinked}</p>
          <div style={{ width: "100%", display: "grid", gap: 10 }}>
            <button onClick={google} disabled={busy}>{WELCOME.google}</button>
          </div>
          <p className="small">{msg || UI.cuenta.privacy}</p>
        </>
      )}
      <button className="contar-btn" onClick={onContar}>{Icon.contar}<span>{UI.cuenta.situation}</span></button>
      <a className="small source-link" href={SOURCE.url} target="_blank" rel="noopener noreferrer" style={{ marginTop: "auto" }}>{SOURCE.label}</a>
    </section>
  );
}
