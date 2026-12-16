import { useState } from "react";
import { HELP_LINES_AR, UI } from "@quieto/core";
import { Header } from "../components/ui";
import { readPref, writePref } from "../lib/prefs";

/**
 * "Mi plan para cuando todo pesa": un plan de seguridad (estructura de Stanley y Brown),
 * escrito en un momento tranquilo para leerlo cuando cueste pensar.
 * Queda solo en este dispositivo: nunca se envía ni se guarda en la cuenta.
 */
type SectionId = (typeof UI.plan.sections)[number]["id"];
interface Person { name: string; tel: string }
type PlanData = Partial<Record<SectionId, string>> & { people?: Person[] };

const KEY = "quieto.plan";
const field = { spellCheck: false, autoComplete: "off", autoCorrect: "off", autoCapitalize: "sentences" } as const;

function hasContent(p: PlanData) {
  return UI.plan.sections.some((s) => p[s.id]?.trim()) || (p.people ?? []).some((x) => x.name.trim() || x.tel.trim());
}

export function Plan({ onBack }: { onBack: () => void }) {
  const [plan, setPlan] = useState<PlanData>(() => readPref<PlanData>(KEY, {}));
  const [editing, setEditing] = useState(() => !hasContent(readPref<PlanData>(KEY, {})));
  const [draft, setDraft] = useState<PlanData>(plan);
  const [status, setStatus] = useState("");
  const people = draft.people?.length ? draft.people : [{ name: "", tel: "" }];

  const sectionField = (s: (typeof UI.plan.sections)[number]) => (
    <label className="plan-field" key={s.id}>
      <span>{s.title}</span>
      <div className="box">
        <textarea rows={2} {...field} placeholder={s.placeholder} value={draft[s.id] ?? ""}
          onChange={(e) => setDraft((d) => ({ ...d, [s.id]: e.target.value }))} />
      </div>
    </label>
  );
  const sectionRead = (s: (typeof UI.plan.sections)[number]) => plan[s.id]?.trim()
    ? <div className="plan-read" key={s.id}><h2>{s.title}</h2><p>{plan[s.id]}</p></div>
    : null;
  const setPerson = (i: number, p: Partial<Person>) =>
    setDraft((d) => ({ ...d, people: people.map((x, j) => (j === i ? { ...x, ...p } : x)) }));

  const save = () => {
    const clean: PlanData = { ...draft, people: people.filter((x) => x.name.trim() || x.tel.trim()) };
    if (hasContent(clean)) { writePref(KEY, clean); setPlan(clean); setStatus(UI.plan.saved); setEditing(false); }
    else { writePref(KEY, null); setPlan({}); setStatus(""); }
  };
  const clear = () => { writePref(KEY, null); setPlan({}); setDraft({}); setEditing(true); setStatus(UI.plan.cleared); };

  return (
    <section className="view plan">
      <Header title={UI.plan.title} subtitle={UI.plan.sub} onBack={onBack} />
      {editing ? (
        <>
          <p className="soft">{UI.plan.lead}</p>
          {UI.plan.sections.slice(0, 3).map(sectionField)}
          {/* Las personas van después de lo que ayuda y de los lugares, como en el plan original. */}
          <fieldset className="plan-field people">
            <legend>{UI.plan.people}</legend>
            {people.map((p, i) => (
              <div className="person" key={i}>
                <div className="box"><input {...field} autoCapitalize="words" aria-label={UI.plan.personName} placeholder={UI.plan.personName}
                  value={p.name} onChange={(e) => setPerson(i, { name: e.target.value })} /></div>
                <div className="box"><input {...field} type="tel" inputMode="tel" aria-label={UI.plan.personTel} placeholder={UI.plan.personTel}
                  value={p.tel} onChange={(e) => setPerson(i, { tel: e.target.value })} /></div>
                {people.length > 1 && (
                  <button className="link" onClick={() => setDraft((d) => ({ ...d, people: people.filter((_, j) => j !== i) }))}>{UI.plan.removePerson}</button>
                )}
              </div>
            ))}
            {people.length < 5 && (
              <button className="link" onClick={() => setDraft((d) => ({ ...d, people: [...people, { name: "", tel: "" }] }))}>{UI.plan.addPerson}</button>
            )}
          </fieldset>
          {UI.plan.sections.slice(3).map(sectionField)}
          <button className="main" onClick={save}>{UI.plan.save}</button>
          {hasContent(plan) && <button className="link" onClick={() => { setDraft(plan); setEditing(false); }}>{UI.apagar.hideAdjust}</button>}
        </>
      ) : (
        <>
          {UI.plan.sections.slice(0, 3).map(sectionRead)}
          {(plan.people ?? []).length > 0 && (
            <div className="plan-read">
              <h2>{UI.plan.people}</h2>
              <div className="lines">
                {plan.people!.map((p, i) => p.tel.trim() ? (
                  <a className="line" key={i} href={`tel:${p.tel.replace(/[^\d+]/g, "")}`} aria-label={`${UI.plan.call} ${p.name || p.tel}`}>
                    <span>{p.name}</span><b>{p.tel}</b>
                  </a>
                ) : <p key={i}>{p.name}</p>)}
              </div>
            </div>
          )}
          {UI.plan.sections.slice(3).map(sectionRead)}
          <button className="link" onClick={() => { setDraft(plan); setEditing(true); setStatus(""); }}>{UI.plan.change}</button>
        </>
      )}
      <p className="after fade-in" key={status} role="status">{status}</p>
      <div className="plan-read">
        <h2>{UI.plan.lines}</h2>
        <div className="lines">
          {HELP_LINES_AR.map((l) => (
            <a className="line" key={l.tel} href={`tel:${l.tel}`} aria-label={`${l.label}, ${l.detail}. ${UI.ayuda.call} ${l.number}`}>
              <span>{l.label}<br />{l.detail}</span><b>{l.number}</b>
            </a>
          ))}
        </div>
      </div>
      <p className="small">{UI.plan.privacy} {UI.plan.review}</p>
      {hasContent(plan) && <button className="link quiet-link" onClick={clear}>{UI.plan.clear}</button>}
    </section>
  );
}
