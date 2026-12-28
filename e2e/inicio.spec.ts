import { readFile } from "node:fs/promises";
import { expect, test, type Page } from "@playwright/test";
import { correoNuevo, entrar, sesionDirectiva } from "./apoyo";

test("el inicio muestra la cancha, el aviso importante y los eventos", async ({ page }, info) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: /hay cancha libre a las? \d/ })).toBeVisible();
  await expect(page.getByRole("heading", { name: "La cancha hoy" })).toBeVisible({ visible: info.project.name === "computadora" });
  await expect(page.getByRole("heading", { name: "Partido de ejemplo" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "¿Necesitas ayuda?" })).toBeVisible();
  await page.getByRole("link", { name: /Aviso importante.*Corte de agua de ejemplo/ }).click();
  await expect(page).toHaveURL(/\/avisos\/[0-9a-f-]{36}$/);
});

test("se puede instalar en el teléfono", async ({ page, request }) => {
  const manifiesto = await (await request.get("/manifest.webmanifest")).json();
  expect(manifiesto).toMatchObject({ short_name: "Comunidad", display: "standalone", start_url: "/" });
  for (const { src } of manifiesto.icons) expect((await request.get(src)).headers()["content-type"]).toBe("image/png");

  await page.goto("/");
  await esperarGuardado(page); // Así la página ya está lista para recibir el aviso.
  // Chrome avisa que se puede instalar en cualquier momento: aquí se imita ese aviso.
  await page.evaluate(() => {
    const aviso = new Event("beforeinstallprompt", { cancelable: true });
    window.dispatchEvent(Object.assign(aviso, { prompt: async () => ({ outcome: "accepted" }) }));
  });
  await page.getByRole("link", { name: "Instalar en mi teléfono" }).click();
  await expect(page.getByRole("heading", { name: "Si tu teléfono es iPhone" })).toBeVisible();
  await page.getByRole("button", { name: "Instalar ahora" }).click();
  await expect(page.getByText("Listo. Busca «Comunidad»")).toBeVisible();
  await expect(page.getByRole("button", { name: "Instalar ahora" })).toHaveCount(0);
});

async function esperarGuardado(page: Page) {
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
    if (!navigator.serviceWorker.controller) {
      await new Promise((listo) => navigator.serviceWorker.addEventListener("controllerchange", listo, { once: true }));
    }
  });
}

test("sin internet se ven los avisos guardados y nada personal queda en el teléfono", async ({ page, context }) => {
  await page.goto("/");
  await esperarGuardado(page);
  for (const ruta of ["/avisos", "/mapa", "/cancha", "/entrar"]) {
    await page.goto(ruta);
    await expect(page.getByText(/^(Buscando|Un momento)/)).toHaveCount(0);
  }
  const guardadas = () =>
    page.evaluate(async () => {
      const nombres = (await caches.keys()).filter((n) => n.startsWith("paginas"));
      const claves = await Promise.all(nombres.map(async (n) => (await caches.open(n)).keys()));
      return claves.flat().map((r) => new URL(r.url).pathname).sort();
    });
  await expect.poll(guardadas).toEqual(["/avisos", "/mapa", "/sin-conexion"]);

  await context.setOffline(true);
  await page.goto("/avisos");
  await expect(page.getByRole("heading", { name: "Corte de agua de ejemplo" })).toBeVisible();
  await expect(page.getByText("No tienes internet. Lo que ves puede estar desactualizado.")).toBeVisible();
  await page.goto("/mapa");
  await page.getByRole("button", { name: /Parada de ejemplo/ }).last().click();
  await expect(page.getByRole("heading", { name: "2. Parada de ejemplo" })).toBeVisible();
  await page.goto("/cancha");
  await expect(page.getByRole("heading", { name: "No tienes internet" })).toBeVisible();

  await context.setOffline(false);
  await page.getByRole("link", { name: "Probar otra vez" }).click();
  await expect(page.getByRole("heading", { name: "Reservar la cancha" })).toBeVisible();
});

test("el aviso de privacidad dice que falta aprobarlo", async ({ page }) => {
  await page.goto("/privacidad");
  await expect(page.getByText("Este texto es un borrador.")).toBeVisible();
});

test("el reporte no se entrega a quien no es de la directiva", async ({ page, request }, info) => {
  test.skip(info.project.name !== "computadora", "No depende de la pantalla");
  const ruta = "/directiva/reporte/descargar?mes=2026-12";
  expect((await request.get(ruta, { maxRedirects: 0 })).status()).toBe(307);
  await page.goto("/entrar");
  await entrar(page, correoNuevo());
  await expect(page.getByRole("heading", { name: "Completa tus datos" })).toBeVisible();
  expect((await page.request.get(ruta)).status()).toBe(403);
});

test.describe("la directiva", () => {
  test.use({ storageState: sesionDirectiva });

  test("descarga el reporte del mes, solo con cantidades", async ({ page }) => {
    await page.goto("/directiva/reporte");
    const descarga = page.waitForEvent("download");
    await page.getByRole("button", { name: "Descargar reporte del mes" }).click();
    const archivo = await descarga;
    expect(archivo.suggestedFilename()).toMatch(/^reporte-\d{4}-\d{2}\.csv$/);
    const texto = await readFile(await archivo.path(), "utf8");
    expect(texto).toMatch(/^\uFEFFQué,Tipo,Estado,Cantidad\r\n/);
    expect(texto).toMatch(/\r\nAvisos,Servicios,Aprobado,\d+\r\n/);
    expect(texto).not.toMatch(/\d{4} ?\d{4}|Ejemplo|Prueba/);
    expect((await page.request.get("/directiva/reporte/descargar?mes=nada")).status()).toBe(400);
  });

  test("imprime la semana en una hoja, sin nombres", async ({ page }) => {
    await page.goto("/directiva/imprimir");
    const hoja = page.getByRole("article");
    await expect(hoja.getByRole("columnheader")).toHaveCount(8);
    await expect(hoja).not.toContainText("Ana");
    await page.getByRole("link", { name: "Semana siguiente" }).click();
    await expect(page.getByRole("link", { name: "Semana anterior" })).toBeVisible();

    await page.emulateMedia({ media: "print" });
    await expect(hoja.filter({ visible: true })).toBeVisible();
    await expect(page.getByRole("navigation", { name: "Menú principal" })).toBeHidden();
    await expect(page.getByRole("link", { name: "Volver al panel" }).filter({ visible: true })).toHaveCount(0);
    const pdf = (await page.pdf({ preferCSSPageSize: true })).toString("latin1");
    expect(pdf.match(/\/Type\s*\/Page\b/g)).toHaveLength(1);
  });
});
