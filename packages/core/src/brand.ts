/**
 * Marca oficial de bajar, en un solo lugar para la web y la futura app.
 * La guía completa está en brand/README.md.
 */
export const COLORS = {
  /** fondo principal */
  noche: "#07080C",
  /** superficies y paneles */
  refugio: "#111522",
  /** bordes y capas */
  profundidad: "#252B3B",
  /** la luz: acentos y almas, como mucho el 5% de la pantalla */
  luz: "#A9B8FF",
  /** texto principal */
  niebla: "#C3C8D6",
  /** texto secundario */
  tenue: "#7A8093",
  /** lo que casi no se ve */
  sombra: "#4A5064",
} as const;

export const TYPE = {
  family: "Figtree",
  weights: { light: 300, regular: 400 },
  /** en px */
  size: { titulo: 20, frase: 19, cuerpo: 16, chico: 14, nota: 13 },
  lineHeight: 1.6,
} as const;

export const MOTION = {
  /** nada más rápido que esto para algo que entra o sale */
  fadeMs: 1200,
  /** respiración: 4 s + 6 s */
  breathMs: 10000,
  /** vagar de las almas, en segundos */
  wanderSeconds: [15, 29] as const,
} as const;

/** Palabras que la marca usa para nombrarse. Siempre en minúsculas. */
export const NAME = "bajar";
