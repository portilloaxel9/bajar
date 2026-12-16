import { useId } from "react";
import { LOGO_Q_PATH as Q_PATH, syncDelaySeconds } from "@quieto/core";

/**
 * La q de la marca, llena de luz lavanda.
 * `animated`: se enciende despacio y después respira con el reloj compartido (su brillo interno
 * y su halo laten en fase con el alma). Con movimiento reducido solo aparece.
 */
export function LogoQ({ size = 40, animated = false, label }: { size?: number; animated?: boolean; label?: string }) {
  const id = useId().replace(/:/g, "");
  const u = (n: string) => `${n}-${id}`;
  return (
    <svg className={"logo-q" + (animated ? " alive" : "")} width={size} height={size} viewBox="1 4 102 102"
      role={label ? "img" : undefined} aria-label={label} aria-hidden={label ? undefined : true}
      style={animated ? { ["--sync" as string]: `${syncDelaySeconds()}s` } : undefined}>
      <defs>
        <linearGradient id={u("fill")} gradientUnits="userSpaceOnUse" x1="22" y1="10" x2="80" y2="90">
          <stop offset="0" stopColor="#9aa8f6" /><stop offset=".55" stopColor="#a9b8ff" /><stop offset="1" stopColor="#cfd7ff" />
        </linearGradient>
        <radialGradient id={u("light")} gradientUnits="userSpaceOnUse" cx="55" cy="47" r="27">
          <stop offset="0" stopColor="#fff" stopOpacity=".75" /><stop offset=".5" stopColor="#e6eaff" stopOpacity=".25" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={u("sheen")} gradientUnits="userSpaceOnUse" x1="60" y1="0" x2="84" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" /><stop offset=".55" stopColor="#fff" stopOpacity=".16" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <filter id={u("glow")} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="5" /></filter>
      </defs>
      <path className="q-halo" d={Q_PATH} fill="#a9b8ff" opacity=".45" filter={`url(#${u("glow")})`} />
      <path className="q-body" d={Q_PATH} fill={`url(#${u("fill")})`} />
      <path className="q-light" d={Q_PATH} fill={`url(#${u("light")})`} />
      <rect className="q-sheen" x="64" y="33" width="16" height="50" rx="8" fill={`url(#${u("sheen")})`} />
    </svg>
  );
}
