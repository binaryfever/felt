import { bindings, defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "felt",
    compatibilityDate: "2026-12-31",
    entrypoint: "./worker/index.mjs",
    workersDev: true,
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true },
    },
    env: {
      ASSETS: bindings.assets(),
    },
    assets: {
      notFoundHandling: "single-page-application",
      runWorkerFirst: ["/demo.mp4"],
    },
  },
});
