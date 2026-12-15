/**
 * Lluvia generada en el momento, sin archivos: un colchón de lluvia lejana, suave y
 * oscuro, con gotas que caen cerca a su propio ritmo. Cada gota es una burbujita que
 * resuena y se apaga enseguida, como cuando cae sobre un charco o una hoja.
 * Devuelve dos canales que se pueden repetir sin que se note el empalme.
 */
export function rainChannels(sampleRate: number, seconds = 24, seed = 7): [Float32Array<ArrayBuffer>, Float32Array<ArrayBuffer>] {
  let s = seed >>> 0;
  const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };

  const fade = Math.round(sampleRate * 1.5); // empalme suave del bucle
  const len = Math.round(sampleRate * seconds);
  const total = len + fade;
  const L = new Float32Array(total), R = new Float32Array(total);

  // Colchón: ruido rosado, sin graves que retumben y sin agudos que piquen.
  const lp = 1 - Math.exp(-2 * Math.PI * 3200 / sampleRate);
  const lp2 = 1 - Math.exp(-2 * Math.PI * 5200 / sampleRate);
  const hp = Math.exp(-2 * Math.PI * 420 / sampleRate);
  for (const [ch, ph] of [[L, 0], [R, 1.7]] as const) {
    let b0 = 0, b1 = 0, b2 = 0, a = 0, a2 = 0, hx = 0, hy = 0, gx = 0, gy = 0;
    for (let i = 0; i < total; i++) {
      const w = rnd() * 2 - 1;
      b0 = 0.99765 * b0 + w * 0.099046;
      b1 = 0.963 * b1 + w * 0.2965164;
      b2 = 0.57 * b2 + w * 1.0526913;
      const pink = (b0 + b1 + b2 + w * 0.1848) * 0.11;
      a += lp * (pink - a); a2 += lp2 * (a - a2);
      hy = hp * (hy + a2 - hx); hx = a2;
      gy = hp * (gy + hy - gx); gx = hy;
      // Ráfagas lentas: la lluvia sube y baja apenas, como el viento.
      const t = i / sampleRate;
      const gust = 0.8 + 0.12 * Math.sin(2 * Math.PI * t / 11 + ph) + 0.08 * Math.sin(2 * Math.PI * t / 4.3 + ph * 2);
      ch[i] = gy * 0.3 * gust;
    }
  }

  // Gotas cercanas: entre 25 y 40 por segundo, cada una con su tono, su peso y su lado.
  const drops = Math.round(seconds * 32);
  for (let n = 0; n < drops; n++) {
    const start = Math.floor(rnd() * len);
    const heavy = rnd() < 0.12;
    const f0 = heavy ? 700 + rnd() * 700 : 1300 * Math.pow(2.4, rnd()); // 1300 a 3100 Hz
    const tau = (heavy ? 0.012 : 0.004) + rnd() * 0.008;
    const amp = (heavy ? 0.3 : 0.11) * (0.35 + rnd() * 0.65) ** 2;
    const pan = rnd();
    const gl = Math.sqrt(1 - pan), gr = Math.sqrt(pan);
    const dur = Math.min(Math.round(tau * 6 * sampleRate), total - start);
    const rise = 0.6 + rnd() * 0.9; // la burbuja sube un poco de tono al cerrarse
    let phase = rnd() * Math.PI * 2;
    for (let k = 0; k < dur; k++) {
      const t = k / sampleRate;
      const env = Math.exp(-t / tau) * Math.min(1, k / (sampleRate * 0.0006));
      phase += 2 * Math.PI * f0 * (1 + rise * t / (tau * 6)) / sampleRate;
      const v = Math.sin(phase) * env * amp;
      L[start + k]! += v * gl;
      R[start + k]! += v * gr;
    }
  }

  // Empalme: la cola se funde con el comienzo para que el bucle no se note.
  for (let i = 0; i < fade; i++) {
    const g = i / fade;
    L[i] = L[i]! * g + L[len + i]! * (1 - g);
    R[i] = R[i]! * g + R[len + i]! * (1 - g);
  }
  // Mismo volumen percibido que el mar y el ruido marrón, con las gotas fuertes redondeadas.
  let sum = 0;
  for (let i = 0; i < len; i++) sum += L[i]! * L[i]! + R[i]! * R[i]!;
  const k = 0.12 / (Math.sqrt(sum / (2 * len)) || 1);
  for (let i = 0; i < len; i++) { L[i] = Math.tanh(L[i]! * k); R[i] = Math.tanh(R[i]! * k); }
  return [L.slice(0, len), R.slice(0, len)];
}
