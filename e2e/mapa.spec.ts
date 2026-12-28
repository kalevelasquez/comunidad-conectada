import { expect, test, type Page } from "@playwright/test";
import { clienteVisitante, correoNuevo, entrar, sesionDirectiva, vecinoListo } from "./apoyo";

const unico = (base: string) => `${base} ${crypto.randomUUID().slice(0, 8)}`;
/** Next conserva la página anterior oculta: solo interesa el campo que se ve. */
const campo = (page: Page, nombre: string) => page.getByLabel(nombre, { exact: true }).filter({ visible: true });
const boton = (page: Page, accion: string, nombre: string) =>
  page.getByRole("button", { name: new RegExp(`^${accion}: .*${nombre}`) });
const mapaParaMarcar = (page: Page) => page.getByRole("region", { name: "Mapa para marcar el lugar" });

/** Un mosaico de 1 punto, para no pedirle nada a OpenStreetMap. */
const mosaico = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");
const conMosaicos = (page: Page) =>
  page.route("https://tile.openstreetmap.org/**", (ruta) => ruta.fulfill({ contentType: "image/png", body: mosaico }));

test("el mapa, el detalle y la lista van juntos", async ({ page }) => {
  await conMosaicos(page);
  await page.goto("/mapa");
  const mapa = page.getByRole("region", { name: "Mapa de la comunidad" });
  const lista = page.getByRole("list").filter({ has: page.getByRole("button", { name: /Cancha de ejemplo/ }) });
  await expect(page.getByRole("heading", { name: "1. Cancha de ejemplo" })).toBeVisible();
  await expect(mapa.getByRole("link", { name: "colaboradores de OpenStreetMap" })).toBeVisible();
  await expect(page.getByText("El mapa no cargó")).toHaveCount(0);

  await lista.getByRole("button", { name: /Tienda de ejemplo/ }).click();
  await expect(page.getByRole("heading", { name: /^\d+\. Tienda de ejemplo$/ })).toBeInViewport();
  await expect(mapa.getByRole("button", { name: /Tienda de ejemplo/ })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("link", { name: "Cómo llegar: Tienda de ejemplo" })).toHaveAttribute(
    "href",
    "https://www.google.com/maps/dir/?api=1&destination=13.7008%2C-89.3985",
  );

  // También con el teclado, desde el mapa.
  await mapa.getByRole("button", { name: /Parada de ejemplo/ }).press("Enter");
  await expect(page.getByRole("heading", { name: "2. Parada de ejemplo" })).toBeVisible();

  await page.getByRole("link", { name: "Negocios" }).click();
  await expect(page).toHaveURL("/mapa?tipo=negocio");
  await expect(page.getByRole("button", { name: /Cancha de ejemplo/ })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /Tienda de ejemplo/ })).toBeVisible();
  await expect(page.getByText("Taller de ejemplo")).toHaveCount(0);
});

test("la lista funciona aunque el mapa no cargue", async ({ page }) => {
  await page.goto("/mapa");
  await expect(page.getByText("El mapa no cargó.")).toBeVisible();
  await page.getByRole("button", { name: /Parada de ejemplo/ }).last().click();
  await expect(page.getByRole("heading", { name: "2. Parada de ejemplo" })).toBeVisible();
});

test("proponer un negocio sin haber entrado conserva lo escrito y el punto marcado", async ({ page }) => {
  await conMosaicos(page);
  const nombre = unico("Panadería");
  await page.goto("/mapa/proponer");
  await page.getByRole("radio", { name: "Negocio" }).check({ force: true });
  await campo(page, "Nombre del lugar").fill(nombre);
  await campo(page, "¿Dónde queda?").fill("Calle de prueba");
  await page.getByRole("button", { name: "Enviar a la directiva" }).click();
  await expect(page.getByText("Marca el lugar en el mapa.")).toBeVisible();
  await expect(page.getByText("Pide permiso al dueño antes de poner su negocio en el mapa.")).toBeVisible();

  await mapaParaMarcar(page).click({ position: { x: 150, y: 150 } });
  await expect(page.getByText("Listo, el lugar está marcado.")).toBeVisible();
  await page.getByRole("checkbox").check();
  const lat = await page.locator('input[name="lat"]').inputValue();
  await page.getByRole("button", { name: "Enviar a la directiva" }).click();

  await expect(page).toHaveURL(/\/entrar\?volver=/);
  await entrar(page, correoNuevo());
  await page.getByLabel("Tu nombre").fill("Ana Prueba");
  await page.getByLabel("Tu teléfono").fill("75550101");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Guardar mis datos" }).click();

  await expect(page).toHaveURL("/mapa/proponer");
  await expect(campo(page, "Nombre del lugar")).toHaveValue(nombre);
  await expect(page.locator('input[name="lat"]').last()).toHaveValue(lat);
  await page.getByRole("button", { name: "Enviar a la directiva" }).click();
  await expect(page).toHaveURL("/mis-solicitudes?enviada=lugar");
  await expect(page.getByRole("heading", { name: nombre })).toBeVisible();
  expect((await clienteVisitante().from("lugares").select("id").eq("nombre", nombre)).data).toEqual([]);
});

