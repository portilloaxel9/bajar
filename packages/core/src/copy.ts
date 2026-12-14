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
/** Bienvenida: casi sin palabras. Lo que calma son las almas, no el texto. */
export const WELCOME = {
  feel: "Todos sentimos ansiedad a veces.",
  made: "Creamos bajar para que puedas bajar un rato.",
  /** Lo que se puede hacer, contado con una animación cada uno. */
  scenes: [
    { id: "apagar", name: "Apagar", line: "Acostate y relajate con un sonido suave." },
    { id: "soltar", name: "Soltar", line: "Escribí lo que sentís y dejalo ir. No se guarda." },
    { id: "compania", name: "Compañía", line: "Personas que están pasando lo mismo, cerca tuyo. Sin nombres." },
  ],
  next: "Seguir",
  notAlone: "No estás solo.",
  google: "Continuar con Google",
  mail: "Con mi mail",
  mailPlaceholder: "tu mail",
  mailSend: "Enviar link",
  mailCheck: "Revisá el mail.",
  enter: "Entrar sin cuenta",
  enterNow: "Entrar",
  googleWhy: "Tu luz queda guardada. Nunca mostramos tu nombre.",
  googleFailed: "No se pudo ahora. Podés guardarla después en Tu luz.",
  skip: "Entrar directo",
  sea: "Mar de fondo",
  help: "Hablar con alguien",
} as const;
export const WELCOME_TIMING = {
  selfAppears: 800,
  feel: 2000,
  made: 6500,
  /** la primera escena, después de las dos frases */
  scenes: 11500,
  /** cuánto se deja ver cada escena antes de ofrecer "Seguir" */
  sceneSettle: 2500,
  /** entre una alma real y la siguiente */
  soulStagger: 1400,
  /** después de la última alma */
  enterAfter: 2000,
} as const;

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

/**
 * Textos de las pantallas. La marca no explica: acompaña.
 * Una idea por línea, y solo las líneas que hacen falta.
 */
export const UI = {
  apagar: { title: "Apagar", sub: "Respirá. Todo baja.", hint: "Si respirar te incomoda, probá Anclar." },
  soltar: { title: "Soltar", sub: "Escribí lo que te pesa.", placeholder: "Acá podés soltarlo…", privacy: "No se guarda." },
  compania: {
    title: "Compañía",
    sub: "Acá también hay alguien.",
    tap: "Tocá una luz para acompañarla.",
    offline: "Las luces en vivo no están disponibles ahora.",
    notePlaceholder: "Una nota anónima para alguien…",
    noteInfo: "Anónima. La leemos antes de que llegue a alguien.",
  },
  ayuda: {
    title: "Ayuda",
    sub: "Personas reales, para escucharte.",
    body: "No tenés que atravesarlo solo. No hace falta una emergencia para llamar.",
    foot: "Pedir ayuda también es cuidarte.",
  },
  cuenta: {
    title: "Tu luz",
    sub: "Guardarla es opcional.",
    linked: "Tu luz está guardada. Podés entrar desde otro dispositivo.",
    unlinked: "Ya estás adentro, sin cuenta. Si querés usar bajar en otro dispositivo, podés guardar tu luz.",
    privacy: "Nunca mostramos tu mail a nadie.",
  },
} as const;
