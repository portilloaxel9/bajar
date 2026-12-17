import { useId } from "react";
import { LOCKUP, LOGO_Q_PATH as Q_PATH, LOGO_WORD_PATH, syncDelaySeconds } from "@quieto/core";

/** Degradés y halo de la q. Cada uso lleva ids propios, así dos logos en pantalla no se pisan. */
function QDefs({ u }: { u: (n: string) => string }) {
  return (
    <defs>
      <linearGradient id={u("fill")} gradientUnits="userSpaceOnUse" x1="22" y1="10" x2="80" y2="90">
        <stop offset="0" stopColor="#9aa8f6" /><stop offset=".55" stopColor="#a9b8ff" /><stop offset="1" stopColor="#cfd7ff" />
      </linearGradient>
      <radialGradient id={u("light")} gradientUnits="userSpaceOnUse" cx="55" cy="47" r="27">
        <stop offset="0" stopColor="#fff" stopOpacity=".75" /><stop offset=".5" stopColor="#e6eaff" stopOpacity=".25" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
      </radialGradient>
      <filter id={u("glow")} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>
    </defs>
  );
}

/** La q: halo, cuerpo lleno de luz y brillo en la panza. (Sin el reflejo del palo: se veía como una costura.) */
function QShape({ u }: { u: (n: string) => string }) {
  return (
    <>
      <path className="q-halo" d={Q_PATH} fill="#a9b8ff" opacity=".45" filter={`url(#${u("glow")})`} />
      <path className="q-body" d={Q_PATH} fill={`url(#${u("fill")})`} />
      <path className="q-light" d={Q_PATH} fill={`url(#${u("light")})`} />
    </>
  );
}

const useIds = () => {
  const id = useId().replace(/:/g, "");
  return (n: string) => `${n}-${id}`;
};
const syncStyle = (animated: boolean) => (animated ? { ["--sync" as string]: `${syncDelaySeconds()}s` } : undefined);

/**
 * La q de la marca, sola (pantalla de carga, ícono).
 * `animated`: se enciende despacio y después respira con el reloj compartido (su brillo interno
 * y su halo laten en fase con el alma). Con movimiento reducido solo aparece.
 */
export function LogoQ({ size = 40, animated = false, label }: { size?: number; animated?: boolean; label?: string }) {
  const u = useIds();
  return (
    <svg className={"logo-q" + (animated ? " alive" : "")} width={size} height={size} viewBox="1 4 102 102"
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true} style={syncStyle(animated)}>
      <QDefs u={u} />
      <QShape u={u} />
    </svg>
  );
}

/**
 * El logo completo: la q de la marca hace de q de la palabra, así se lee "quieto" una sola vez.
 * `height` es el alto total (de la i al final del palo); la q respira igual que en LogoQ.
 */
export function Lockup({ height = 35, animated = false }: { height?: number; animated?: boolean }) {
  const u = useIds();
  const { q, word } = LOCKUP;
  return (
    <svg className={"logo-q lockup-q" + (animated ? " alive" : "")} height={height} width={(height * LOCKUP.width) / LOCKUP.height}
      viewBox={`0 0 ${LOCKUP.width} ${LOCKUP.height}`} role="img" aria-label="quieto" style={syncStyle(animated)}>
      <QDefs u={u} />
      <g transform={`translate(${q.x} ${q.y}) scale(${q.scale})`}><QShape u={u} /></g>
      <path fill="#a9b8ff" transform={`translate(${word.x} ${word.y})`} d={LOGO_WORD_PATH} />
    </svg>
  );
}
