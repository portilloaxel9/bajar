import { useCallback, useEffect, useState } from "react";
import { supabase } from "./supabase";

/** Una conversación vista desde adentro: nunca trae el id de la otra persona. */
export interface Conversacion {
  id: string;
  status: "invited" | "open" | "closed";
  /** La invitación te llegó a vos (y no la mandaste vos). */
  invited_me: boolean;
  created_at: string;
  last_at: string | null;
  /** Te toca escribir (la última carta que te llegó es de la otra luz, o todavía nadie escribió). */
  my_turn: boolean;
  letters: number;
}
export interface Carta { id: string; body: string; mine: boolean; created_at: string; arrived: boolean; }
export interface CartaReportada { report_id: string; letter_id: string; conversation_id: string; body: string; reason?: Motivo; }
/** Por qué se reporta una carta. "minor" además termina la conversación en el momento. */
export type Motivo = "hurts" | "minor" | "self_harm" | "other";

const PACT_KEY = "quieto.pacto";
const localPact = () => { try { return localStorage.getItem(PACT_KEY) === "1"; } catch { return false; } };

/** Errores con mensaje propio (los que arma la base, en la voz de quieto). */
const said = (e: { code?: string; message?: string } | null, fallback: string) =>
  e ? (e.code === "P0001" && e.message ? e.message : fallback) : "";

/**
 * Cartas: conversaciones lentas entre dos luces que aceptaron escribirse.
 * Todo pasa por funciones de la base (ver la migración de cartas): nadie ve el id de la otra persona.
 * Sin la migración aplicada, `ready` queda en false y la app no muestra nada de esto.
 */
export function useCartas(userId: string | null, isModerator: boolean) {
  const [ready, setReady] = useState(false);
  const [list, setList] = useState<Conversacion[]>([]);
  const [reported, setReported] = useState<CartaReportada[]>([]);
  // El pacto: 18 años o más y las reglas, antes de la primera carta. Vive en la cuenta; el dispositivo lo recuerda.
  const [pact, setPact] = useState(localPact);

  const load = useCallback(async () => {
    if (!supabase || !userId) { setReady(false); setList([]); return; }
    const { data, error } = await supabase.rpc("my_conversations");
    if (error) { setReady(false); return; }
    setReady(true);
    setList((data ?? []) as Conversacion[]);
    const p = await supabase.rpc("has_letter_pact");
    if (!p.error) setPact(p.data === true);
  }, [userId]);

  const loadReported = useCallback(async () => {
    if (!supabase || !isModerator) return;
    const { data, error } = await supabase.rpc("reported_letters");
    if (!error) setReported((data ?? []) as CartaReportada[]);
  }, [isModerator]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => { void loadReported(); }, [loadReported]);
  // Sin apuro: se mira de nuevo cada un minuto y medio, y al volver a la app.
  useEffect(() => {
    if (!userId) return;
    const t = setInterval(() => { if (document.visibilityState === "visible") void load(); }, 90000);
    const v = () => { if (document.visibilityState === "visible") void load(); };
    document.addEventListener("visibilitychange", v);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", v); };
  }, [userId, load]);

  /** Invitar a la luz que tiene esta puerta. Devuelve "" si salió bien, o el motivo. */
  const invite = async (door: string): Promise<string> => {
    if (!supabase) return "No se pudo ahora. Probá más tarde.";
    const { error } = await supabase.rpc("invite_to_write", { door });
    if (!error) void load();
    return said(error, "No se pudo invitar ahora. Probá más tarde.");
  };

  const answer = async (id: string, yes: boolean): Promise<string> => {
    if (!supabase) return "No se pudo ahora.";
    const { error } = await supabase.rpc("answer_invite", { conv: id, yes });
    void load();
    return said(error, "No se pudo ahora. Probá más tarde.");
  };

  const letters = async (id: string): Promise<Carta[]> => {
    if (!supabase) return [];
    const { data } = await supabase.rpc("conversation_letters", { conv: id });
    return (data ?? []) as Carta[];
  };

  const send = async (id: string, body: string): Promise<string> => {
    if (!supabase) return "No se pudo enviar ahora.";
    const { error } = await supabase.rpc("send_letter", { conv: id, body });
    void load();
    return said(error, "No se pudo enviar ahora. Probá más tarde.");
  };

  const close = async (id: string) => { await supabase?.rpc("close_conversation", { conv: id }); void load(); };
  const block = async (id: string) => { await supabase?.rpc("block_in_conversation", { conv: id }); void load(); };
  const report = async (letter: string, reason: Motivo = "other"): Promise<string> => {
    if (!supabase) return "No se pudo reportar ahora.";
    let { error } = await supabase.rpc("report_letter", { letter, reason });
    // Sin la migración de cuidado, la función todavía no recibe motivo.
    if (error && error.code === "PGRST202") ({ error } = await supabase.rpc("report_letter", { letter }));
    if (!error && reason === "minor") void load();
    return said(error, "No se pudo reportar ahora.");
  };

  const acceptPact = async (): Promise<string> => {
    if (!supabase) return "No se pudo ahora.";
    const { error } = await supabase.rpc("accept_letter_pact");
    // Sin la migración, alcanza con recordarlo en el dispositivo.
    if (error && error.code !== "PGRST202") return said(error, "No se pudo ahora. Probá más tarde.");
    try { localStorage.setItem(PACT_KEY, "1"); } catch { /* sin almacenamiento */ }
    setPact(true);
    return "";
  };

  const resolve = async (report: string, closeIt: boolean) => {
    await supabase?.rpc("resolve_letter_report", { report, close_it: closeIt });
    void loadReported();
  };

  return { ready, list, reported, pact, acceptPact, load, invite, answer, letters, send, close, block, report, resolve };
}

/** La puerta propia: el id al azar que viaja en Compañía para que otra luz pueda invitarte. */
export async function myDoor(): Promise<string | null> {
  if (!supabase) return null;
  const { data, error } = await supabase.rpc("my_door");
  return error || typeof data !== "string" ? null : data;
}
