import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icone.svg", "icone-192.png", "icone-512.png"],
      manifest: {
        name: "MOO.AI · Mr. Moo Festival",
        short_name: "MOO.AI",
        description: "O app do participante do Mr. Moo Festival 2027.",
        lang: "pt-BR",
        theme_color: "#2B1810",
        background_color: "#1C0D07",
        display: "standalone",
        start_url: "/",
        icons: [
          { src: "icone-192.png", sizes: "192x192", type: "image/png" },
          { src: "icone-512.png", sizes: "512x512", type: "image/png" },
          { src: "icone-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
      },
    }),
  ],
});
