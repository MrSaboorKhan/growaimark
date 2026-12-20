import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "growaimark",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-20",
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      IMAGES: bindings.images(),
      DB: bindings.d1({ id: "ef1afa61-8e1a-416d-9452-57a3aaa4f3c1" }),
    },
  }),
});
