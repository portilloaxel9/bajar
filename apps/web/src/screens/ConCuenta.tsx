import { useState } from "react";
import { LEGAL_LINKS, UI, WELCOME } from "@quieto/core";
import { GoogleG, Header, MiniSoul } from "../components/ui";
import type { Session } from "../lib/session";

/**
 * Compañía y Personalizar son con cuenta: así Compañía es solo de personas reales
 * y lo que elijas te sigue a cualquier dispositivo. Sin cuenta quedan Descansar, Soltar y Ayuda.
 */
export function ConCuenta({ what, onBack, session, onLegal }: {
  what: "compania" | "contar"; onBack: () => void; session: Session;
  onLegal: (k: "terminos" | "privacidad") => void;
}) {
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const copy = UI.conCuenta[what];
  const google = async () => {
    setBusy(true);
    const r = await session.linkProvider("google");
    if (r.message) setMsg(r.message);
    setBusy(false);
  };
  return (
    <section className="view con-cuenta">
      <Header title={copy.title} subtitle={UI.conCuenta.sub} onBack={onBack} />
      <div className="con-cuenta-soul" aria-hidden="true"><MiniSoul me /></div>
      <p className="soft">{copy.body}</p>
      <button className="main" onClick={google} disabled={busy}>{GoogleG}{WELCOME.google}</button>
      <p className="small">{msg || UI.cuenta.privacy}</p>
      <p className="small">{UI.conCuenta.without}</p>
      <p className="small legal-links">
        <button className="inline-link" onClick={() => onLegal("terminos")}>{LEGAL_LINKS.terms}</button>
        {" · "}
        <button className="inline-link" onClick={() => onLegal("privacidad")}>{LEGAL_LINKS.privacy}</button>
      </p>
    </section>
  );
}
