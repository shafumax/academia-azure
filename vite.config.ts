import { fileURLToPath } from "node:url";
import { defineConfig } from "vite";

export default defineConfig(({ mode }) => ({
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (mode === "pages") return id.match(/\/content\/es\/(az900|az104)\//)?.[1];
        },
      },
    },
  },
  resolve: {
    alias:
      mode === "pages"
        ? {
            "#profile-store": fileURLToPath(
              new URL("./apps/web/browser-profile.ts", import.meta.url),
            ),
          }
        : {},
  },
}));
