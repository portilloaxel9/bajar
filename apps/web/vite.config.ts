import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    // Instalable y sin conexión: la app entera queda en el teléfono y abre sin internet.
    // Compañía y la cuenta necesitan red; todo lo demás (Descansar, Soltar, Ayuda, Mi plan) no.
    VitePWA({
      manifest: false, // usamos public/manifest.webmanifest
      registerType: "autoUpdate",
      injectRegister: "script", // un archivo propio: la CSP no permite scripts en línea
      workbox: {
        globPatterns: ["**/*.{js,css,html,svg,png,jpg,woff,woff2,webmanifest}"],
        navigateFallback: "/index.html",
        // Páginas estáticas (como /privacidad) se abren tal cual, no como la app.
        navigateFallbackDenylist: [/^\/privacidad/],
        // El aviso opcional de carta (push) vive en su propio archivo.
        importScripts: ["/push-sw.js"],
        cleanupOutdatedCaches: true,
        clientsClaim: true,
        skipWaiting: true,
      },
    }),
  ],
});
