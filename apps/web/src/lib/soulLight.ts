/**
 * La luz del alma, dibujada en un canvas, con la estética de la b de la marca.
 *
 * Es un cuerpo de luz lavanda, lleno, con un brillo interno abajo a la derecha (como la panza de la b)
 * y un reflejo tenue arriba a la izquierda, rodeado de un resplandor y un halo sin borde.
 * Cada parte se mueve con ruido suave (Perlin, de una dimensión): nunca repite igual y nunca
 * cambia de golpe. La forma no es un círculo perfecto: se estira y gira apenas con el ruido.
 *
 * La respiración sigue el reloj compartido (breathAt) y entra y sale despacio: nada salta.
 */
import { breathAt } from "@quieto/core";

// ---- Ruido de una dimensión (gradiente de Perlin) ----
const PERM = new Uint8Array(512);
{
  const p = Array.from({ length: 256 }, (_, i) => i);
  let s = 1013;
  for (let i = 255; i > 0; i--) { s = (s * 16807) % 2147483647; const j = s % (i + 1); [p[i], p[j]] = [p[j]!, p[i]!]; }
  for (let i = 0; i < 512; i++) PERM[i] = p[i & 255]!;
}
const grad = (h: number, x: number) => ((h & 1) ? -1 : 1) * (1 + (h & 7)) / 8 * x * 2;
const fade = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);
function noise1(x: number) {
  const i = Math.floor(x), f = x - i;
  const a = grad(PERM[i & 255]!, f), b = grad(PERM[(i + 1) & 255]!, f - 1);
  return a + (b - a) * fade(f); // ≈ -1..1
}
/** Ruido fractal: varias octavas, para que el titileo tenga detalle sin nervio. */
function fbm(x: number, seed: number) {
  return noise1(x + seed) * 0.62 + noise1(x * 2.13 + seed * 1.7) * 0.27 + noise1(x * 4.37 + seed * 2.9) * 0.11;
}

/** Inhalar y exhalar como una curva suave (-1 exhalado, 1 inhalado). */
function breathK(now: number) {
  const b = breathAt(now);
  return b.phase === "inhale" ? -Math.cos(Math.PI * b.progress) : Math.cos(Math.PI * b.progress);
}

export interface SoulState {
  breathing: boolean; dim: boolean; lit: boolean; home: boolean;
  /** Luz chica (Compañía, Bienvenida): las mismas capas, más simples. `me` la hace un poco mayor. */
  small?: boolean; me?: boolean;
}

