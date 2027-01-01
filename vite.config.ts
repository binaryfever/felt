import { copyFileSync, existsSync } from "node:fs";
import { defineConfig } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";

function spaFallback() {
  return {
    name: "felt-spa-fallback",
    closeBundle() {
      const index = path.resolve(__dirname, "dist/index.html");
      const fallback = path.resolve(__dirname, "dist/404.html");
      if (existsSync(index)) copyFileSync(index, fallback);
    },
  };
}

export default defineConfig({
  base: "/",
  plugins: [react(), tailwindcss(), spaFallback()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, "index.html"),
        preview: path.resolve(__dirname, "preview.html"),
      },
    },
  },
  assetsInclude: ["**/*.svg", "**/*.csv"],
});
