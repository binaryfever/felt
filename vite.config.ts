import { copyFileSync, existsSync } from "node:fs";
import { defineConfig } from "vite";
import path from "path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { cloudflare } from "@cloudflare/vite-plugin";

const cloudflareAssets = path.resolve(__dirname, ".cloudflare/output/v1/workers/default/assets");

function spaFallback() {
  return {
    name: "felt-spa-fallback",
    closeBundle() {
      const index = path.join(cloudflareAssets, "index.html");
      const fallback = path.join(cloudflareAssets, "404.html");
      if (existsSync(index)) copyFileSync(index, fallback);
    },
  };
}

export default defineConfig({
  base: "/",
  plugins: [react(), tailwindcss(), cloudflare(), spaFallback()],
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  environments: {
    client: {
      build: {
        rollupOptions: {
          input: {
            main: path.resolve(__dirname, "index.html"),
            preview: path.resolve(__dirname, "preview.html"),
          },
        },
      },
    },
  },
  assetsInclude: ["**/*.svg", "**/*.csv"],
});
