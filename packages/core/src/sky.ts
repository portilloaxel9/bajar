/**
 * Ubica luces en el cielo de Compañía sin amontonarlas.
 * Cada persona publica una semilla al azar; se ordenan por semilla y se reparten
 * con la secuencia R2 (baja discrepancia), desplazada por la semilla propia.
 */
const R2_X = 0.7548776662466927;
const R2_Y = 0.5698402909980532;

export interface Light {
  seed: number;
  /** 0..1 */
  x: number;
  /** 0..1 */
  y: number;
  isMe: boolean;
  /** duración del vagar, en segundos */
  wanderSeconds: number;
  /** desfase del vagar, en segundos (negativo) */
  wanderOffset: number;
  reverse: boolean;
}

export function newSeed(): number {
  return Math.random();
}

export function placeLights(seeds: number[], mySeed: number, max = 40): Light[] {
  const unique = [...new Set(seeds.includes(mySeed) ? seeds : [...seeds, mySeed])].sort((a, b) => a - b).slice(0, max);
  const n = unique.length;
  return unique.map((seed, k) => {
    const x = n === 1 ? 0.5 : (mySeed + (k + 1) * R2_X) % 1;
    const y = n === 1 ? 0.5 : (mySeed * 0.5 + (k + 1) * R2_Y) % 1;
    const q = (seed * 9301 + k * 0.49297) % 1;
    return {
      seed,
      x,
      y,
      isMe: seed === mySeed,
      wanderSeconds: 15 + q * 14,
      wanderOffset: -q * 20,
      reverse: q > 0.5,
    };
  });
}

/**
 * Luces de quieto: para que Compañía nunca quede vacía.
 * Se ven y se mueven como las demás, pero nunca se presentan como personas:
 * cuando acompañan dicen que son de quieto, y no entran en ningún conteo de personas.
 * Van y vienen solas (cada una con su ritmo) y dejan lugar a medida que entra gente real.
 */
export const HOUSE_SEEDS = [0.0731, 0.2193, 0.3847, 0.5419, 0.6982, 0.8613, 0.1462, 0.4628, 0.6237, 0.9354] as const;

export function isHouseLight(seed: number): boolean {
  return (HOUSE_SEEDS as readonly number[]).includes(seed);
}

function hash(a: number, b: number): number {
  let h = (a * 374761393 + b * 668265263) | 0;
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return (h ^ (h >>> 16)) >>> 0;
}

/** Cuántas luces de quieto se ven ahora: completan hasta `want` luces además de la tuya. */
export function houseLights(now: number, realOthers: number, want = 6): number[] {
  const room = Math.max(0, want - realOthers);
  if (!room) return [];
  const minutes = now / 60000;
  const present = HOUSE_SEEDS.filter((_, i) => {
    const period = 5 + i * 2.3; // cada una con su ritmo, en minutos: así el cielo cambia seguido, sin saltos
    const slot = Math.floor((minutes + i * 13) / period);
    return hash(i + 1, slot) % 4 !== 0; // a veces se va un rato
  });
  // Siempre al menos una, para que nunca esté vacío.
  return (present.length ? present : [HOUSE_SEEDS[0]]).slice(0, room);
}
