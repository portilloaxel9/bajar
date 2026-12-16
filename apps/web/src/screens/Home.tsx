import { TAGLINE, UI, type TopicId } from "@quieto/core";
import { LogoQ } from "../components/LogoQ";
import { Icon, Soul } from "../components/ui";
import type { Screen } from "../App";

export function Home({ go, lit, topics, onNow }: { go: (s: Screen) => void; lit: boolean; topics: TopicId[]; onNow: () => void }) {
  const spaces: { id: Screen; label: string }[] = [
    { id: "apagar", label: "Descansar" },
    { id: "soltar", label: "Soltar" },
    { id: "compania", label: "Compañía" },
  ];
  return (
    <section className="view home-view">
      <div style={{ width: "100%", display: "grid", gridTemplateColumns: "64px 1fr 64px", alignItems: "center" }}>
        <span />
        <h1 className="logo-h lockup"><LogoQ size={30} animated /><img className="wordmark" src={`${import.meta.env.BASE_URL}logotipo.svg`} alt="quieto" /></h1>
        <button className="back your-light" onClick={() => go("contar")}>{Icon.contar}<span>{UI.contar.entryShort}</span></button>
      </div>
      <Soul variant="home" lit={lit} />
      <p className="tag">{TAGLINE}</p>
      {/* Para el peor momento: un toque y ya está respirando, sin menús. */}
      <button className="main now-btn" onClick={onNow}>{Icon.mar}{UI.ahora.button}</button>
      <nav className="spaces">
        {spaces.map((s) => (
          <div className="sp" key={s.id}>
            <button onClick={() => go(s.id)} aria-label={s.label}>{Icon[s.id]}</button>
            {s.label}
          </div>
        ))}
      </nav>
      {/* La Ayuda no está en Inicio: se abre desde arriba en cada espacio y desde Personalizar. */}
    </section>
  );
}
