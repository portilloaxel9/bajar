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
  /** texto secundario (4,5:1 sobre Noche y Refugio) */
  tenue: "#8D93A6",
  /** pistas y notas, lo más tenue que se lee (4,5:1 sobre Noche) */
  sombra: "#7A8093",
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
  /** cada pantalla entra aclarándose desde un desenfoque */
  viewInMs: 700,
  /** la b se enciende despacio */
  logoInMs: 2400,
  /** respiración: 4 s + 6 s */
  breathMs: 10000,
  /** vagar de las almas, en segundos */
  wanderSeconds: [15, 29] as const,
} as const;

/** La b de bajar, en un cuadro de 100: un palo que baja y se curva en la panza, sin unión. */
export const LOGO_B_PATH =
  "M20 21.5 A11.5 11.5 0 0 1 43 21.5 L43 40 C47.5 37.2 52.3 35.6 57.5 35.6 C72.2 35.6 84 47.4 84 62.6 C84 77.2 72.4 89 57.6 89 C46.2 89 36.6 85.4 29.4 78.6 C23.2 72.8 20 65.6 20 57.4 Z";

/** Palabras que la marca usa para nombrarse. Siempre en minúsculas. */
export const NAME = "bajar";
