import { HELP_LINES_AR, UI } from "@quieto/core";
import { Header, Icon, MiniSoul } from "../components/ui";

/** Siempre accesible: sin pago, sin registro, nunca oscurecida. */
export function Ayuda({ onBack, onPlan }: { onBack: () => void; onPlan?: () => void }) {
  return (
    <section className="view">
      <Header title={UI.ayuda.title} subtitle={UI.ayuda.sub} onBack={onBack} />
      <div className="two" aria-hidden="true"><span><MiniSoul me /></span><span><MiniSoul /></span></div>
      <p className="soft">{UI.ayuda.body}</p>
      <div className="lines">
        {HELP_LINES_AR.map((l) => (
          <a className="line" key={l.tel} href={`tel:${l.tel}`} aria-label={`${l.label}, ${l.detail}. ${UI.ayuda.call} ${l.number}`}>
            <span>{l.label}<br />{l.detail}</span><b>{l.number}</b>
          </a>
        ))}
      </div>
      {onPlan && <button className="contar-btn" onClick={onPlan}>{Icon.contar}<span>{UI.plan.entry}</span></button>}
      <p className="small">{UI.ayuda.foot}</p>
    </section>
  );
}
