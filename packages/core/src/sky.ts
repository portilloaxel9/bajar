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
