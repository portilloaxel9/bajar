import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "@fontsource/figtree/300.css";
import "@fontsource/figtree/400.css";
import "@fontsource/figtree/500.css";
import { App } from "./App";
import "./styles.css";

// La app se llamaba bajar: lo guardado en este dispositivo (plan, preferencias, temas) pasa a quieto sin perderse.
try {
  for (const k of Object.keys(localStorage)) {
    if (!k.startsWith("bajar.")) continue;
    const nk = "quieto." + k.slice(6);
    if (localStorage.getItem(nk) === null) localStorage.setItem(nk, localStorage.getItem(k)!);
    localStorage.removeItem(k);
  }
} catch { /* sin almacenamiento: no hay nada que mover */ }

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
