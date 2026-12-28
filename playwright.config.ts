import { defineConfig } from "@playwright/test";
import { claveLocal, puerto, supabaseLocal } from "./e2e/apoyo";

/**
 * Usa el Google Chrome instalado y el Supabase LOCAL ("supabase start").
 * Las direcciones están fijas a propósito: las pruebas nunca tocan el proyecto real.
 */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  workers: 4,
  use: {
    baseURL: `http://localhost:${puerto}`,
    channel: "chrome",
    locale: "es-SV",
    // OpenStreetMap no permite robots en sus mosaicos: aquí ese servidor no existe.
    launchOptions: { args: ["--host-resolver-rules=MAP tile.openstreetmap.org ~NOTFOUND"] },
  },
  projects: [
    { name: "preparar", testMatch: "*.setup.ts", teardown: "limpiar" },
    { name: "limpiar", testMatch: "*.teardown.ts" },
    { name: "telefono", dependencies: ["preparar"], use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: "computadora", dependencies: ["preparar"], use: { viewport: { width: 1280, height: 900 } } },
  ],
  webServer: {
    command: `npm run build && npm run start -- --port ${puerto}`,
    port: puerto,
    timeout: 120_000,
    env: {
      // Como en Vercel.
      TZ: "UTC",
      NEXT_PUBLIC_SUPABASE_URL: supabaseLocal,
      NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: claveLocal,
      NEXT_PUBLIC_SITE_URL: `http://localhost:${puerto}`,
    },
  },
});