export function startSoul(canvas: HTMLCanvasElement, get: () => SoulState) {
  const ctx = canvas.getContext("2d");
  if (!ctx) return () => {};
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const seed = Math.random() * 100;
  // Valores que se acercan despacio a su objetivo (nunca saltan).
  let amp = get().breathing ? 1 : 0, glow = 0, dimV = get().dim ? 1 : 0;
  let last = performance.now(), raf = 0, onScreen = true, size = 0, dpr = 1;

  const resize = () => {
    const r = canvas.getBoundingClientRect();
    dpr = Math.min(2, window.devicePixelRatio || 1);
    size = Math.max(1, Math.min(r.width, r.height));
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
  };
  const ro = new ResizeObserver(resize);
  ro.observe(canvas);
  resize();

  /** Caída gaussiana muestreada: la luz se apaga sin dejar borde. */
  // 32 tramos: con menos, cada quiebre de la curva se ve como un aro (bandas de Mach).
  // El último tramo termina en 0 exacto: si queda en 1%, las esquinas del cuadrado que se pinta se ven como un recuadro.
  const FALL = Array.from({ length: 33 }, (_, i) => { const o = i / 32; return [o, i === 32 ? 0 : Math.exp(-4.6 * o * o)] as const; });
  /**
   * Una nube de luz sin borde. Nunca es un círculo perfecto: apenas ovalada (sx, sy) y girada (rot),
   * y esa forma cambia con el ruido.
   */
  const blob = (x: number, y: number, r: number, rgb: string, a: number, sx = 1, sy = 1, rot = 0) => {
    if (a <= 0.001 || r <= 0) return;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy);
    const g = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
    for (const [o, m] of FALL) g.addColorStop(o, `rgba(${rgb},${(a * m).toFixed(4)})`);
    ctx.fillStyle = g;
    // Un círculo, no un cuadrado: fuera del radio no se toca nada (antes se veían recuadros girados).
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };

  /** Un cuerpo de luz lleno: parejo por dentro y con un borde que se apaga suave, nunca duro. */
  // Lleno solo en el centro y después una caída gaussiana larga (del 28% al borde): así no se forma un aro.
  // Antes caía del 90% al 10% en un tercio del radio y se leía como un disco con borde.
  const BODY = Array.from({ length: 25 }, (_, i) => {
    const o = i / 24, d = Math.max(0, o - 0.28) / 0.72;
    return [o, i === 24 ? 0 : Math.exp(-3.9 * d * d)] as const;
  });
  const orb = (x: number, y: number, r: number, a: number, sx = 1, sy = 1, rot = 0) => {
    if (a <= 0.001 || r <= 0) return;
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot); ctx.scale(sx, sy);
    // El color cae en diagonal, como en la b: más profundo arriba a la izquierda, más claro abajo a la derecha.
    const g = ctx.createRadialGradient(r * 0.12, r * 0.14, 0, 0, 0, r);
    const tint = (o: number) => {
      const t = Math.min(1, o / 0.8);
      return [Math.round(214 - 58 * t), Math.round(222 - 50 * t), 255];
    };
    for (const [o, m] of BODY) { const [cr, cg, cb] = tint(o); g.addColorStop(o, `rgba(${cr},${cg},${cb},${(a * m).toFixed(4)})`); }
    ctx.fillStyle = g;
    // Un círculo, no un cuadrado: fuera del radio no se toca nada (antes se veían recuadros girados).
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  };

  const frame = (now: number) => {
    raf = requestAnimationFrame(frame);
    if (!onScreen || document.hidden) { last = now; return; }
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    const st = get();
    const still = reduced.matches;
    // Respiración, encendido y atenuado entran y salen con una constante de tiempo, sin saltos.
    amp += ((st.breathing ? 1 : 0) - amp) * (1 - Math.exp(-dt / 0.9));
    glow += ((st.lit ? 1 : 0) - glow) * (1 - Math.exp(-dt / (st.lit ? 0.35 : 1.1)));
    dimV += ((st.dim ? 1 : 0) - dimV) * (1 - Math.exp(-dt / 0.8));

    const t = now / 1000;
    const k = breathK(Date.now()) * amp;            // -1..1 respirando, 0 en reposo
    const flick = fbm(t * 0.55, seed);              // titileo lento, nunca igual
    const life = 0.9 + 0.1 * flick;                 // brillo de fondo
    const S = size, c = S / 2;
    const drift = still ? 0 : 1;
    // El centro vaga: ruido en x e y, con ritmos distintos.
    const cx = c + drift * S * 0.035 * fbm(t * 0.07, seed + 11);
    const cy = c + drift * S * 0.035 * fbm(t * 0.06, seed + 23);
    const breathScale = still ? 0 : 1;
    const bright = life * (1 - 0.45 * dimV) * (1 + 0.55 * glow) * (st.home ? 1.06 : 1);

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, S, S);
    ctx.globalCompositeOperation = "screen"; // suma luz sin saturar en un disco blanco

    // Forma: cada capa se estira y gira apenas con su propio ruido.
    const shape = (n: number, sp: number) => {
      const e = still ? 0 : 0.09 * fbm(t * sp, seed + 300 + n * 17);
      return [1 + e, 1 - e, still ? 0 : Math.PI * fbm(t * sp * 0.4, seed + 500 + n * 19)] as const;
    };

    const shapeOf = (n: number, sp: number) => shape(n, sp);
    const grow = st.small ? (1 + 0.7 * glow) * (st.me ? 1.22 : 1) : (st.home ? 1.08 : 1);
    const sk = (st.small ? 0.12 : 0.1) * k * breathScale;

    // Halo: grande y muy tenue, sin borde. Crece al inhalar.
    const haloR = S * (st.small ? 0.46 : 0.44) * (0.86 + 0.05 * fbm(t * 0.11, seed + 5) + sk) * (st.small ? Math.min(1.08, grow) : 1);
    blob(cx, cy, haloR, "140,156,255", (st.small ? 0.24 : 0.2) * (1 + 0.4 * k) * bright, ...shapeOf(0, 0.05));

    // Resplandor: la luz que el cuerpo derrama alrededor (como el halo de la b).
    const R = S * (st.small ? 0.15 : 0.19) * (1 + 0.04 * fbm(t * 0.3, seed + 151) + sk) * grow;
    blob(cx, cy, R * 1.9, "169,184,255", (0.3 + 0.08 * k) * bright, ...shapeOf(1, 0.09));

    // Cuerpo: lleno de luz lavanda, apenas ovalado y girando con el ruido.
    const [sx, sy, rot] = shapeOf(2, st.small ? 0.14 : 0.1);
    ctx.globalCompositeOperation = "source-over";
    orb(cx, cy, R * 1.28, Math.min(1, 0.92 * bright), sx, sy, rot); // más grande: el borde suave se come parte del tamaño

    // Brillo interno, abajo a la derecha (como la panza de la b): titila con su propio ruido.
    ctx.globalCompositeOperation = "screen";
    const coreFlick = 0.82 + 0.18 * fbm(t * 1.1, seed + 91);
    const hx = cx + R * (0.26 + 0.06 * fbm(t * 0.2, seed + 101)), hy = cy + R * (0.3 + 0.06 * fbm(t * 0.18, seed + 131));
    blob(hx, hy, R * 0.78, "255,255,255", 0.62 * bright * coreFlick, ...shapeOf(3, 0.15));
    // Reflejo apenas insinuado arriba a la izquierda: más fuerte, la luz se leía como una esfera sólida.
    blob(cx - R * 0.36, cy - R * 0.4, R * 0.6, "235,239,255", 0.07 * bright, ...shapeOf(4, 0.12));
    ctx.globalCompositeOperation = "source-over";
  };

  // Sin pantalla a la vista, no se dibuja: cuida la batería.
  const io = new IntersectionObserver(([e]) => { onScreen = !!e?.isIntersecting; });
  io.observe(canvas);
  raf = requestAnimationFrame(frame);

  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
}
