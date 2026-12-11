/** Identidad verbal de Bajar: frases cortas, verbos suaves, voseo, sin urgencia. */

export const TAGLINE = "no tenés que hacer nada";

export const ANCHORS: readonly string[] = [
  "Mirá a tu alrededor, aunque esté oscuro. Encontrá tres cosas que puedas ver.",
  "Escuchá. ¿Qué sonidos hay además de este?",
  "Sentí el apoyo de tu cuerpo: la cama, la silla, el piso.",
  "Notá la temperatura del aire sobre tu piel.",
  "Mové despacio los dedos de las manos y de los pies.",
  "Estás acá. Este momento, nada más.",
];
export const ANCHOR_INTERVAL_MS = 14000;

export const LOOK_QUESTIONS: readonly string[] = [
  "¿Qué es lo que más te pesa, tal como aparece en tu cabeza?",
  "¿Qué sabés de verdad, y qué estás imaginando?",
  "¿Qué le dirías a alguien que querés, si le pasara esto?",
];

export const AFTER_RELEASE: readonly string[] = [
  "Ya no está acá.",
  "Se fue. Respirá.",
  "Más liviano.",
  "Podés quedarte un rato.",
];

export const SESSION_END = "Pausa completa. Tomate un momento para notar cómo estás.";

/** Notas iniciales firmadas por la app, nunca presentadas como de personas reales. */
export const HOUSE_NOTES: readonly string[] = [
  "Nadie tiene que estar bien todo el tiempo.",
  "Si estás despierto a esta hora, no sos el único.",
  "Respirar ya cuenta como hacer algo.",
  "Lo que hoy pesa tanto no siempre va a pesar igual.",
];

export const NOTE_MAX_LENGTH = 160;

/** AGPL: quien usa Bajar puede ver y llevarse el código. */
export const SOURCE = { label: "Bajar es código abierto", url: "https://github.com/portilloaxel9/bajar" } as const;

/** Primera vez: invita a quedarse, muestra que hay otras almas y pregunta sin apurar. */
export const WELCOME = {
  stay: "Podés quedarte un rato.",
  breathe: "Probá respirar una vez conmigo.",
  sea: "Con el mar de fondo",
  start: "Empezar",
  skip: "Entrar directo",
  privacy: "Sin registro. Lo que escribís en Soltar no se guarda.",
  notAlone: "No estás solo.",
  ask: "¿Qué querés hacer ahora?",
  nothing: "Nada, por ahora",
  help: "Hablar con alguien",
  places: [
    { id: "apagar", name: "Apagar", line: "Respirar un rato, con sonido o en silencio." },
    { id: "soltar", name: "Soltar", line: "Escribir lo que te pesa y dejarlo ir. No se guarda." },
    { id: "compania", name: "Compañía", line: "Ver las otras luces y acompañarlas." },
  ],
} as const;

/**
 * Cuántas almas hay ahora, sin contarte a vos. Nunca inventa gente:
 * si no hay nadie (o no hay conexión), lo dice de otra forma.
 */
export function welcomeCompanyLabel(others: number): string {
  if (others <= 0) return "Otras personas también vienen acá cuando todo pesa.";
  if (others === 1) return "Hay otra alma acá, bajando con vos.";
  return `Hay ${others} almas acá, bajando con vos.`;
}

export function presenceLabel(count: number): string {
  if (count <= 1) return "Por ahora sos la única luz. Cuando alguien más entre, la vas a ver.";
  return `${count} personas bajando ahora, con vos.`;
}

export function breathingWithLabel(count: number): string {
  const others = count - 1;
  if (others <= 0) return "";
  return `Respirando junto a ${others} ${others === 1 ? "persona" : "personas"} más`;
}
