/**
 * Términos y condiciones y política de privacidad: primera versión, en la voz de quieto.
 * Borrador de trabajo: falta la revisión de un abogado (ver el doc de términos).
 * Lo que va entre corchetes son datos que todavía faltan: completalos en LEGAL_CONTACT.
 */

export const LEGAL_VERSION = "2026-12-18";

/** Datos de quien ofrece quieto. Vacíos, la app muestra el texto entre corchetes. */
export const LEGAL_CONTACT = {
  owner: "Axel Portillo",
  mail: "portilloaxel9@gmail.com",
  minAge: 18,
};

const mail = () => LEGAL_CONTACT.mail || "[mail de contacto]";

export interface LegalSection {
  title: string;
  /** Párrafos. Un párrafo que empieza con "- " es un ítem de lista. */
  body: string[];
}

export interface LegalDoc {
  title: string;
  sub: string;
  sections: () => LegalSection[];
}

export const TERMS: LegalDoc = {
  title: "Términos",
  sub: `Versión del ${LEGAL_VERSION.split("-").reverse().join("/")}.`,
  sections: () => [
    {
      title: "Qué es quieto, y qué no es",
      body: [
        "quieto es un espacio para hacer una pausa: respirar, soltar lo que pesa y sentir que hay alguien más. Es gratis, no tiene publicidad y no te pide que vuelvas.",
        "quieto no es un servicio de salud. No da diagnósticos, tratamientos ni consejos médicos o psicológicos, y no reemplaza a un profesional. Las frases, las notas y el plan para cuando todo pesa acompañan; no curan.",
        "quieto no es un servicio de emergencias. Nadie de quieto mira lo que pasa en la app en tiempo real, ni puede llamarte o ir a buscarte. Si estás en peligro o pensás en hacerte daño, llamá ya:",
        "- 911 si estás en peligro ahora (Emergencias).",
        "- 135 desde CABA y el Gran Buenos Aires, gratis, o 0800 345 1435 desde todo el país (Centro de Asistencia al Suicida).",
        "Estas líneas están siempre en Ayuda, sin cuenta ni registro.",
      ],
    },
    {
      title: "Quién ofrece quieto",
      body: [`quieto lo ofrece ${LEGAL_CONTACT.owner}. Para cualquier consulta o pedido, escribí a ${mail()}.`],
    },
    {
      title: "Quién puede usarla",
      body: [
        `quieto es solo para personas de ${LEGAL_CONTACT.minAge} años o más. Si sos menor, no uses quieto: hablá con una persona adulta de confianza.`,
        "La Ayuda se puede abrir siempre, a cualquier edad y sin cuenta.",
      ],
    },
    {
      title: "Tu luz y tu cuenta",
      body: [
        "Para entrar, usás tu cuenta de Google. Mientras quieto está en prueba, también podés entrar sin cuenta para usar Descansar, Soltar y Ayuda: tu luz queda en ese dispositivo y, si borrás los datos del navegador, se pierde. Compañía y Personalizar son solo con cuenta, para que Compañía sea de personas reales.",
        "- Nadie ve tu nombre, tu mail ni tu foto. En Compañía sos una luz sin nombre.",
        `- Podés pedir que borremos tu cuenta y todo lo que guardaste cuando quieras, escribiendo a ${mail()}.`,
        "- Si usás quieto para dañar a otras personas, podemos cerrar tu luz.",
      ],
    },
    {
      title: "Compañía, notas y cartas",
      body: [
        "En Compañía ves las luces de otras personas conectadas y podés mandarles compañía. No hay nombres ni perfiles.",
        "Si acompañás a una luz, podés invitarla a escribirse. Solo si acepta, se abren las cartas: conversaciones lentas entre dos luces, sin nombres, sin \"escribiendo\" y sin visto. Cada carta llega en un rato, y hasta que la otra luz no contesta no se manda otra. Cualquiera de las dos puede terminar la conversación, bloquear a la otra luz o reportar una carta, en cualquier momento. Antes de la primera carta, cada persona confirma que tiene 18 años o más y acepta estas reglas. Si reportás que una carta parece de alguien menor de edad, la conversación termina en el momento.",
        "Para que Compañía nunca esté vacía, algunas luces son automáticas y las maneja quieto, no una persona. Cuando una de ellas te acompaña, el aviso dice \"Una luz de quieto…\". Nunca las contamos como personas.",
        "Podés dejar una nota corta para alguien. Antes de que llegue a otra persona, la lee alguien de quieto y decide si se publica. Se publica sin tu nombre.",
        "En las notas y en las cartas no se permite escribir:",
        "- nada que pueda empujar a alguien a hacerse daño, o que explique cómo hacerlo;",
        "- insultos, burlas, amenazas o acoso;",
        "- datos que identifiquen a alguien (nombres, teléfonos, direcciones, redes);",
        "- publicidad, links o pedidos de dinero;",
        "- contenido sexual o violento.",
        "Cualquier persona puede reportar una nota o una carta. Podemos rechazar o borrar una nota, terminar una conversación o cerrar una luz, si no cumple estas reglas.",
        "Al dejar una nota, nos das permiso para mostrarla a otras personas dentro de quieto, sin tu nombre y sin pagar nada por ella. Ese permiso termina si nos pedís que la borremos.",
      ],
    },
    {
      title: "Código abierto",
      body: [
        "El código de quieto es abierto, con licencia AGPL-3.0-or-later. Podés leerlo, copiarlo y cambiarlo según esa licencia. El nombre quieto, la q y la identidad visual no se incluyen: no los uses para que otra app parezca quieto.",
      ],
    },
    {
      title: "Lo que quieto puede y no puede prometer",
      body: [
        "Hacemos lo posible para que quieto funcione siempre, pero puede fallar, quedarse sin conexión o cambiar. Si un día quieto deja de estar, vas a poder seguir llamando a las líneas de Ayuda.",
        "Nada de estos términos limita los derechos que te da la ley argentina, en especial la Ley 24.240 de Defensa del Consumidor.",
      ],
    },
    {
      title: "Cambios",
      body: [
        "Si cambiamos algo importante, te lo vamos a avisar dentro de la app antes de que empiece a regir, con lo que cambió explicado en pocas palabras. Si no estás de acuerdo, podés dejar de usar quieto y pedir que borremos tus datos.",
      ],
    },
    {
      title: "Ley aplicable",
      body: ["Estos términos se rigen por las leyes de la República Argentina. Si hay un conflicto, podés reclamar ante los tribunales de tu domicilio."],
    },
  ],
};

