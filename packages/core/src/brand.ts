/**
 * Marca oficial de quieto, en un solo lugar para la web y la futura app.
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

/** La q de quieto, en un cuadro de 100 (baja hasta 102): la luz se recoge en la panza y el palo la ancla abajo. */
export const LOGO_Q_PATH =
  "M72.5 37 C72.5 51.6 60.9 63.4 46.5 63.4 C32.1 63.4 20.5 51.6 20.5 37 C20.5 22.4 32.1 10.6 46.5 10.6 C55.2 10.6 62.9 14.9 67.6 21.5 L67.6 21.5 C68.3 16 72.1 12.6 76.5 12.6 C81 12.6 84.5 16.4 84.5 21 L84.5 91 A11 11 0 0 1 62.5 91 L62.5 57 C66.9 51.8 72.5 45 72.5 37 Z";

/** Palabras que la marca usa para nombrarse. Siempre en minúsculas. */
export const NAME = "quieto";
