/**
 * Reloj de respiración compartido.
 * Todas las personas respiran con el mismo ciclo, anclado a la hora del sistema,
 * así las luces de Compañía y el alma de Descansar quedan sincronizadas sin servidor.
 */
export const INHALE_MS = 4000;
export const EXHALE_MS = 6000;
export const CYCLE_MS = INHALE_MS + EXHALE_MS;

export type BreathPhase = "inhale" | "exhale";

export interface BreathState {
  phase: BreathPhase;
  /** 0..1 dentro de la fase actual */
  progress: number;
  /** 0..1 dentro del ciclo completo */
  cycle: number;
}

export function breathAt(now: number = Date.now()): BreathState {
  const t = ((now % CYCLE_MS) + CYCLE_MS) % CYCLE_MS;
  if (t < INHALE_MS) return { phase: "inhale", progress: t / INHALE_MS, cycle: t / CYCLE_MS };
  return { phase: "exhale", progress: (t - INHALE_MS) / EXHALE_MS, cycle: t / CYCLE_MS };
}

/** Delay negativo (en segundos) para que una animación CSS de 10 s arranque en fase. */
export function syncDelaySeconds(now: number = Date.now()): number {
  return -((((now % CYCLE_MS) + CYCLE_MS) % CYCLE_MS) / 1000);
}

export const BREATH_CUE: Record<BreathPhase, string> = {
  inhale: "Inhalá…",
  exhale: "Exhalá…",
};
