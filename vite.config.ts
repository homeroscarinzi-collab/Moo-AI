import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";
import VIVOS from "./src/dados/vivos.json";

const TEXTO_VIVOS = JSON.stringify(VIVOS, null, 2) + "\n";

/** O painel não é o app do participante: não instala nem registra o service worker. */
function painelSemApp(): Plugin {
  return {
    name: "moo-painel-sem-app",
    enforce: "post",
    apply: "build",
    transformIndexHtml: {
      order: "post",
      handler(html, ctx) {
        if (!ctx.path.includes("painel")) return html;
        return html
          .replace(/<link rel="manifest"[^>]*>/g, "")
          .replace(/<script id="vite-plugin-pwa:register-sw"[^>]*><\/script>/g, "");
      },
    },
  };
}

/**
 * Publica src/dados/vivos.json como dados/festival.json no site.
 * O app lê esse arquivo ao abrir e a cada 2 minutos; o painel de operação grava nele.
 */
function dadosDoFestival(): Plugin {
  let base = "/";
  return {
    name: "moo-dados-do-festival",
    configResolved(c) { base = c.base; },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        if ((req as { url?: string }).url?.split("?")[0] !== `${base}dados/festival.json`) return next();
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.end(TEXTO_VIVOS);
      });
    },
    generateBundle() {
      this.emitFile({ type: "asset", fileName: "dados/festival.json", source: TEXTO_VIVOS });
    },
  };
}

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        index: "index.html",
        painel: "painel.html",
      },
    },
  },
  plugins: [
    react(),
    dadosDoFestival(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icone-192.png", "icone-512.png", "logo-mrmoo.png"],
      workbox: {
        // O painel não vai para o celular dos participantes, e os dados vivos nunca ficam presos no cache.
        globIgnores: ["**/painel.html", "**/assets/painel-*", "**/dados/**"],
        navigateFallbackDenylist: [/painel/],
      },
      manifest: {
        name: "MOO.AI · Mr. Moo Festival",
        short_name: "MOO.AI",
        description: "O app do participante do Mr. Moo Festival 2027.",
        lang: "pt-BR",
        theme_color: "#351E19",
        background_color: "#24130F",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "icone-192.png", sizes: "192x192", type: "image/png" },
          { src: "icone-512.png", sizes: "512x512", type: "image/png" },
          { src: "icone-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
    painelSemApp(),
  ],
});
