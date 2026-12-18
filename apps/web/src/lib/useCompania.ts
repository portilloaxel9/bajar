import { useCallback, useEffect, useRef, useState } from "react";
import type { RealtimeChannel } from "@supabase/supabase-js";
import { HOUSE_NOTES, NOTE_MAX_LENGTH, isTopicId, newSeed } from "@quieto/core";
import { supabase } from "./supabase";
import { myDoor } from "./useCartas";

/** `author: "bajar"` es el valor guardado en la base para las notas de la casa (de cuando la app se llamaba bajar); en pantalla dice "de quieto". */
export interface Note { id: string; body: string; author: "bajar" | "alguien"; topic?: string | null; }
export interface Pending { id: string; body: string; }
export interface Report { id: string; note_id: string; body: string; }

/** Una semilla es un número entre 0 y 1 (ver newSeed). */
const isSeed = (s: unknown): s is number => typeof s === "number" && Number.isFinite(s) && s >= 0 && s < 1;
/** Tope de luces a dibujar, aunque el canal mande más. */
const MAX_LIGHTS = 80;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const houseNotes: Note[] = HOUSE_NOTES.map((body, i) => ({ id: `house-${i}`, body, author: "bajar" }));

/**
 * Presencia (luces), pulsos de compañía y notas que viajan, sobre Supabase Realtime.
 * Por broadcast solo viajan semillas e ids: el texto de una nota siempre se lee
 * de la tabla moderada, así nadie puede colar una nota sin revisión.
 */
