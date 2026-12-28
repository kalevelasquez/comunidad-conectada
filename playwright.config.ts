import { defineConfig } from "@playwright/test";

const puerto = 3100;

/** Usa el Google Chrome instalado en la computadora. Necesita "npm run build" antes. */
export default defineConfig({
  testDir: "e2e",
  fullyParallel: true,
  use: { baseURL: `http://localhost:${puerto}`, channel: "chrome", locale: "es-SV" },
  projects: [
    { name: "telefono", use: { viewport: { width: 390, height: 844 }, hasTouch: true } },
    { name: "computadora", use: { viewport: { width: 1280, height: 900 } } },
  ],
  webServer: { command: `npm run start -- --port ${puerto}`, port: puerto },
});
