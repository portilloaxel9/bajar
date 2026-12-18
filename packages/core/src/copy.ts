/** Identidad verbal de quieto: frases cortas, verbos suaves, voseo, sin urgencia. */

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

/**
 * Dormir: pocas frases, lentas, y después solo el sonido. No hace falta leerlas: la pantalla se apaga casi entera.
 * Nada de "dormite": alcanza con descansar.
 */
export const SLEEP_LINES: readonly string[] = [
  "Dejá el teléfono cerca. El sonido sigue.",
  "Aflojá la mandíbula. Y los hombros.",
  "Sentí cómo la cama te sostiene.",
  "No hace falta dormirse. Alcanza con descansar.",
  "Si aparece un pensamiento, dejalo pasar, como una ola.",
  "Soltá el aire más largo de lo que lo tomás.",
  "Acá no hay nada que hacer.",
];
export const SLEEP_INTERVAL_MS = 30000;

export const LOOK_QUESTIONS: readonly string[] = [
  "¿Qué es lo que más te pesa, tal como aparece en tu cabeza?",
  "¿Qué sabés de verdad, y qué estás imaginando?",
  "¿Qué le dirías a alguien que querés, si le pasara esto?",
];

/** Después de soltar: lo que se soltó no se guarda, pero no prometemos que el peso se haya ido. */
export const AFTER_RELEASE: readonly string[] = [
  "Ya no está en la pantalla. Respirá.",
  "Lo dejaste salir un rato.",
  "Podés quedarte un rato.",
  "No hace falta que se vaya todo de una vez.",
];
/** Tenue, después de soltar: por si lo que se soltó era muy pesado. */
export const AFTER_RELEASE_HELP = "Si todavía pesa mucho, la Ayuda está acá.";

export const SESSION_END = "Pausa completa. Tomate un momento para notar cómo estás.";

/** Notas iniciales firmadas por la app ("de quieto"), nunca presentadas como de personas reales.
 *  Escritas como las escribiría alguien: en minúscula, sin frases de póster. */
export const HOUSE_NOTES: readonly string[] = [
  "no hace falta estar bien todo el tiempo. en serio",
  "si no podés dormir, quedate un rato acá tranqui. no hay apuro",
  "respirar ya es hacer algo, aunque no parezca",
  "lo de hoy pesa mucho, ya sé. no siempre va a pesar igual",
];

export const NOTE_MAX_LENGTH = 160;

/** El acceso a la Ayuda: siempre está, pero discreto (sin botón, sin ícono). */
export const HELP_LINK = "Pedir ayuda profesional";

/** AGPL: quien usa quieto puede ver y llevarse el código. */
export const SOURCE = { label: "quieto es código abierto", short: "Código abierto", url: "https://github.com/portilloaxel9/quieto" } as const;

export const LEGAL_LINKS = { consent: "Al entrar aceptás los", and: "y la", terms: "Términos", privacy: "Privacidad", readTerms: "Leer los Términos", readPrivacy: "Leer la Privacidad" } as const;

