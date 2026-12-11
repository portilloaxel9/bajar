/**
 * Líneas de ayuda. Siempre visibles, nunca detrás de pagos ni registro.
 * Revisar con asesoramiento profesional local antes de publicar.
 */
export interface HelpLine {
  label: string;
  detail: string;
  number: string;
  tel: string;
}

export const HELP_LINES_AR: readonly HelpLine[] = [
  { label: "Centro de Asistencia al Suicida", detail: "CABA y GBA, gratis", number: "135", tel: "135" },
  { label: "Centro de Asistencia al Suicida", detail: "Todo el país", number: "0800 345 1435", tel: "08003451435" },
  { label: "Si estás en peligro ahora", detail: "Emergencias", number: "911", tel: "911" },
];
