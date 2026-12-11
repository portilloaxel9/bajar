import { useState } from "react";
import { SOURCE } from "@bajar/core";
import { Header } from "../components/ui";
import type { Session } from "../lib/session";

/** Opcional y sin presión: guardar la luz para usarla en otro dispositivo. */
export function Cuenta({ onBack, session }: { onBack: () => void; session: Session }) {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const viaEmail = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) { setMsg("Revisá el mail."); return; }
    setBusy(true);
    setMsg((await session.linkEmail(email)).message);
    setBusy(false);
  };
  const via = async (p: "google" | "apple") => {
    setBusy(true);
    const r = await session.linkProvider(p);
    if (r.message) setMsg(r.message);
    setBusy(false);
  };

  return (
    <section className="view">
      <Header title="Tu luz" subtitle="Guardarla es opcional." onBack={onBack} />
      <div className="two" aria-hidden="true" style={{ width: 60 }}><i /></div>
      {session.isLinked ? (
        <p className="soft">Tu luz está guardada{session.email ? ` con ${session.email}` : ""}. Podés entrar desde cualquier dispositivo.</p>
      ) : (
        <>
          <p className="soft">Ya estás adentro, sin cuenta. Si querés usar Bajar en otro dispositivo y que tu luz te reconozca, podés guardarla.</p>
          <div style={{ width: "100%", display: "grid", gap: 10 }}>
            <button onClick={() => via("google")} disabled={busy}>Continuar con Google</button>
            <button onClick={() => via("apple")} disabled={busy}>Continuar con Apple</button>
          </div>
          <form onSubmit={viaEmail} className="leave" style={{ alignItems: "center" }}>
            <input type="email" inputMode="email" autoComplete="email" placeholder="o con tu mail, sin contraseña"
              value={email} onChange={(e) => setEmail(e.target.value)}
              style={{ flex: 1, background: "transparent", border: 0, color: "inherit", font: "inherit", fontSize: 16, minHeight: 44 }} />
            <button type="submit" disabled={busy} aria-label="Enviar link">→</button>
          </form>
          <p className="small">{msg || "Nunca mostramos tu mail ni tu nombre a nadie."}</p>
        </>
      )}
      <a className="small" href={SOURCE.url} target="_blank" rel="noopener noreferrer" style={{ marginTop: "auto" }}>{SOURCE.label}</a>
    </section>
  );
}
