import { useId } from "react";
import { syncDelaySeconds } from "@bajar/core";

/** La forma de la b de bajar (en un cuadro de 100): un palo que baja y se curva en la panza, sin unión. */
export const B_PATH =
  "M20 21.5 A11.5 11.5 0 0 1 43 21.5 L43 40 C47.5 37.2 52.3 35.6 57.5 35.6 C72.2 35.6 84 47.4 84 62.6 C84 77.2 72.4 89 57.6 89 C46.2 89 36.6 85.4 29.4 78.6 C23.2 72.8 20 65.6 20 57.4 Z";

/**
 * La b de la marca, llena de luz lavanda.
 * `animated`: se enciende despacio y después respira con el reloj compartido (su brillo interno
 * y su halo laten en fase con el alma). Con movimiento reducido solo aparece.
 */
export function LogoB({ size = 40, animated = false, label }: { size?: number; animated?: boolean; label?: string }) {
  const id = useId().replace(/:/g, "");
  const u = (n: string) => `${n}-${id}`;
  return (
    <svg className={"logo-b" + (animated ? " alive" : "")} width={size} height={size} viewBox="0 0 100 100"
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      style={animated ? { ["--sync" as string]: `${syncDelaySeconds()}s` } : undefined}>
      <defs>
        <linearGradient id={u("fill")} gradientUnits="userSpaceOnUse" x1="22" y1="10" x2="80" y2="90">
          <stop offset="0" stopColor="#9aa8f6" /><stop offset=".55" stopColor="#a9b8ff" /><stop offset="1" stopColor="#cfd7ff" />
        </linearGradient>
        <radialGradient id={u("light")} gradientUnits="userSpaceOnUse" cx="65" cy="73" r="28">
          <stop offset="0" stopColor="#fff" stopOpacity=".75" /><stop offset=".5" stopColor="#e6eaff" stopOpacity=".25" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={u("sheen")} gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="44" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".55" stopColor="#fff" stopOpacity=".16" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={u("glow")} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <path className="b-halo" d={B_PATH} fill="#a9b8ff" opacity=".45" filter={`url(#${u("glow")})`} />
      <path className="b-body" d={B_PATH} fill={`url(#${u("fill")})`} />
      <path className="b-light" d={B_PATH} fill={`url(#${u("light")})`} />
      <rect className="b-sheen" x="24" y="16" width="16" height="50" rx="8" fill={`url(#${u("sheen")})`} />
    </svg>
  );
}
