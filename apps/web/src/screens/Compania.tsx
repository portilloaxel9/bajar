import { useEffect, useRef, useState } from "react";
import { avisoDisable, avisoEnable, avisoOn, canNotify } from "../lib/aviso";
import { UI, NOTE_MAX_LENGTH, houseLights, isHouseLight, placeLights, presenceLabel, syncDelaySeconds, TOPICS, sortNotesFor, type TopicId } from "@quieto/core";
import { Header, Icon, MiniSoul } from "../components/ui";
import type { useCompania, Note } from "../lib/useCompania";
import type { useCartas, Conversacion } from "../lib/useCartas";

type C = ReturnType<typeof useCompania>;
type K = ReturnType<typeof useCartas>;
const T = UI.cartas;

export function Compania({ onBack, onHelp, topics = [], c, k, onCarta, toast, isModerator, litSelf, incoming, caller, onGiveBack, onHouseLight }: {
  onBack: () => void; onHelp: () => void; topics?: TopicId[]; c: C; toast: (t: string) => void; isModerator: boolean; litSelf: boolean; incoming: Note | null;
  /** Cartas: invitar a una luz a escribirse y abrir una conversación. */
  k: K; onCarta: (id: string) => void;
  /** La luz de quien te acaba de acompañar: tocarla le devuelve la luz. */
  caller: number | null; onGiveBack: (to: number) => void;
  /** Una luz de quieto te acompaña o te devuelve la luz: se enciende la tuya y se avisa qué fue. */
  onHouseLight: (text: string) => void;
}) {
  const [idx, setIdx] = useState(0);
  const [shown, setShown] = useState<Note | null>(null);
  const [visible, setVisible] = useState(true);
  const [arrive, setArrive] = useState(false);
  const [lit, setLit] = useState<number | null>(null);
  const [mine, setMine] = useState("");
  const [sent, setSent] = useState<string>(UI.compania.noteInfo);
  const [repLabel, setRepLabel] = useState("Reportar");
  // La luz que acabás de acompañar: por un rato, se la puede invitar a escribirse.
  const [writeTo, setWriteTo] = useState<number | null>(null);
  // El pacto se pide una sola vez, justo antes de invitar o aceptar; después sigue lo que se quería hacer.
  const [pactFor, setPactFor] = useState<null | (() => Promise<void> | void)>(null);
  const [pactAge, setPactAge] = useState(false);
  // Aviso de carta: apagado por defecto; solo se prende si la persona lo pide.
  const [aviso, setAviso] = useState(false);
  const [avisoBusy, setAvisoBusy] = useState(false);
  useEffect(() => { void avisoOn().then(setAviso); }, []);
  const toggleAviso = async () => {
    setAvisoBusy(true);
    if (aviso) { await avisoDisable(); setAviso(false); toast(T.notifyOff); }
    else { const m = await avisoEnable(); if (m) toast(m); else { setAviso(true); toast(T.notifyOn); } }
    setAvisoBusy(false);
  };
  const writeTimer = useRef(0);
  const card = useRef<HTMLDivElement>(null);
  const fly = useRef<HTMLDivElement>(null);
  const lastSent = useRef(0);
  // Las luces de quieto van y vienen solas; se recalculan cada medio minuto.
  const [clock, setClock] = useState(() => Date.now());
  useEffect(() => { const t = setInterval(() => setClock(Date.now()), 30000); return () => clearInterval(t); }, []);
  const house = houseLights(clock, c.others.length);
  const lights = placeLights([...c.seeds, ...house], c.mySeed);
  const people = lights.length - house.length; // los conteos son solo de personas

  // Las luces que se van no desaparecen de golpe: se apagan despacio en su lugar.
  const prevLights = useRef(lights);
  const [leaving, setLeaving] = useState<typeof lights>([]);
  const lightKey = lights.map((l) => l.seed).join(",");
  useEffect(() => {
    const now = new Set(lights.map((l) => l.seed));
    const gone = prevLights.current.filter((l) => !now.has(l.seed));
    prevLights.current = lights;
    if (!gone.length) return;
    setLeaving((x) => [...x.filter((g) => !now.has(g.seed)), ...gone]);
    const t = setTimeout(() => setLeaving((x) => x.filter((g) => !gone.includes(g))), 3200);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lightKey]);

  // Entre las luces de quieto también viaja compañía: una chispa lenta de una a otra, y la que la recibe se enciende.
  // Son luces de quieto acompañándose entre ellas (nunca se presentan como personas).
  const [spark, setSpark] = useState<{ key: number; x1: number; y1: number; x2: number; y2: number } | null>(null);
  const [glow, setGlow] = useState<number | null>(null);
  const lightsRef = useRef(lights);
  lightsRef.current = lights;
  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let t: number;
    const schedule = () => {
      t = window.setTimeout(() => {
        const hs = lightsRef.current.filter((l) => isHouseLight(l.seed));
        if (hs.length >= 2 && document.visibilityState === "visible") {
          const a = hs[Math.floor(Math.random() * hs.length)]!;
          const others = hs.filter((l) => l !== a);
          const b = others[Math.floor(Math.random() * others.length)]!;
          setSpark({ key: Date.now(), x1: 6 + a.x * 86, y1: 8 + a.y * 78, x2: 6 + b.x * 86, y2: 8 + b.y * 78 });
          window.setTimeout(() => { setSpark(null); setGlow(b.seed); window.setTimeout(() => setGlow(null), 2600); }, 2600);
        }
        schedule();
      }, 16000 + Math.random() * 26000);
    };
    t = window.setTimeout(schedule, 5000 + Math.random() * 6000);
    return () => clearTimeout(t);
  }, []);

  // De vez en cuando, una luz de quieto te acompaña (y dice que es de quieto).
  const houseRef = useRef(house);
  houseRef.current = house;
  useEffect(() => {
    let t: number;
    const schedule = () => {
      t = window.setTimeout(() => {
        const h = houseRef.current;
        if (h.length && document.visibilityState === "visible") {
          const seed = h[Math.floor(Math.random() * h.length)]!;
          setLit(seed); setTimeout(() => setLit(null), 2200);
          onHouseLight(UI.compania.houseCame);
        }
        schedule();
      }, 45000 + Math.random() * 75000);
    };
    t = window.setTimeout(() => schedule(), 8000 + Math.random() * 10000);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const delay = `${syncDelaySeconds()}s`;
  // Primero las notas escritas para quien pasa por lo mismo; después, todas las demás.
  const notes = sortNotesFor(c.notes, topics);
  const current = shown ?? notes[idx % notes.length]!;
  const [noteTopic, setNoteTopic] = useState<string>("");

  /** Una nota entra como luciérnaga desde un borde. */
  const land = (n: Note) => {
    setVisible(false);
    const f = fly.current, r = card.current?.getBoundingClientRect();
    if (!f || !r || matchMedia("(prefers-reduced-motion: reduce)").matches) { setTimeout(() => { setShown(n); setVisible(true); }, 500); return; }
    // Vuela como una luciérnaga: por una curva, con un vaivén que se calma al llegar.
    const fromLeft = Math.random() < 0.5;
    const x0 = fromLeft ? -20 : innerWidth + 20, y0 = innerHeight * (0.15 + Math.random() * 0.3);
    const x3 = r.left + r.width / 2, y3 = r.top + r.height / 2;
    const x1 = x0 + (x3 - x0) * 0.3 + (fromLeft ? 40 : -40), y1 = y0 - 60 - Math.random() * 60;
    const x2 = x3 + (fromLeft ? -60 : 60), y2 = y3 - 90 - Math.random() * 50;
    const bez = (a: number, b: number, c: number, d: number, t: number) =>
      (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * d;
    const phase = Math.random() * 6;
    const steps = 24;
    const frames = Array.from({ length: steps + 1 }, (_, k) => {
      const t = k / steps;
      const wob = Math.sin(t * 9 + phase) * 10 * (1 - t); // el vaivén se apaga al llegar
      return {
        transform: `translate(${bez(x0, x1, x2, x3, t) - 11}px, ${bez(y0, y1, y2, y3, t) - 11 + wob}px)`,
        opacity: t < 0.12 ? t / 0.12 : t > 0.9 ? (1 - t) / 0.1 : 1,
      };
    });
    const dur = 2600;
    f.animate(frames, { duration: dur, easing: "cubic-bezier(.45, .05, .35, 1)", fill: "forwards" });
    setTimeout(() => {
      setShown(n); setVisible(true); setArrive(true);
      setTimeout(() => setArrive(false), 1800);
    }, dur - 250);
  };

  useEffect(() => { if (incoming) land(incoming); }, [incoming]);

  // La nota que se ve se queda fija mientras se apaga; la nueva llega con la luciérnaga.
  const next = () => { setShown(current); const i = idx + 1; setIdx(i); land(notes[i % notes.length]!); };

  const tap = (seed: number) => {
    if (seed === c.mySeed) return toast("Esta es tu luz");
    if (Date.now() - lastSent.current < 4000) return toast("Ya le llegó tu compañía");
    lastSent.current = Date.now();
    if (seed === caller) { setLit(seed); setTimeout(() => setLit(null), 2200); return onGiveBack(seed); }
    if (isHouseLight(seed)) {
      // Una luz de quieto siempre te devuelve la luz, un ratito después.
      setLit(seed); setTimeout(() => setLit(null), 2200);
      toast(UI.compania.sent);
      setTimeout(() => onHouseLight(UI.compania.houseBack), 2500 + Math.random() * 2500);
      return;
    }
    c.sendPulse(seed);
    setLit(seed); setTimeout(() => setLit(null), 2200);
    toast("Le mandaste compañía a alguien");
    // Si esa luz tiene puerta (entró con Google y las cartas están listas), se la puede invitar a escribirse.
    if (k.ready && c.doors.has(seed)) {
      setWriteTo(seed); clearTimeout(writeTimer.current);
      writeTimer.current = window.setTimeout(() => setWriteTo(null), 12000);
    }
  };

  const invite = async () => {
    if (!k.pact) return setPactFor(() => invite);
    const seed = writeTo, door = seed === null ? undefined : c.doors.get(seed);
    setWriteTo(null);
    if (seed === null || !door) return;
    const m = await k.invite(door);
    if (m) return toast(m);
    c.nudgeInvite(seed);
    toast(T.invited);
  };
  const stateOf = (v: Conversacion) =>
    v.status === "closed" ? T.closed
      : v.status === "invited" ? T.waitingInvite
      : v.letters === 0 ? T.noneYet : v.my_turn ? T.yourTurn : T.theirTurn;

  const leave = async () => { const m = await c.leaveNote(mine, noteTopic || null); if (m) { setSent(m); if (m.startsWith("Gracias")) setMine(""); } };
  const report = async () => { setRepLabel(await c.report(current)); setTimeout(() => setRepLabel("Reportar"), 3000); };

  return (
    <section className="view">
      <Header title={UI.compania.title} subtitle={UI.compania.sub} onBack={onBack} onHelp={onHelp} />
      <div className="sky">
        {lights.map((l) => (
          <button key={l.seed}
            className={[l.isMe && "me", (lit === l.seed || glow === l.seed || l.seed === caller || (l.isMe && litSelf)) && "lit"].filter(Boolean).join(" ")}
            style={{ left: `${6 + l.x * 86}%`, top: `${8 + l.y * 78}%`, ["--d" as string]: `${l.wanderSeconds.toFixed(1)}s`, ["--o" as string]: `${l.wanderOffset.toFixed(1)}s`, ["--r" as string]: l.reverse ? "reverse" : "normal" }}
            aria-label={l.isMe ? "Tu luz" : l.seed === caller ? UI.compania.giveBack : isHouseLight(l.seed) ? UI.compania.houseLabel : "Acompañar esta luz"} onClick={() => tap(l.seed)}>
            <MiniSoul me={l.isMe} lit={lit === l.seed || glow === l.seed || l.seed === caller || (l.isMe && litSelf)} />
          </button>
        ))}
        {leaving.map((l) => (
          <span key={"g" + l.seed} className="leaving" aria-hidden="true"
            style={{ left: `${6 + l.x * 86}%`, top: `${8 + l.y * 78}%`, ["--d" as string]: `${l.wanderSeconds.toFixed(1)}s`, ["--o" as string]: `${l.wanderOffset.toFixed(1)}s`, ["--r" as string]: l.reverse ? "reverse" : "normal" }}>
            <MiniSoul />
          </span>
        ))}
        {spark && (
          <span key={spark.key} className="spark" aria-hidden="true"
            style={{ ["--x1" as string]: `${spark.x1}%`, ["--y1" as string]: `${spark.y1}%`, ["--x2" as string]: `${spark.x2}%`, ["--y2" as string]: `${spark.y2}%` }} />
        )}
      </div>
      <p className="pres">{!c.live ? UI.compania.offline : people <= 1 && house.length ? UI.compania.onlyHouse : presenceLabel(people)}</p>
      {lights.length > 1 && <p className="small">{UI.compania.tap}</p>}
      {house.length > 0 && <p className="small">{UI.compania.house}</p>}
      {writeTo !== null && (
        <div className="write-to fade-in">
          <p className="small">{T.writeHint}</p>
          <button className="ghost-btn" onClick={invite}>{T.write}</button>
        </div>
      )}
      {pactFor && (
        <div className="pacto fade-in" role="group" aria-labelledby="pacto-t">
          <h2 className="part" id="pacto-t">{T.pactTitle}</h2>
          <ul>{T.pactLines.map((l) => <li key={l}>{l}</li>)}</ul>
          <label className="check">
            <input type="checkbox" checked={pactAge} onChange={(e) => setPactAge(e.target.checked)} />
            <span>{T.pactAge}</span>
          </label>
          <div className="acts">
            <button disabled={!pactAge} onClick={async () => { const m = await k.acceptPact(); if (m) return toast(m); const go = pactFor; setPactFor(null); void go(); }}>{T.pactOk}</button>
            <button className="link quiet-link" onClick={() => setPactFor(null)}>{T.cancel}</button>
          </div>
        </div>
      )}
      {k.ready && (
        <div className="cartas-list">
          <h2 className="part">{T.section}</h2>
          {k.list.length === 0 && <p className="small">{T.sectionNote}</p>}
          {canNotify && (
            <label className="check notify">
              <input type="checkbox" checked={aviso} disabled={avisoBusy} onChange={toggleAviso} />
              <span>{T.notify}<small>{T.notifyHint}</small></span>
            </label>
          )}
          {k.list.map((v) => v.status === "invited" && v.invited_me ? (
            <div key={v.id} className="carta-row invite">
              <MiniSoul />
              <p>{T.incoming}</p>
              <div className="acts">
                <button onClick={() => { const go = async () => { const m = await k.answer(v.id, true); if (m) toast(m); else onCarta(v.id); }; if (k.pact) void go(); else setPactFor(() => go); }}>{T.accept}</button>
                <button className="link quiet-link" onClick={async () => { const m = await k.answer(v.id, false); toast(m || T.declined); }}>{T.decline}</button>
              </div>
            </div>
          ) : (
            <button key={v.id} className={"carta-row" + (v.status === "closed" ? " done" : "")} onClick={() => onCarta(v.id)}>
              <MiniSoul lit={v.status === "open" && v.my_turn && v.letters > 0} />
              <span>{T.someone}</span>
              <span className="state">{stateOf(v)}</span>
            </button>
          ))}
        </div>
      )}
      <div className={"card" + (arrive ? " arrive" : "")} ref={card}>
        <p className="note" aria-live="polite" style={{ opacity: visible ? 1 : 0 }}>{current.body}</p>
        <p className="from">{current.author === "alguien" ? "de alguien que también estuvo acá" : "de quieto"}</p>
        <div className="acts">
          <button onClick={next}>Otra nota</button>
          <button className="rep" onClick={report}>{repLabel}</button>
        </div>
      </div>
      <div className="leave">
        <textarea rows={1} aria-label={UI.compania.noteLabel} maxLength={NOTE_MAX_LENGTH} value={mine} onChange={(e) => setMine(e.target.value)} placeholder={UI.compania.notePlaceholder} />
        <button onClick={leave} aria-label="Enviar nota">{Icon.enviar}</button>
      </div>
      <select className="note-topic" aria-label={UI.contar.notePick} value={noteTopic} onChange={(e) => setNoteTopic(e.target.value)}>
        <option value="">{UI.contar.noteAny}</option>
        {TOPICS.map((t) => <option key={t.id} value={t.id}>{UI.contar.notePick} {t.label.toLowerCase()}</option>)}
      </select>
      <p className="small">{sent}</p>

      {isModerator && (
        <div className="mod">
          <h3>Notas por revisar</h3>
          {c.pending.length ? c.pending.map((p) => (
            <div className="mod-row" key={p.id}><p>{p.body}</p>
              <button onClick={() => c.approve(p.id)}>Aprobar</button>
              <button onClick={() => c.discard(p.id)}>Descartar</button>
            </div>
          )) : <p className="pres">No hay notas pendientes.</p>}
          <h3>Reportes</h3>
          {c.reports.length ? c.reports.map((r) => (
            <div className="mod-row" key={r.id}><p>{r.body}</p>
              <button onClick={() => c.removeNote(r)}>Quitar nota</button>
              <button onClick={() => c.ignoreReport(r.id)}>Ignorar</button>
            </div>
          )) : <p className="pres">No hay reportes.</p>}
          {k.ready && (<>
            <h3>Cartas reportadas</h3>
            {k.reported.length ? k.reported.map((r) => (
              <div className="mod-row" key={r.report_id}>{r.reason && r.reason !== "other" && <p className="small">{T.reasons[r.reason]}</p>}<p>{r.body}</p>
                <button onClick={() => k.resolve(r.report_id, true)}>Terminar esa conversación</button>
                <button onClick={() => k.resolve(r.report_id, false)}>Ignorar</button>
              </div>
            )) : <p className="pres">No hay cartas reportadas.</p>}
          </>)}
        </div>
      )}
      <div className="fly" ref={fly} aria-hidden="true" />
    </section>
  );
}