export function useCompania(userId: string | null, isModerator: boolean) {
  const mySeed = useRef(newSeed()).current;
  const [seeds, setSeeds] = useState<number[]>([mySeed]);
  const [notes, setNotes] = useState<Note[]>(houseNotes);
  const [pending, setPending] = useState<Pending[]>([]);
  const [reports, setReports] = useState<Report[]>([]);
  const [live, setLive] = useState(false);
  // Puertas: semilla de cada luz → su puerta (id al azar para invitarla a escribirse). Nunca el id de la cuenta.
  const [doors, setDoors] = useState<Map<number, string>>(new Map());
  const door = useRef<string | null>(null);
  const channel = useRef<RealtimeChannel | null>(null);
  const handlers = useRef<{ onPulse?: (from: number | null, back: boolean, topics: string[]) => void; onNote?: (n: Note) => void; onInvite?: () => void }>({});
  // Temas que viajan con cada luz, solo si la persona eligió compartirlos ("que quien pasa por lo mismo sepa").
  const shared = useRef<string[]>([]);

  // Solo quien entró aparece como luz. Antes de entrar (en la Bienvenida) solo se mira.
  const userRef = useRef(userId);
  userRef.current = userId;

  // Luces y eventos en vivo: un solo canal durante toda la visita.
  useEffect(() => {
    if (!supabase) return;
    const client = supabase;
    const ch = client.channel("compania", { config: { presence: { key: String(mySeed) }, broadcast: { self: false } } });
    ch.on("presence", { event: "sync" }, () => {
      const state = ch.presenceState<{ seed: number; door?: string }>();
      // Lo que llega por el canal no se confía: semillas válidas, sin repetir y con un tope, así nadie llena el cielo.
      const all = [...new Set(Object.values(state).flat().map((p) => p.seed).filter(isSeed))].slice(0, MAX_LIGHTS);
      setSeeds(all.length ? all : [mySeed]);
      // Y puertas solo con forma de uuid.
      const map = new Map<number, string>();
      for (const p of Object.values(state).flat()) if (isSeed(p.seed) && typeof p.door === "string" && UUID.test(p.door)) map.set(p.seed, p.door);
      setDoors(map);
    });
    ch.on("broadcast", { event: "pulse" }, ({ payload }) => {
      if (!payload || payload.to !== mySeed) return;
      // Quien acompaña viaja solo como semilla: así se le puede devolver la luz, sin saber quién es.
      const from = isSeed(payload.from) && payload.from !== mySeed ? payload.from : null;
      // Lo que llega por el canal no se confía: solo temas de la lista cerrada.
      const topics = Array.isArray(payload.t) ? payload.t.filter(isTopicId).slice(0, 3) : [];
      handlers.current.onPulse?.(from, payload.back === true, topics);
    });
    // Alguien te invitó a escribirse: solo un aviso, la invitación se lee de la base.
    ch.on("broadcast", { event: "invite" }, ({ payload }) => {
      if (payload && payload.to === mySeed) handlers.current.onInvite?.();
    });
    ch.on("broadcast", { event: "note" }, async ({ payload }) => {
      // Solo un id con forma de uuid: el texto siempre sale de la tabla moderada.
      if (!payload || payload.to !== mySeed || typeof payload.id !== "string" || !UUID.test(payload.id) || !supabase) return;
      const { data } = await supabase.from("notes").select("id, body, author").eq("id", payload.id).maybeSingle();
      if (data) handlers.current.onNote?.(data as Note);
    });
    ch.subscribe(async (status) => {
      if (status === "SUBSCRIBED") { setLive(true); if (userRef.current) await ch.track(door.current ? { seed: mySeed, door: door.current } : { seed: mySeed }); }
      else if (status === "CLOSED" || status === "CHANNEL_ERROR" || status === "TIMED_OUT") setLive(false);
    });
    channel.current = ch;
    return () => { void client.removeChannel(ch); channel.current = null; setLive(false); };
  }, [mySeed]);

  // Al entrar, la luz propia aparece para las demás.
  // Con cuenta, la luz lleva su puerta, para que otra luz pueda invitarla a escribirse.
  useEffect(() => {
    if (!live || !userId) return;
    let off = false;
    void (async () => {
      door.current = await myDoor();
      if (!off) void channel.current?.track(door.current ? { seed: mySeed, door: door.current } : { seed: mySeed });
    })();
    return () => { off = true; };
  }, [live, userId, mySeed]);

  // Notas publicadas
  const loadNotes = useCallback(async () => {
    if (!supabase) return;
    // Con el tema, si la migración ya está aplicada; si no, como antes.
    const withTopic = await supabase.from("notes").select("id, body, author, topic").order("created_at", { ascending: false }).limit(200);
    const data: Note[] | null = withTopic.error
      ? ((await supabase.from("notes").select("id, body, author").order("created_at", { ascending: false }).limit(200)).data as Note[] | null)
      : (withTopic.data as Note[] | null);
    if (data?.length) setNotes([...data].sort(() => Math.random() - 0.5) as Note[]);
  }, []);
  useEffect(() => { void loadNotes(); }, [loadNotes]);

  // Moderación
  const loadQueue = useCallback(async () => {
    if (!supabase || !isModerator) return;
    const [p, r] = await Promise.all([
      supabase.from("pending_notes").select("id, body").order("created_at"),
      supabase.from("reports").select("id, note_id, notes(body)").order("created_at"),
    ]);
    setPending((p.data ?? []) as Pending[]);
    setReports(((r.data ?? []) as unknown as { id: string; note_id: string; notes: { body: string } | null }[])
      .map((x) => ({ id: x.id, note_id: x.note_id, body: x.notes?.body ?? "(nota)" })));
  }, [isModerator]);
  useEffect(() => { void loadQueue(); }, [loadQueue]);

  /** `back`: es una luz devuelta, y esa ya no se puede devolver (así no rebota sin fin). */
  const sendPulse = (to: number, back = false) => {
    const t = shared.current;
    void channel.current?.send({ type: "broadcast", event: "pulse", payload: t.length ? { to, from: mySeed, back, t } : { to, from: mySeed, back } });
  };

  /** `topic`: opcional, para alguien que pasa por algo puntual. La nota sigue siendo anónima. */
  const leaveNote = async (body: string, topic: string | null = null): Promise<string> => {
    const text = body.trim().slice(0, NOTE_MAX_LENGTH);
    if (!text) return "";
    if (!supabase || !userId) return "No se pudo enviar ahora. Probá más tarde.";
    let { error } = await supabase.from("pending_notes").insert(topic ? { body: text, topic } : { body: text });
    // Sin la migración aplicada todavía, la nota se manda igual, sin tema.
    if (error && topic && error.code !== "P0001") ({ error } = await supabase.from("pending_notes").insert({ body: text }));
    if (error) return error.code === "P0001" ? error.message : "No se pudo enviar ahora. Probá más tarde.";
    return "Gracias. La leemos antes de que le llegue a alguien.";
  };

  const report = async (note: Note): Promise<string> => {
    if (note.author === "bajar") return "Esta nota es de quieto";
    if (!supabase || !userId) return "No se pudo reportar";
    const { error } = await supabase.from("reports").insert({ note_id: note.id });
    return error && error.code !== "23505" ? "No se pudo reportar" : "Gracias, la revisamos";
  };

  const approve = async (id: string) => {
    if (!supabase) return;
    const { data } = await supabase.rpc("approve_note", { pending_id: id });
    await Promise.all([loadQueue(), loadNotes()]);
    // La nota recién aprobada viaja a una sola persona conectada.
    const others = seeds.filter((s) => s !== mySeed);
    const target = others[Math.floor(Math.random() * others.length)];
    if (data && target !== undefined) {
      void channel.current?.send({ type: "broadcast", event: "note", payload: { to: target, id: (data as Note).id } });
    }
  };
  const discard = async (id: string) => { await supabase?.from("pending_notes").delete().eq("id", id); void loadQueue(); };
  const removeNote = async (r: Report) => {
    await supabase?.from("notes").delete().eq("id", r.note_id);
    await Promise.all([loadQueue(), loadNotes()]);
  };
  const ignoreReport = async (id: string) => { await supabase?.from("reports").delete().eq("id", id); void loadQueue(); };

  /** Avisarle a una luz que la invitaste (la invitación ya quedó en la base). */
  const nudgeInvite = (to: number) => { void channel.current?.send({ type: "broadcast", event: "invite", payload: { to } }); };

  /** Las demás luces conectadas, sin contar la propia. */
  const others = seeds.filter((s) => s !== mySeed);

  return {
    mySeed, seeds, others, notes, live, pending, reports, doors,
    sendPulse, nudgeInvite, leaveNote, report, approve, discard, removeNote, ignoreReport,
    on: handlers.current,
    /** Temas que acompañan a cada luz que mandás (vacío: ninguno). */
    share: (topics: readonly string[]) => { shared.current = [...topics].slice(0, 3); },
  };
}

export async function checkModerator(userId: string | null): Promise<boolean> {
  if (!supabase || !userId) return false;
  const { data } = await supabase.from("moderators").select("user_id").eq("user_id", userId).maybeSingle();
  return !!data;
}
