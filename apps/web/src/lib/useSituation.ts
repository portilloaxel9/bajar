import { useCallback, useEffect, useState } from "react";
import { cleanTopics, type TopicId } from "@quieto/core";
import { supabase } from "./supabase";

const KEY = "quieto.situacion";

function readLocal(): TopicId[] {
  try { return cleanTopics(JSON.parse(localStorage.getItem(KEY) ?? "[]")); } catch { return []; }
}
function writeLocal(t: TopicId[]) {
  try { if (t.length) localStorage.setItem(KEY, JSON.stringify(t)); else localStorage.removeItem(KEY); } catch { /* sin almacenamiento */ }
}

/**
 * Lo que le está pasando a la persona, si lo contó.
 * Se guarda en su luz (tabla `situations`, que solo ella puede leer). Si eso no está disponible
 * (sin backend o sin la migración aplicada), queda en este dispositivo y la app lo dice.
 */
export function useSituation(userId: string | null) {
  const [topics, setTopics] = useState<TopicId[]>(readLocal);
  const [where, setWhere] = useState<"account" | "device">(supabase && userId ? "account" : "device");

  useEffect(() => {
    if (!supabase || !userId) { setWhere("device"); return; }
    let off = false;
    void supabase.from("situations").select("topics").eq("user_id", userId).maybeSingle().then(({ data, error }) => {
      if (off) return;
      if (error) { setWhere("device"); return; }
      setWhere("account");
      // Lo de la cuenta manda; si había algo solo en el dispositivo y la cuenta está vacía, se sube.
      const remote = cleanTopics(data?.topics);
      if (remote.length || data) { setTopics(remote); writeLocal([]); }
      else if (readLocal().length) void save(readLocal());
    });
    return () => { off = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [userId]);

  const save = useCallback(async (next: readonly string[]): Promise<boolean> => {
    const t = cleanTopics(next);
    setTopics(t);
    if (supabase && userId) {
      const { error } = t.length
        ? await supabase.from("situations").upsert({ user_id: userId, topics: t, updated_at: new Date().toISOString() })
        : await supabase.from("situations").delete().eq("user_id", userId);
      if (!error) { setWhere("account"); writeLocal([]); return true; }
    }
    setWhere("device"); writeLocal(t);
    return true;
  }, [userId]);

  const clear = useCallback(() => save([]), [save]);

  return { topics, where, save, clear };
}
