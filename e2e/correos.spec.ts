import { expect, test } from "@playwright/test";
import { enElSalvador, sumarDias } from "../src/lib/fechas";
import { clienteDirectiva, clienteVisitante, correoNuevo, entrar, sesionDirectiva, vecinoListo } from "./apoyo";

test("pregunta una vez si quiere correos y se cambia en «Mi cuenta»", async ({ page }) => {
  await page.goto("/entrar");
  await entrar(page, correoNuevo());
  // Primero sus datos: antes de eso no se pregunta nada más.
  await expect(page.getByRole("heading", { name: "Completa tus datos" })).toBeVisible();
  await expect(page.getByText("¿Quieres recibir los avisos por correo?")).toHaveCount(0);
  await page.getByLabel("Tu nombre").fill("Ana Prueba");
  await page.getByLabel("Tu teléfono").fill("75550101");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Guardar mis datos" }).click();
  await expect(page.getByText("Listo, guardamos tus datos.")).toBeVisible();

  await page.goto("/notificaciones");
  await expect(page.getByRole("heading", { name: "¿Quieres recibir los avisos por correo?" })).toBeVisible();
  await page.getByRole("button", { name: "Sí, quiero" }).click();
  await expect(page.getByText(/^Sí los recibes/)).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Notificaciones" })).toBeVisible();
  await expect(page.getByText(/^Buscando/)).toHaveCount(0);
  await expect(page.getByRole("heading", { name: /correo/ })).toHaveCount(0);

  await page.goto("/entrar");
  await expect(page.getByText(/^Sí los recibes/)).toBeVisible();
  await page.getByRole("button", { name: "No recibir más correos" }).click();
  await expect(page.getByText(/^No recibes ningún correo nuestro/)).toBeVisible();
});

test("abrir el enlace de baja no da de baja, y uno incompleto lo dice", async ({ page, request }) => {
  const token = crypto.randomUUID();
  await page.goto(`/baja/ya?token=${token}`);
  await expect(page).toHaveURL(`/baja?token=${token}`);
  await page.getByRole("button", { name: "No recibir más correos" }).click();
  await expect(page.getByText("Este enlace no está completo.")).toBeVisible();
  expect((await request.post(`/baja/ya?token=${token}`)).status()).toBe(400);
  expect((await request.post("/baja/ya")).status()).toBe(400);
});

test("nadie lee la cola ni la clave de baja desde la web", async ({}, info) => {
  test.skip(info.project.name !== "computadora", "No depende de la pantalla");
  const { cliente } = await vecinoListo();
  expect((await cliente.rpc("guardar_correo_avisos", { acepta: true })).error).toBeNull();
  for (const quien of [clienteVisitante(), cliente, clienteDirectiva()]) {
    expect((await quien.from("correos").select("id")).error?.code).toBe("42501");
    expect((await quien.from("preferencias").select("baja_token")).error?.code).toBe("42501");
    expect((await quien.rpc("tomar_correos", { lote: 1, maximo_diario: 1 })).error?.code).toBe("42501");
    expect((await quien.rpc("cerrar_correos", { resultados: [] })).error?.code).toBe("42501");
  }
  expect((await cliente.from("preferencias").update({ correo_avisos: false }).neq("correo_avisos", false)).error?.code).toBe("42501");
  expect((await clienteVisitante().rpc("guardar_correo_avisos", { acepta: true })).error?.code).toBe("42501");
});

test("la directiva decide si un aviso va por correo", async ({ browser }, info) => {
  test.skip(info.project.name !== "computadora", "No depende de la pantalla");
  const titulo = `Rifa ${crypto.randomUUID().slice(0, 8)}`;
  const { cliente } = await vecinoListo();
  const vence_el = sumarDias(enElSalvador(new Date()).dia, 3);
  expect((await cliente.from("avisos").insert({ categoria: "Ventas", titulo, texto: "Prueba.", vence_el })).error).toBeNull();
  const page = await (await browser.newContext({ storageState: sesionDirectiva })).newPage();
  await page.goto("/directiva");
  const tarjeta = page.locator("div.rounded-tarjeta").filter({ hasText: titulo }).filter({ has: page.getByRole("checkbox") }).last();
  const casilla = tarjeta.getByRole("checkbox", { name: /Enviar por correo/ });
  await expect(casilla).toBeChecked();
  await casilla.uncheck();
  await tarjeta.getByRole("button", { name: /^Aprobar/ }).click();
  await expect(page.getByRole("status").filter({ hasText: "Publicaste el aviso" })).toBeVisible();
  const { data } = await clienteDirectiva().from("avisos").select("estado, enviar_correo").eq("titulo", titulo);
  expect(data).toEqual([{ estado: "aprobado", enviar_correo: false }]);
});
