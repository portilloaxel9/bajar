import { breathAt, type BreathPhase } from "@quieto/core";

/** Vibración que marca la respiración. Solo donde el navegador la permite (Android). */
export const canVibrate = typeof navigator !== "undefined" && typeof navigator.vibrate === "function"
  && typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches; // en la compu no vibra nada

/** Un toque largo y suave al inhalar, dos cortos al exhalar. Sigue el reloj compartido. */
export function startBreathVibration(): () => void {
  if (!canVibrate) return () => {};
  let last: BreathPhase | null = null;
  const t = setInterval(() => {
    const { phase } = breathAt();
    if (phase === last) return;
    last = phase;
    try { navigator.vibrate(phase === "inhale" ? 60 : [25, 120, 25]); } catch { /* sin vibración */ }
  }, 100);
  return () => { clearInterval(t); try { navigator.vibrate(0); } catch { /* nada */ } };
}

/** Voz suave para las frases de Anclar, con la voz en español que tenga el dispositivo. */
export const canSpeak = typeof window !== "undefined" && "speechSynthesis" in window;

function spanishVoice(): SpeechSynthesisVoice | undefined {
  const voices = window.speechSynthesis.getVoices();
  return voices.find((v) => v.lang === "es-AR")
    ?? voices.find((v) => /^es-(419|US|MX|UY|CL|CO)/.test(v.lang))
    ?? voices.find((v) => v.lang.startsWith("es"));
}

export function speak(text: string, volume = 0.8) {
  if (!canSpeak || !text) return;
  const s = window.speechSynthesis;
  s.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const v = spanishVoice();
  if (v) u.voice = v;
  u.lang = v?.lang ?? "es-AR";
  u.rate = 0.82;
  u.pitch = 0.9;
  u.volume = volume;
  s.speak(u);
}

export function hush() {
  if (canSpeak) window.speechSynthesis.cancel();
}
