import { useState } from "react";
import { Soul } from "../components/ui";

/** Primera vez: un solo toque y adentro. Sin mail, sin contraseña, sin formularios. */
export function Welcome({ onEnter }: { onEnter: () => Promise<void> }) {
  const [leaving, setLeaving] = useState(false);
  const enter = async () => {
    setLeaving(true);
    await Promise.all([onEnter(), new Promise((r) => setTimeout(r, 900))]);
  };
  return (
    <section className="view home-view welcome" style={{ opacity: leaving ? 0 : 1, transition: "opacity .9s" }}>
      <p className="logo">bajar</p>
      <Soul variant="home" />
      <div style={{ textAlign: "center", display: "grid", gap: 6 }}>
        <p className="tag" style={{ color: "#dfe3ee", fontSize: 18 }}>Podés quedarte un rato.</p>
        <p className="tag">No tenés que hacer nada.</p>
      </div>
      <div style={{ display: "grid", gap: 12, justifyItems: "center" }}>
        <button className="main" onClick={enter} disabled={leaving}>Entrar</button>
        <p className="small">Sin registro. Lo que escribís en Soltar no se guarda.</p>
      </div>
    </section>
  );
}
