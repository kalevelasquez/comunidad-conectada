import { expect, test } from "@playwright/test";

const paginas = [
  { nombre: "Cancha", ruta: "/cancha", titulo: "Reservar la cancha" },
  { nombre: "Mapa", ruta: "/mapa", titulo: "Mapa de la comunidad" },
  { nombre: "Avisos", ruta: "/avisos", titulo: "Avisos" },
  { nombre: "Eventos", ruta: "/eventos", titulo: "Partidos y eventos" },
  { nombre: "Inicio", ruta: "/", titulo: /cancha/ },
];

test("se navega entre las 5 secciones con el menú", async ({ page }, info) => {
  await page.goto("/");
  const menu = page.getByRole("navigation", { name: "Menú principal" });
  await expect(menu.getByRole("link")).toHaveCount(info.project.name === "telefono" ? 5 : 6);

  for (const { nombre, ruta, titulo } of paginas) {
    await menu.getByRole("link", { name: nombre }).click();
    await expect(page).toHaveURL(ruta);
    await expect(page.getByRole("heading", { level: 1, name: titulo })).toBeVisible();
    await expect(menu.locator('[aria-current="page"]')).toHaveText(nombre);
  }
});

test("el menú está abajo en el teléfono y arriba en la computadora", async ({ page }, info) => {
  await page.goto("/");
  const caja = (await page.getByRole("navigation").boundingBox())!;
  if (info.project.name === "telefono") expect(caja.y).toBeGreaterThan(700);
  else expect(caja.y).toBeLessThan(50);
});

test("todo lo que se toca mide 52 px de alto o más", async ({ page }) => {
  for (const ruta of [...paginas.map((p) => p.ruta), "/entrar", "/avisos/proponer", "/mapa/proponer", "/instalar", "/privacidad", "/notificaciones", "/baja"]) {
    await page.goto(ruta);
    await expect(page.getByText(/^(Buscando|Un momento)/)).toHaveCount(0);
    for (const enlace of await page.locator("header a:visible, main a:not(.leaflet-control-attribution a):visible, main button:visible, main label:has(input):visible, main input:not([type=radio], [type=checkbox]):visible").all()) {
      expect((await enlace.boundingBox())!.height).toBeGreaterThanOrEqual(52);
    }
  }
});

test("con la letra al 200 % nada se sale de la pantalla ni queda tapado", async ({ page }, info) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32 } });
  for (const ruta of [...paginas.map((p) => p.ruta), "/entrar", "/avisos/proponer", "/mapa/proponer", "/instalar", "/privacidad", "/notificaciones", "/baja"]) {
    await page.goto(ruta);
    // Primero deben llegar los datos: si no, se mide una página casi vacía.
    await expect(page.getByText(/^(Buscando|Un momento)/)).toHaveCount(0);
    const medidas = await page.evaluate(() => ({
      letra: getComputedStyle(document.documentElement).fontSize,
      sobra: document.documentElement.scrollWidth - document.documentElement.clientWidth,
      // Textos más anchos que la caja que los contiene. Los de 1 px son solo para lectores de pantalla.
      cortados: [...document.querySelectorAll("header a, main h1, main h2, main p, main a, main label")]
        .filter((e) => e.clientWidth > 1 && e.scrollWidth > e.clientWidth && getComputedStyle(e).display !== "inline")
        .map((e) => e.textContent),
      menu: getComputedStyle(document.querySelector("nav")!).position,
    }));
    expect(medidas.letra).toBe("32px");
    expect(medidas.sobra).toBeLessThanOrEqual(0);
    expect(medidas.cortados).toEqual([]);
    if (info.project.name === "telefono") expect(medidas.menu).toBe("static");
  }
});

test("el teclado permite saltar al contenido", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const salto = page.getByRole("link", { name: "Saltar al contenido" });
  await expect(salto).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("#contenido")).toBeFocused();
});

test("una dirección que no existe ofrece volver al inicio", async ({ page }) => {
  const respuesta = await page.goto("/no-existe");
  expect(respuesta!.status()).toBe(404);
  await page.getByRole("link", { name: "Volver al inicio" }).click();
  await expect(page).toHaveURL("/");
});
