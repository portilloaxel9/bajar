import { useId } from "react";
import { LOGO_B_PATH as B_PATH, syncDelaySeconds } from "@bajar/core";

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