export const PRIVACY: LegalDoc = {
  title: "Privacidad",
  sub: `Versión del ${LEGAL_VERSION.split("-").reverse().join("/")}.`,
  sections: () => [
    {
      title: "En pocas palabras",
      body: [
        `quieto guarda lo mínimo para funcionar, y lo más delicado no sale de tu teléfono. No vendemos datos, no hay publicidad y no usamos herramientas de seguimiento. El responsable de tus datos es ${LEGAL_CONTACT.owner} (${mail()}).`,
      ],
    },
    {
      title: "Lo que nunca sale de tu dispositivo",
      body: [
        "- Lo que escribís en Soltar. No se guarda ni se envía a ningún lado, tampoco a quieto.",
        "- Mi plan para cuando todo pesa, con los nombres y teléfonos que anotes.",
        "- Tus preferencias de Descansar (sonido, duración, vibración, voz).",
        "Si borrás los datos del navegador o desinstalás la app, esto se pierde y no lo podemos recuperar.",
      ],
    },
    {
      title: "Lo que se guarda en los servidores de quieto",
      body: [
        "- Tu cuenta de Google (un identificador y tu mail), para que puedas entrar desde otro dispositivo. Hasta que pidas borrarla.",
        "- Tu luz anónima, si entraste sin cuenta. Hasta que pidas borrarla.",
        "- Lo que elegiste en \"¿Qué te está pasando?\" (hasta 3 temas de una lista), para elegir frases y notas para vos. Hasta que lo borres desde Personalizar.",
        "- Una nota que dejaste, mientras espera moderación. Hasta 30 días.",
        "- Una nota publicada, sin tu nombre. Hasta que pidas borrarla o se quite por un reporte.",
        "- Cuándo dejaste notas, para cuidar el límite de 3 por día. 30 días.",
        "- Los reportes de notas, para revisarlas.",
        "- Tus cartas y las invitaciones a escribirse, mientras la conversación sigue y hasta 30 días después de que termine. Una invitación sin contestar se cierra a los 7 días. Nadie de quieto lee las cartas, salvo una carta que alguien reportó.",
        "- A quién bloqueaste, para que esa luz no pueda volver a escribirte. Hasta que pidas borrar tu cuenta.",
        "- Cuándo aceptaste las reglas de las cartas (y que tenés 18 años o más). Hasta que pidas borrar tu cuenta.",
        "- Si prendés \"Avisarme cuando me llega una carta\": la dirección que tu teléfono le da a quieto para mandarte ese aviso. El aviso nunca trae el texto ni quién te escribió. Hasta que lo apagues.",
        "Tu luz en Compañía y la compañía que mandás viajan en vivo y no se guardan. Si activás \"Que quien pasa por lo mismo sepa que vos también\", tus temas viajan con cada luz que mandás, sin tu nombre, y tampoco se guardan.",
      ],
    },
    {
      title: "Datos sensibles",
      body: [
        "Lo que elegís en \"¿Qué te está pasando?\" puede decir algo sobre tu salud. Por eso es opcional: nadie puede obligarte a dar datos sensibles, y quieto funciona igual si no elegís nada. Solo vos podés verlo; ni las personas que moderan tienen acceso.",
        "\"Pienso en hacerme daño\" nunca se guarda: te lleva directo a Ayuda.",
      ],
    },
    {
      title: "Dónde están los datos",
      body: [
        "Los datos se guardan en Supabase, en servidores de São Paulo (Brasil), y la app se sirve desde Cloudflare. Al usar quieto con cuenta, aceptás que tus datos se guarden ahí.",
      ],
    },
    {
      title: "Tus derechos",
      body: [
        `Podés pedir en cualquier momento ver qué datos tuyos tenemos, corregirlos o borrarlos, escribiendo a ${mail()}. Te respondemos en 10 días corridos para verlos y en 5 días hábiles para corregirlos o borrarlos, como manda la Ley 25.326.`,
        "Si creés que no respetamos tus datos, podés hacer una denuncia ante la Agencia de Acceso a la Información Pública (argentina.gob.ar/aaip), que es la autoridad de control de la Ley 25.326.",
      ],
    },
  ],
};
