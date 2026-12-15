import { TAGLINE } from "@bajar/core";
import { Icon, Soul } from "../components/ui";
import type { Screen } from "../App";

export function Home({ go, lit }: { go: (s: Screen) => void; lit: boolean }) {
  const spaces: { id: Screen; label: string }[] = [
    { id: "apagar", label: "Apagar" },
    { id: "soltar", label: "Soltar" },
    { id: "compania", label: "Compañía" },
  ];
  return (
    <section className="view home-view">
      <div style={{ width: "100%", display: "grid", gridTemplateColumns: "44px 1fr 44px", alignItems: "center" }}>
        <span />
        <h1 className="logo-h"><img className="wordmark" src={`${import.meta.env.BASE_URL}logotipo.svg`} alt="bajar" /></h1>
        <button className="back" onClick={() => go("cuenta")} aria-label="Guardar tu luz">{Icon.cuenta}</button>
      </div>
      <Soul variant="home" lit={lit} />
      <p className="tag">{TAGLINE}</p>
      <nav className="spaces">
        {spaces.map((s) => (
          <div className="sp" key={s.id}>
            <button onClick={() => go(s.id)} aria-label={s.label}>{Icon[s.id]}</button>
            {s.label}
          </div>
        ))}
      </nav>
      <button className="help-btn" onClick={() => go("ayuda")}>{Icon.ayuda}Hablar con alguien</button>
    </section>
  );
}
