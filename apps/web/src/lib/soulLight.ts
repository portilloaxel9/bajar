/**
 * La luz del alma, dibujada en un canvas.
 *
 * Antes era un círculo difuminado con ciclos de CSS: se repetían y el halo tenía un borde visible.
 * Ahora cada parte de la luz se mueve con ruido suave (Perlin, de una dimensión): nunca repite
 * igual y nunca cambia de golpe. Las capas se suman (mezcla aditiva), como la luz real:
 * donde se superponen, brillan más.
 *
 *  - Halo: grande, muy tenue, sin borde (se apaga con una curva gaussiana).
 *  - Resplandor: tres nubes de luz que orbitan apenas alrededor del centro, cada una a su ritmo.
 *  - Núcleo: claro, chico, que vaga y titila.
 *
 * La respiración sigue el reloj compartido (breathAt) y entra y sale despacio: nada salta.
 */
import { breathAt } from "@bajar/core";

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
  const FALL = Array.from({ length: 33 }, (_, i) => { const o = i / 32; return [o, Math.exp(-4.6 * o * o)] as const; });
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
    ctx.fillRect(-r, -r, r * 2, r * 2);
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

    if (st.small) {
      // Luz chica: halo, una nube y núcleo. Encendida (te acompañan), crece y brilla más.
      const grow = (1 + 0.75 * glow) * (st.me ? 1.22 : 1);
      const sk = 0.14 * k * breathScale;
      blob(cx, cy, S * 0.46 * (0.8 + sk) * Math.min(1.08, grow), "140,156,255", (0.2 + 0.08 * k) * bright, ...shape(0, 0.07));
      blob(cx + drift * S * 0.04 * fbm(t * 0.13, seed + 40), cy + drift * S * 0.04 * fbm(t * 0.11, seed + 70),
        S * 0.24 * (1 + sk) * grow, "180,192,255", (0.34 + 0.1 * k) * bright, ...shape(1, 0.1));
      const cf = 0.84 + 0.16 * fbm(t * 1.2, seed + 91);
      blob(cx, cy, S * 0.12 * (1 + sk) * grow, "248,249,255", 0.78 * bright * cf, ...shape(2, 0.16));
      ctx.globalCompositeOperation = "source-over";
      return;
    }

    // Halo: grande y muy tenue, crece al inhalar. Termina bien adentro del lienzo: sin borde.
    const haloR = S * 0.44 * (0.86 + 0.05 * fbm(t * 0.11, seed + 5) + 0.1 * k * breathScale);
    blob(cx, cy, haloR, "140,156,255", (0.17 + 0.07 * k) * bright, ...shape(0, 0.05));

    // Resplandor: tres nubes que orbitan el centro a su ritmo (ninguna órbita se repite igual).
    for (let n = 0; n < 3; n++) {
      const sp = 0.05 + n * 0.023;
      const ox = drift * S * 0.05 * fbm(t * sp, seed + 40 + n * 9);
      const oy = drift * S * 0.05 * fbm(t * sp * 1.13, seed + 70 + n * 7);
      const r = S * (0.2 + 0.025 * fbm(t * 0.2, seed + n * 13) + 0.04 * k * breathScale) * (st.home ? 1.08 : 1);
      blob(cx + ox, cy + oy, r, n === 1 ? "190,200,255" : "160,176,255", (0.2 + 0.07 * k) * bright, ...shape(n + 1, 0.08 + n * 0.03));
    }

    // Núcleo: claro y difuso, nunca un disco: dos capas que vagan y titilan con su propio ruido.
    const coreFlick = 0.86 + 0.14 * fbm(t * 1.1, seed + 91);
    const kx = cx + drift * S * 0.018 * fbm(t * 0.16, seed + 101);
    const ky = cy + drift * S * 0.018 * fbm(t * 0.14, seed + 131);
    const coreR = S * (0.11 + 0.012 * fbm(t * 0.35, seed + 151) + 0.016 * k * breathScale) * (st.home ? 1.1 : 1);
    blob(kx, ky, coreR * 2.1, "205,214,255", 0.42 * bright * coreFlick, ...shape(5, 0.12));
    blob(kx, ky, coreR, "246,247,255", 0.62 * bright * coreFlick, ...shape(6, 0.17));
    ctx.globalCompositeOperation = "source-over";
  };

  // Sin pantalla a la vista, no se dibuja: cuida la batería.
  const io = new IntersectionObserver(([e]) => { onScreen = !!e?.isIntersecting; });
  io.observe(canvas);
  raf = requestAnimationFrame(frame);

  return () => { cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); };
}
