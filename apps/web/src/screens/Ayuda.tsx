import { HELP_LINES_AR } from "@bajar/core";
import { Header } from "../components/ui";

/** Siempre accesible: sin pago, sin registro, nunca oscurecida. */
export function Ayuda({ onBack }: { onBack: () => void }) {
  return (
    <section className="view">
      <Header title="Ayuda" subtitle="Personas reales, preparadas para escucharte." onBack={onBack} />
      <div className="two" aria-hidden="true"><i /><i /></div>
      <p className="soft">Si estás pasando un momento muy pesado, no tenés que atravesarlo solo. No hace falta estar en una emergencia para llamar.</p>
      <div className="lines">
        {HELP_LINES_AR.map((l) => (
          <a className="line" key={l.tel} href={`tel:${l.tel}`}>
            <span>{l.label}<br />{l.detail}</span><b>{l.number}</b>
          </a>
        ))}
      </div>
      <p className="small">Pedir ayuda también es cuidarte. También podés escribirle a alguien de confianza, aunque sea un "hola".</p>
    </section>
  );
}
