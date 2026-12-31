import { defineConfig } from "cf/config";

export default defineConfig({
  worker: {
    name: "felt",
    compatibilityDate: "2026-12-31",
    workersDev: true,
    observability: {
      enabled: true,
      logs: { enabled: true },
      traces: { enabled: true },
    },
    assets: {
      notFoundHandling: "single-page-application",
    },
  },
});
