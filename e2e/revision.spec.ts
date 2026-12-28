import { readFile } from "node:fs/promises";
import { AxeBuilder } from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { correoNuevo, entrar, sesionDirectiva } from "./apoyo";

async function sinProblemas(page: Page, rutas: string[]) {
  for (const ruta of rutas) {
    await page.goto(ruta);
    await expect(page.getByText(/^(Buscando|Un momento)/).filter({ visible: true })).toHaveCount(0);
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect.soft(violations.map((v) => `${v.id}: ${v.nodes[0].html}`), ruta).toEqual([]);
  }
}

test("las páginas públicas no tienen errores de accesibilidad", async ({ page }) => {
  await sinProblemas(page, ["/", "/cancha", "/mapa", "/avisos", "/eventos", "/entrar", "/instalar", "/privacidad", "/notificaciones", "/baja", "/sin-conexion"]);
});

test("ninguna otra página puede mostrar la aplicación adentro", async ({ request }) => {
  const encabezados = (await request.get("/entrar")).headers();
  expect(encabezados["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(encabezados["x-content-type-options"]).toBe("nosniff");
  // OpenStreetMap rechaza el mapa si no sabe desde qué sitio se usa.
  expect(encabezados["referrer-policy"]).toBe("strict-origin-when-cross-origin");
});

test("un vecino no descarga la copia y su sesión no se lee desde la página", async ({ page, request, context }, info) => {
  test.skip(info.project.name !== "computadora", "No depende de la pantalla");
  const ruta = "/directiva/respaldo/descargar";
  expect((await request.get(ruta, { maxRedirects: 0 })).status()).toBe(307);
  await page.goto("/entrar");
  await entrar(page, correoNuevo());
  await expect(page.getByRole("heading", { name: "Completa tus datos" })).toBeVisible();
  expect((await page.request.get(ruta)).status()).toBe(403);
  const sesion = (await context.cookies()).filter((c) => c.name.startsWith("sb-"));
  expect(sesion.length).toBeGreaterThan(0);
  expect(sesion.every((c) => c.httpOnly)).toBe(true);
});

test.describe("la directiva", () => {
  test.use({ storageState: sesionDirectiva });

  test("el panel no tiene errores de accesibilidad", async ({ page }) => {
    await sinProblemas(page, [
      "", "/registrar", "/mantenimiento", "/horarios", "/avisos", "/avisos/nuevo", "/eventos", "/eventos/nuevo",
      "/lugares", "/lugares/nuevo", "/personas", "/reporte", "/imprimir", "/respaldo",
    ].map((r) => `/directiva${r}`));
  });

  test("descarga la copia de seguridad", async ({ page }) => {
    await page.goto("/directiva/respaldo");
    const descarga = page.waitForEvent("download");
    await page.getByRole("button", { name: "Descargar la copia" }).click();
    const archivo = await descarga;
    expect(archivo.suggestedFilename()).toMatch(/^copia-comunidad-\d{4}-\d{2}-\d{2}\.json$/);
    const texto = await readFile(await archivo.path(), "utf8");
    expect(texto).not.toContain("$");
    const copia = JSON.parse(texto);
    expect(copia.version).toBe(1);
    for (const tabla of ["perfiles", "franjas", "reservas", "avisos", "eventos", "lugares"]) {
      expect(copia[tabla].length, tabla).toBeGreaterThan(0);
    }
  });
});