/** Primera vez: invita a quedarse, muestra que hay otras almas y pregunta sin apurar. */
/** Bienvenida: casi sin palabras. Lo que calma son las almas, no el texto. */
export const WELCOME = {
  feel: "A veces todo pesa un poco más.",
  feelSoft: "Y está bien que pase.",
  made: "Por eso existe este lugar.",
  madeSoft: "Para bajar un rato, sin tener que hacer nada.",
  /** Lo que se puede hacer, contado con una animación cada uno. */
  scenes: [
    { id: "apagar", name: "Descansar", line: "Acostate. Dejá que el mar respire con vos." },
    { id: "soltar", name: "Soltar", line: "Escribí lo que te pesa y miralo irse. Nadie lo lee." },
    { id: "compania", name: "Compañía", line: "Luces que te acompañan, sin nombres ni chat." },
  ],
  /** Lo que se escribe y se suelta en la escena de Soltar (ilustración, no se guarda nada). */
  released: ["no paro de pensar", "no puedo dormir", "todo me pesa"],
  next: "Seguir",
  /** Neutro y siempre cierto: las almas de verdad (o ninguna) las cuenta welcomeCompanyLabel. */
  notAlone: "Este lugar es para vos.",
  google: "Continuar con Google",
  googleFailed: "No se pudo ahora. Probá de nuevo en un momento.",
  /** solo en desarrollo, sin backend */
  enterDev: "Entrar sin cuenta",
  skip: "Saltear",
  sea: "Mar de fondo",
  help: HELP_LINK,
} as const;
export const WELCOME_TIMING = {
  selfAppears: 800,
  feel: 2000,
  made: 6500,
  /** la primera escena, después de las dos frases */
  scenes: 11500,
  /** cuánto se deja ver cada escena antes de ofrecer "Seguir" */
  sceneSettle: 3600,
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
  apagar: { title: "Descansar", sub: "Respirá. Todo baja.", hint: "Si respirar te incomoda, probá Anclar.", start: "Empezar", adjust: "Ajustar", hideAdjust: "Listo", vibe: "Vibración", voice: "Voz", nowSub: "Estoy acá. Respirá conmigo.", modes: { respirar: "Respirar", anclar: "Anclar", dormir: "Dormir" }, sleepSub: "Podés bloquear el teléfono. El sonido sigue.", sleepHint: "Tocá la pantalla para ver los controles.", sleepStart: "Para dormir" },
  ahora: { button: "Necesito bajar ahora" },
  soltar: { title: "Soltar", sub: "Escribí lo que te pesa.", placeholder: "Acá podés soltarlo…", privacy: "No se guarda.", hold: "Mantené apretado para soltarlo.", label: "Lo que te pesa" },
  compania: {
    title: "Compañía",
    /** Siempre cierto, haya personas o solo luces de quieto (nunca decimos que hay alguien si no lo hay). */
    sub: "Luces que te acompañan, sin nombres.",
    tap: "Tocá una luz para acompañarla.",
    accompanied: "Alguien te está acompañando",
    giveBack: "Devolver la luz",
    givenBack: "Le devolviste la luz",
    returned: "Te devolvieron la luz",
    offline: "Las luces en vivo no están disponibles ahora.",
    notePlaceholder: "Una nota anónima para alguien…",
    noteInfo: "Anónima. La leemos antes de que llegue a alguien.",
    noteLabel: "Nota anónima",
    same: "Alguien que pasa por lo mismo te acompaña",
    house: "Algunas luces son de quieto, para que nunca esté vacío.",
    houseLabel: "Una luz de quieto",
    onlyHouse: "Por ahora no hay otras personas. Te acompañan las luces de quieto.",
    houseCame: "Una luz de quieto te acompaña",
    houseBack: "Una luz de quieto te devolvió la luz",
    sent: "Le mandaste compañía",
  },
  /** Cartas: conversaciones lentas entre dos luces que aceptaron. Sin nombres, sin "escribiendo", sin visto. */
  cartas: {
    title: "Cartas",
    sub: "Sin apuro. Cada carta llega en un rato.",
    section: "Cartas",
    sectionNote: "Para escribirse con otra luz, sin nombres y sin apuro.",
    write: "Escribirle",
    writeHint: "Podés invitar a esta luz a escribirse.",
    invited: "Le llegó tu invitación. Si acepta, aparece acá.",
    incoming: "Una luz quiere escribirse con vos",
    accept: "Aceptar",
    decline: "Ahora no",
    declined: "Está bien. No le avisamos nada más.",
    waitingInvite: "Esperando que acepte",
    yourTurn: "Te escribió",
    theirTurn: "Le escribiste",
    noneYet: "Todavía nadie escribió",
    closed: "Terminó",
    placeholder: "Escribile algo, sin apuro…",
    label: "Tu carta",
    send: "Enviar",
    sentNote: "Llega en un rato. No hace falta esperar acá.",
    waitNote: "Ya le escribiste. Cuando conteste, podés seguir.",
    empty: "Todavía no hay cartas. Cualquiera de las dos puede escribir primero.",
    mine: "vos",
    theirs: "la otra luz",
    end: "Terminar la conversación",
    endConfirm: "¿Terminar? Ninguna de las dos va a poder escribir más acá.",
    ended: "Esta conversación terminó. Gracias por estar.",
    block: "Bloquear",
    blockConfirm: "¿Bloquear? La conversación termina y esa luz no va a poder volver a escribirte.",
    blocked: "Listo. Esa luz ya no puede escribirte.",
    report: "Reportar",
    reported: "Gracias. Lo revisamos.",
    rules: "Sin datos personales, sin insultos ni nada que lastime. Si algo no está bien, podés bloquear o reportar.",
    unavailable: "Las cartas no están disponibles ahora.",
    cancel: "Mejor no",
    someone: "Una luz",
    pactTitle: "Antes de escribirse",
    pactLines: [
      "Las cartas son para acompañarse, sin apuro. Acompañan, pero no reemplazan a un profesional.",
      "Nada de datos personales: ni nombres, ni teléfonos, ni redes.",
      "Nada que lastime: ni insultos, ni presión, ni nada sexual.",
      "Si algo no está bien, podés terminar, bloquear o reportar cuando quieras.",
      "quieto no lee las cartas, salvo las que alguien reporta.",
    ],
    pactAge: "Tengo 18 años o más y acepto estas reglas.",
    pactOk: "Aceptar",
    reportWhy: "¿Qué pasa con esta carta?",
    reasons: {
      hurts: "Me hace mal o me presiona",
      self_harm: "Habla de hacerse daño",
      minor: "Parece de alguien menor de edad",
      other: "Otra cosa",
    },
    reportedMinor: "Gracias. La conversación terminó y lo revisamos.",
    reportedSelfHarm: "Gracias. Lo revisamos primero, pero no en el momento: si hay peligro ahora, llamá al 911. Abajo tenés cómo acompañar.",
    worry: "¿Te preocupa algo de lo que te escribieron?",
    worryLines: [
      "No tenés que resolverlo. Con estar alcanza.",
      "Si habla de hacerse daño, podés escribirle que hay ayuda, y pasarle el 0800 345 1435 o el 135.",
      "Nadie de quieto lee las cartas en el momento: si sentís que corre peligro ahora, llamá vos al 911.",
      "Y cuidate: podés terminar la conversación cuando quieras.",
    ],
    worryHelp: "Ver las líneas de ayuda",
    notify: "Avisarme cuando me llega una carta",
    notifyHint: "Un solo aviso, sin el texto de la carta. Lo podés apagar cuando quieras.",
    notifyOn: "Listo. Te avisamos cuando te llegue una carta.",
    notifyOff: "Listo. No te avisamos más.",
  },
  plan: {
    title: "Mi plan",
    sub: "Para cuando todo pesa.",
    entry: "Mi plan para cuando todo pesa",
    lead: "Armalo en un momento tranquilo. Cuando cueste pensar, va a estar acá.",
    empty: "Todavía no armaste tu plan.",
    privacy: "Queda solo en este dispositivo. No se envía a ningún lado.",
    edit: "Armar mi plan",
    change: "Cambiar",
    save: "Guardar",
    saved: "Guardado en este dispositivo.",
    clear: "Borrar mi plan",
    cleared: "Tu plan se borró.",
    lines: "Y si hace falta, estas líneas atienden siempre:",
    people: "A quién puedo pedirle ayuda",
    personName: "Nombre",
    personTel: "Teléfono",
    addPerson: "Sumar a alguien",
    removePerson: "Sacar",
    call: "Llamar a",
    review: "Este plan no reemplaza la ayuda de un profesional. Si podés, armalo con alguien de confianza.",
    sections: [
      { id: "senales", title: "Señales de que se viene", placeholder: "Por ejemplo: no duermo, me encierro, todo me cuesta…" },
      { id: "ayuda", title: "Lo que me ayuda a bajar", placeholder: "Una ducha, salir a caminar, respirar en quieto…" },
      { id: "lugares", title: "Personas y lugares que me hacen bien", placeholder: "Una plaza, la casa de alguien, un café…" },
      { id: "seguro", title: "Lo que puedo alejar de mí por un rato", placeholder: "Por ejemplo: dejarle algo a alguien de confianza…" },
      { id: "razones", title: "Mis razones para seguir", placeholder: "Lo que quiero, lo que me espera, quién me quiere…" },
    ],
  },
  ayuda: {
    call: "Llamar al",
    title: "Ayuda",
    sub: "Personas reales, para escucharte.",
    body: "No tenés que atravesarlo sin nadie. No hace falta una emergencia para llamar.",
    foot: "Pedir ayuda también es cuidarte.",
  },
  conCuenta: {
    sub: "Con tu cuenta.",
    without: "Sin cuenta podés seguir usando Descansar, Soltar y Ayuda.",
    compania: {
      title: "Compañía",
      body: "Compañía es para personas reales. Para entrar, guardá tu luz con Google: nadie va a ver tu nombre ni tu mail.",
    },
    contar: {
      title: "Personalizar",
      body: "Para que quieto te acompañe con lo que te está pasando, guardá tu luz con Google. Así lo que elijas te sigue a cualquier dispositivo.",
    },
  },
  cuenta: {
    title: "Tu luz",
    sub: "Guardarla es opcional.",
    linked: "Tu luz está guardada. Podés entrar desde otro dispositivo.",
    unlinked: "Ya estás adentro, sin cuenta. Si querés usar quieto en otro dispositivo, podés guardar tu luz.",
    privacy: "Nunca mostramos tu mail a nadie.",
    situation: "Lo que te está pasando",
  },
  contar: {
    screen: "Personalizar",
    screenSub: "Para que quieto te acompañe mejor.",
    entryShort: "Personalizar",
    title: "¿Qué te está pasando?",
    sub: "Si querés contarlo. No hace falta.",
    lead: "Elegí hasta tres. Así quieto te acompaña con frases y notas pensadas para eso.",
    harm: "Pienso en hacerme daño",
    harmNote: "Eso no se guarda: te llevamos con personas que pueden escucharte ahora.",
    save: "Guardar",
    saved: "Guardado. quieto te va a acompañar con esto en mente.",
    clear: "Borrar lo que conté",
    cleared: "Listo, se borró.",
    privacy: "Se guarda en tu luz, para que lo veas en otros dispositivos. Nadie más lo ve, ni siquiera quienes moderan, y lo podés borrar cuando quieras.",
    privacyLocal: "Por ahora queda solo en este dispositivo. Nadie más lo ve, y lo podés borrar cuando quieras.",
    entry: "¿Qué te está pasando?",
    entrySet: "Te acompaño con: ",
    notePick: "Para alguien que pasa por…",
    noteAny: "Para cualquiera",
    share: "Que quien pasa por lo mismo sepa que vos también",
    shareNote: "Si acompañás a alguien que pasa por lo mismo, va a saberlo. No le mostramos qué es ni quién sos.",
  },
} as const;
