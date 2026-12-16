/** Preferencias chicas que quedan solo en este dispositivo. Nunca se envían. */
export function readPref<T>(key: string, fallback: T): T {
  try { const v = localStorage.getItem(key); return v === null ? fallback : (JSON.parse(v) as T); } catch { return fallback; }
}
export function writePref(key: string, value: unknown) {
  try {
    if (value === null || value === undefined) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch { /* sin almacenamiento: no pasa nada */ }
}

/** "Que quien pasa por lo mismo sepa que vos también" (opcional, apagado por defecto). */
export const SHARE_KEY = "quieto.mismo";