test("se puede marcar con la ubicación del teléfono", async ({ page, context }) => {
  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 13.7123456789, longitude: -89.41 });
  await page.goto("/mapa/proponer");
  await page.getByRole("button", { name: "Estoy en el lugar ahora" }).click();
  await expect(page.locator('input[name="lat"]')).toHaveValue("13.712346");
  await expect(page.locator('input[name="lng"]')).toHaveValue("-89.41");
});

test("la base cuida los lugares que propone un vecino", async ({}, info) => {
  test.skip(info.project.name !== "computadora", "No depende de la pantalla");
  const { cliente } = await vecinoListo();
  const lugar = { tipo: "punto" as const, nombre: "Prueba", lat: 13.7, lng: -89.4 };
  const insertar = (cambio: object) => cliente.from("lugares").insert({ ...lugar, ...cambio });
  for (const cambio of [{ estado: "aprobado" }, { revisado_el: "2027-01-01" }, { nota_directiva: "x" }]) {
    expect((await insertar(cambio)).error?.code).toBe("42501");
  }
  expect((await insertar({ tipo: "negocio" })).error?.message).toContain("permiso de su dueño");
  const respuestas = await Promise.all(Array.from({ length: 5 }, () => insertar({})));
  expect(respuestas.filter((r) => !r.error)).toHaveLength(3);
  expect(respuestas.find((r) => r.error)?.error?.message).toContain("Ya tienes 3 lugares en revisión");
  expect((await cliente.from("lugares").update({ estado: "aprobado" }).eq("nombre", "Prueba").select("id")).data).toEqual([]);
});

test.describe("la directiva", () => {
  test.use({ storageState: sesionDirectiva });

  test("aprueba, deshace y rechaza un negocio con motivo", async ({ page }) => {
    const nombre = unico("Ferretería");
    const { cliente } = await vecinoListo();
    const { data, error } = await cliente
      .from("lugares")
      .insert({ tipo: "negocio", nombre, direccion: "Calle", lat: 13.7, lng: -89.4, dueno_autoriza: true })
      .select("id")
      .single();
    expect(error).toBeNull();
    const publico = async () => (await clienteVisitante().from("lugares").select("id").eq("id", data!.id)).data?.length;

    await page.goto("/directiva");
    await boton(page, "Aprobar", nombre).click();
    await expect(page.getByRole("status").filter({ hasText: `Publicaste el lugar: ${nombre}` })).toBeVisible();
    expect(await publico()).toBe(1);
    await boton(page, "Deshacer", nombre).click();
    await expect(page.getByRole("status").filter({ hasText: "El lugar volvió a quedar por revisar" })).toBeVisible();
    expect(await publico()).toBe(0);
    await boton(page, "Rechazar", nombre).click();
    await page.getByLabel("¿Por qué no la apruebas?").fill("El dueño no dio permiso.");
    await page.getByRole("button", { name: "Sí, rechazar" }).click();
    await expect(page.getByRole("status").filter({ hasText: `Rechazaste el lugar: ${nombre}` })).toBeVisible();
    expect((await cliente.from("lugares").select("estado, nota_directiva").eq("id", data!.id).single()).data).toEqual({
      estado: "rechazado",
      nota_directiva: "El dueño no dio permiso.",
    });
  });

  test("agrega un lugar con el teclado, lo cambia y lo retira", async ({ page }) => {
    await conMosaicos(page);
    const nombre = unico("Iglesia");
    await page.goto("/directiva/lugares/nuevo");
    await page.getByRole("radio", { name: "Punto importante" }).check({ force: true });
    await campo(page, "Nombre del lugar").fill(nombre);
    await campo(page, "¿Dónde queda?").fill("Calle de prueba");
    const marcar = page.getByRole("button", { name: "Marcar el centro del mapa" });
    await expect(marcar).toBeEnabled();
    await marcar.press("Enter");
    await expect(page.getByText("Listo, el lugar está marcado.")).toBeVisible();
    await page.getByRole("button", { name: "Publicar", exact: true }).click();
    await expect(page).toHaveURL("/directiva/lugares?guardado=si");

    // Al volver, el formulario está vacío y se puede usar otra vez.
    await page.getByRole("link", { name: "Agregar un lugar" }).click();
    await expect(campo(page, "Nombre del lugar")).toHaveValue("");
    await expect(page.getByRole("button", { name: "Publicar", exact: true })).toBeEnabled();
    await page.goBack();

    await page.getByRole("link", { name: `Cambiar: ${nombre}` }).click();
    await expect(campo(page, "Nombre del lugar")).toHaveValue(nombre);
    await campo(page, "Horario").fill("Domingos, 8 de la mañana");
    await page.getByRole("button", { name: "Guardar los cambios" }).click();
    await expect(page).toHaveURL("/directiva/lugares?guardado=si");
    const guardado = await clienteVisitante().from("lugares").select("horario, estado").eq("nombre", nombre);
    expect(guardado.data).toEqual([{ horario: "Domingos, 8 de la mañana", estado: "aprobado" }]);

    await boton(page, "Retirar", nombre).click();
    await expect(boton(page, "Publicar otra vez", nombre)).toBeVisible();
    expect((await clienteVisitante().from("lugares").select("id").eq("nombre", nombre)).data).toEqual([]);
  });
});
