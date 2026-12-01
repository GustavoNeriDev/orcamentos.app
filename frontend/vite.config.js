import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),

    VitePWA({
      registerType: "autoUpdate",

      manifest: {
        name: "Orçamentos",
        short_name: "Orçamentos",
        description: "Sistema de gerenciamento de orçamentos.",
        theme_color: "#171717",
        background_color: "#171717",
        display: "standalone",
        orientation: "portrait",

        icons: [
          {
            src: "/orcamentos-icon.svg",
            sizes: "any",
            type: "image/svg+xml",
            purpose: "any",
          },
        ],
      },
    }),
  ],

  // Mantém o proxy da API no ambiente de desenvolvimento
  server: {
    proxy: {
      "/api": "http://localhost:3001",
    },
  },
});
