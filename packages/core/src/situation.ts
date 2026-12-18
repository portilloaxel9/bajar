/**
 * Lo que le está pasando a la persona, si quiere contarlo.
 *
 * Solo temas de una lista cerrada: nunca texto libre, así se guarda lo mínimo.
 * Cada tema trae frases para Anclar, un disparador y preguntas para Soltar, y sirve para
 * acercar notas de Compañía escritas para quien pasa por algo parecido.
 * La voz es la de quieto: rioplatense, suave, nada clínico ni motivacional.
 */

export const TOPIC_IDS = ["separacion", "pareja", "duelo", "tristeza", "soledad", "ansiedad", "insomnio", "presion", "familia"] as const;
export type TopicId = (typeof TOPIC_IDS)[number];

/** Como mucho, tres temas a la vez: alcanza para acompañar sin convertirlo en un formulario. */
export const MAX_TOPICS = 3;

export interface Topic {
  id: TopicId;
  /** Cómo aparece en el formulario y al escribir una nota ("Para alguien que pasa por…"). */
  label: string;
  /** Frases para Anclar, que se mezclan con las de siempre. */
  anchors: readonly string[];
  /** Soltar: el disparador del campo y las tres preguntas de "Mirarlo antes de soltarlo". */
  soltar: { placeholder: string; questions: readonly [string, string, string] };
}

const KIND_QUESTION = "¿Qué le dirías a alguien que querés, si le pasara esto?";
const TRUE_QUESTION = "¿Qué sabés de verdad, y qué estás imaginando?";

export const TOPICS: readonly Topic[] = [
  {
    id: "separacion", label: "Una separación",
    anchors: ["Lo que terminó no borra lo que fuiste. Respirá: eso sigue acá.", "No tenés que entender todo hoy. Alcanza con este momento."],
    soltar: { placeholder: "Lo que más extraño es…", questions: ["¿Qué es lo que más te duele de lo que terminó?", TRUE_QUESTION, KIND_QUESTION] },
  },
  {
    id: "pareja", label: "Una crisis de pareja",
    anchors: ["No tenés que resolverlo ahora. Podés aflojar los hombros.", "Lo que sentís tiene sentido, aunque esté todo mezclado."],
    soltar: { placeholder: "Lo que no pude decir es…", questions: ["¿Qué necesitás y no estás diciendo?", "¿Qué parte de esto depende de vos, y cuál no?", KIND_QUESTION] },
  },
  {
    id: "duelo", label: "Una pérdida",
    anchors: ["Extrañar también es una forma de querer. Podés quedarte con eso un rato.", "No hace falta estar bien. Solo respirar, de a una vez."],
    soltar: { placeholder: "Lo que quisiera decirle es…", questions: ["¿Qué extrañás hoy, puntualmente?", "¿Qué te gustaría que supiera?", "¿Qué necesitás vos ahora?"] },
  },
  {
    id: "tristeza", label: "Tristeza",
    anchors: ["La tristeza no te pide nada. Podés dejarla estar un rato.", "Sentí el peso del cuerpo apoyado. No tenés que sostenerlo todo."],
    soltar: { placeholder: "Hoy me pesa…", questions: ["¿Qué es lo que más te pesa, tal como aparece en tu cabeza?", TRUE_QUESTION, KIND_QUESTION] },
  },
  {
    id: "soledad", label: "Soledad",
    anchors: ["Otras personas también pasan noches así. No es solo tuya.", "Apoyá una mano en el pecho. Eso también es compañía."],
    soltar: { placeholder: "Lo que me gustaría contarle a alguien es…", questions: ["¿Con quién te gustaría estar ahora?", "¿Qué te haría sentir un poco de compañía hoy?", KIND_QUESTION] },
  },
  {
    id: "ansiedad", label: "Ansiedad",
    anchors: ["Nombrá cinco cosas que ves. Despacio, una por una.", "Lo que imaginás no está pasando ahora. Ahora estás acá."],
    soltar: { placeholder: "Lo que no me deja en paz es…", questions: ["¿Qué es lo que más te preocupa, tal como aparece en tu cabeza?", TRUE_QUESTION, "¿Qué podés dejar para mañana?"] },
  },
  {
    id: "insomnio", label: "No puedo dormir",
    anchors: ["No hace falta dormirse. Alcanza con descansar los ojos.", "Aflojá la mandíbula, la frente y los hombros. De a uno."],
    soltar: { placeholder: "Lo que no me deja dormir es…", questions: ["¿Qué te da vueltas en la cabeza?", "¿Qué puede esperar hasta mañana?", KIND_QUESTION] },
  },
  {
    id: "presion", label: "Presión del trabajo o el estudio",
    anchors: ["Por ahora no hay nada que entregar. Solo este respiro.", "Lo pendiente puede esperar diez minutos."],
    soltar: { placeholder: "Lo que tengo encima es…", questions: ["¿Qué es lo más urgente de verdad?", "¿Qué podés soltar, o pedirle a alguien?", KIND_QUESTION] },
  },
  {
    id: "familia", label: "Algo con mi familia",
    anchors: ["Podés querer y sentir cansancio al mismo tiempo.", "Este rato es tuyo. Acá nadie te pide nada."],
    soltar: { placeholder: "Lo que me pasa con mi familia es…", questions: ["¿Qué esperabas que pasara?", "¿Qué parte de esto depende de vos?", "¿Qué necesitás vos ahora?"] },
  },
];

const BY_ID = new Map(TOPICS.map((t) => [t.id, t]));

export function isTopicId(x: unknown): x is TopicId {
  return typeof x === "string" && (TOPIC_IDS as readonly string[]).includes(x);
}

/** Limpia lo que venga de afuera: solo temas conocidos, sin repetir, como mucho tres. */
export function cleanTopics(xs: readonly unknown[] | null | undefined): TopicId[] {
  const out: TopicId[] = [];
  for (const x of xs ?? []) if (isTopicId(x) && !out.includes(x) && out.length < MAX_TOPICS) out.push(x);
  return out;
}

export function topicLabel(id: TopicId): string {
  return BY_ID.get(id)?.label ?? id;
}

/**
 * Frases de Anclar: las de cada tema intercaladas con las de siempre
 * (una del tema, una general), para que acompañe sin hablar solo de eso.
 */
export function anchorsFor(topics: readonly TopicId[], base: readonly string[]): string[] {
  const own = topics.flatMap((id) => BY_ID.get(id)?.anchors ?? []);
  if (!own.length) return [...base];
  const out: string[] = [];
  const n = Math.max(own.length, base.length);
  for (let i = 0; i < n; i++) {
    if (i < own.length) out.push(own[i]!);
    if (i < base.length) out.push(base[i]!);
  }
  return out;
}

/** Soltar a medida: el disparador y las preguntas del primer tema; si no hay, los de siempre. */
export function soltarFor(topics: readonly TopicId[], base: { placeholder: string; questions: readonly string[] }) {
  const t = topics.length ? BY_ID.get(topics[0]!) : undefined;
  return t ? { placeholder: t.soltar.placeholder, questions: [...t.soltar.questions] } : { placeholder: base.placeholder, questions: [...base.questions] };
}

/** Notas de Compañía: primero las escritas para alguno de sus temas, sin dejar de mostrar las demás. */
export function sortNotesFor<N extends { topic?: string | null }>(notes: readonly N[], topics: readonly TopicId[]): N[] {
  if (!topics.length) return [...notes];
  const mine = notes.filter((n) => n.topic && (topics as readonly string[]).includes(n.topic));
  const rest = notes.filter((n) => !mine.includes(n));
  return [...mine, ...rest];
}
