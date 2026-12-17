import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      includeAssets: ["icone-192.png", "icone-512.png", "logo-mrmoo.png"],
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
  ],
});
