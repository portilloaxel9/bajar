import { useEffect, useRef, type ReactNode } from "react";
import { startSoul, type SoulState } from "../lib/soulLight";
import { HELP_LINK, UI } from "@quieto/core";

/**
 * El alma: una luz viva dibujada en canvas (ver lib/soulLight.ts).
 * `delay` ya no hace falta (la respiración lee el reloj compartido); se acepta para no romper llamadas.
 */
export function Soul({ variant, breathing, dim, lit }: {
  variant?: "home"; breathing?: boolean; dim?: boolean; lit?: boolean; delay?: string;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef({ breathing: !!breathing, dim: !!dim, lit: !!lit, home: variant === "home" });
  state.current = { breathing: !!breathing, dim: !!dim, lit: !!lit, home: variant === "home" };
  useEffect(() => (canvas.current ? startSoul(canvas.current, () => state.current) : undefined), []);
  return (
    <div className={["soul", variant].filter(Boolean).join(" ")} aria-hidden="true">
      <canvas ref={canvas} />
    </div>
  );
}

/** Una luz chica viva (Compañía, Bienvenida): respira con el reloj compartido y titila con su propio ruido. */
export function MiniSoul({ lit, me }: { lit?: boolean; me?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const state = useRef<SoulState>({ breathing: true, dim: false, lit: !!lit, home: false, small: true, me: !!me });
  state.current = { breathing: true, dim: false, lit: !!lit, home: false, small: true, me: !!me };
  useEffect(() => (canvas.current ? startSoul(canvas.current, () => state.current) : undefined), []);
  return <canvas className="mini" ref={canvas} aria-hidden="true" />;
}

export function Header({ title, subtitle, onBack, onHelp }: {
  title: string; subtitle: string; onBack: () => void;
  /** Ayuda a un toque desde cualquier espacio, sin tener que volver a Inicio. */
  onHelp?: () => void;
}) {
  // Al entrar a una pantalla, el foco va a su título: así el lector de pantalla anuncia dónde estás.
  const h1 = useRef<HTMLHeadingElement>(null);
  useEffect(() => { h1.current?.focus({ preventScroll: true }); }, []);
  return (
    <header className="head">
      <button className="back" onClick={onBack} aria-label="Volver">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#c3c8d6" strokeWidth="1.6"><path d="m15 5-7 7 7 7" /></svg>
      </button>
      <div><h1 ref={h1} tabIndex={-1}>{title}</h1><p>{subtitle}</p></div>
      {onHelp ? <button className="back help-top" onClick={onHelp} aria-label={HELP_LINK}>{UI.ayuda.title}</button> : <span />}
    </header>
  );
}

export type ToastAction = { label: string; onClick: () => void };

export function Toast({ text, action, onHold }: { text: string | null; action?: ToastAction | null; onHold?: (held: boolean) => void }) {
  // Mientras el aviso tiene el foco o el puntero encima, no se cierra: hay tiempo para tocar la acción.
  const hold = (h: boolean) => () => onHold?.(h);
  return (
    <div className={"toast" + (text ? " show" : "") + (text && action ? " act" : "")} role="status"
      onFocus={hold(true)} onBlur={hold(false)} onPointerEnter={hold(true)} onPointerLeave={hold(false)}>
      {text}
      {text && action && <button onClick={action.onClick}>{action.label}</button>}
    </div>
  );
}

const s = { fill: "none", stroke: "currentColor", strokeWidth: 1.3, strokeLinecap: "round" as const };
/** La G de Google, tal cual la piden sus pautas de marca (sus colores, sin cambios): ayuda a reconocer el botón. */
export const GoogleG = (
  <svg className="g-mark" width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
  </svg>
);

export const Icon: Record<string, ReactNode> = {
  /** Descansar: el mar (la misma idea que su escena y que el sonido de mar). */
  apagar: <svg width="26" height="26" viewBox="0 0 24 24" {...s}><path d="M2.5 9.5c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.7-2 2.4 2 4.8 2M2.5 15.5c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.7-2 2.4 2 4.8 2" /></svg>,
  /** Soltar: renglones escritos que se deshacen hacia arriba. */
  soltar: <svg width="26" height="26" viewBox="0 0 24 24" {...s}><path d="M3 19h11M3 14.5h7" /><circle cx="15.2" cy="12.6" r="1.15" fill="currentColor" stroke="none" /><circle cx="18" cy="8.8" r="1" fill="currentColor" stroke="none" opacity=".75" /><circle cx="20.4" cy="5" r=".85" fill="currentColor" stroke="none" opacity=".5" /></svg>,
  /** Compañía: luces cerca, sin tocarse. */
  compania: <svg width="26" height="26" viewBox="0 0 24 24" fill="currentColor"><circle cx="8" cy="10" r="2.3" /><circle cx="16.2" cy="7.8" r="1.7" /><circle cx="14.6" cy="16.2" r="2" /><circle cx="5.6" cy="17.2" r="1.2" opacity=".7" /></svg>,
  /** Necesito bajar ahora: tu luz que baja hasta el mar. */
  ahora: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><circle cx="12" cy="8" r="2.6" fill="currentColor" stroke="none" /><path d="M2.5 16c2.4 0 2.4-2 4.8-2s2.4 2 4.7 2 2.4-2 4.7-2 2.4 2 4.8 2" /></svg>,
  cuenta: <svg width="20" height="20" viewBox="0 0 24 24" {...s}><circle cx="12" cy="12" r="3" /><circle cx="12" cy="12" r="8" opacity=".4" /></svg>,
  lluvia: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M7 14a4 4 0 0 1 .5-8 5 5 0 0 1 9.5 1.5A3.3 3.3 0 0 1 17 14Z" /><path d="M9 17l-1 2M13 17l-1 2M17 17l-1 2" /></svg>,
  mar: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M3 10c2 0 2-1.5 4.5-1.5S10 10 12 10s2-1.5 4.5-1.5S19 10 21 10M3 15c2 0 2-1.5 4.5-1.5S10 15 12 15s2-1.5 4.5-1.5S19 15 21 15" /></svg>,
  marron: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M5 10v4M9 7v10M13 9v6M17 5v14M21 10v4" /></svg>,
  silencio: <svg width="22" height="22" viewBox="0 0 24 24" {...s}><path d="M4 9h3l5-4v14l-5-4H4ZM16 9l5 6M21 9l-5 6" /></svg>,
  enviar: <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#a9b8ff" strokeWidth="1.6" strokeLinejoin="round"><path d="M21 3 10 14M21 3l-7 18-4-7-7-4Z" /></svg>,
  contar: <svg width="18" height="18" viewBox="0 0 24 24" {...s}><path d="M4 7h9M17 7h3M4 17h3M11 17h9" /><circle cx="15" cy="7" r="2" /><circle cx="9" cy="17" r="2" /></svg>,
  chispa: <svg width="18" height="18" viewBox="0 0 24 24" fill="#a9b8ff"><circle cx="8" cy="15" r="1.6" /><circle cx="14" cy="9" r="1.2" opacity=".7" /><circle cx="18" cy="4" r=".9" opacity=".45" /></svg>,
};
