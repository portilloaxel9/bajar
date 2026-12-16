import type { LegalDoc } from "@quieto/core";
import { Header } from "../components/ui";

/** Términos o Privacidad: texto largo, para leer tranquilo. Se abre también sin cuenta. */
export function Legal({ doc, onBack, onOther, otherLabel }: { doc: LegalDoc; onBack: () => void; onOther: () => void; otherLabel: string }) {
  return (
    <section className="view legal">
      <Header title={doc.title} subtitle={doc.sub} onBack={onBack} />
      {doc.sections().map((s) => (
        <div className="legal-part" key={s.title}>
          <h2>{s.title}</h2>
          {group(s.body).map((b, i) => Array.isArray(b)
            ? <ul key={i}>{b.map((li) => <li key={li}>{li}</li>)}</ul>
            : <p key={i}>{b}</p>)}
        </div>
      ))}
      <button className="link" onClick={onOther}>{otherLabel}</button>
    </section>
  );
}

/** Junta los ítems seguidos ("- …") en una lista. */
function group(body: string[]): (string | string[])[] {
  const out: (string | string[])[] = [];
  for (const line of body) {
    if (line.startsWith("- ")) {
      const last = out[out.length - 1];
      if (Array.isArray(last)) last.push(line.slice(2)); else out.push([line.slice(2)]);
    } else out.push(line);
  }
  return out;
}
