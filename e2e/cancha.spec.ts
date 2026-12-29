import { expect, test, type Page } from "@playwright/test";
import { escribirPeriodo } from "../src/lib/cancha";
import { enElSalvador, sumarDias } from "../src/lib/fechas";
import { clienteVisitante, correoNuevo, entrar, vecinoListo } from "./apoyo";

const enDias = (cantidad: number) => sumarDias(enElSalvador(new Date()).dia, cantidad);
/** Cada prueba usa sus propios días para no estorbar a las que corren a la vez. */
const grupo = (proyecto: string, telefono: number, computadora: number) =>
  enDias(proyecto === "telefono" ? telefono : computadora);

const visible = (page: Page, nombre: RegExp) => page.getByRole("radio", { name: nombre }).filter({ visible: true });

/** Las opciones se tocan por su etiqueta: el botón de radio está oculto a la vista. */
async function tocar(page: Page, texto: string | RegExp) {
  await page.locator("label:visible").filter({ hasText: texto }).filter({ has: page.locator("input:enabled") }).first().click();
}

test("un visitante elige, entra, no pierde lo elegido, reserva y cancela", async ({ page }, info) => {
  await page.goto(`/cancha?desde=${grupo(info.project.name, 12, 18)}`);
  await tocar(page, "Libre");
  await tocar(page, "Entreno");
  const resumen = await page.getByText("Vas a pedir:").locator("..").innerText();
  expect(resumen).toMatch(/\d+ de \w+, de \d+ a \d+ de la (mañana|tarde)/);
  await page.getByRole("button", { name: "Enviar solicitud" }).click();

  await expect(page).toHaveURL(/\/entrar\?volver=/);
  await entrar(page, correoNuevo());
  await page.getByLabel("Tu nombre").fill("Ana Prueba");
  await page.getByLabel("Tu teléfono").fill("75550101");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Guardar mis datos" }).click();

  await expect(page).toHaveURL(/\/cancha\?dia=/);
  await expect(page.getByText("Vas a pedir:").locator("..")).toHaveText(resumen.replace(/\n+/g, ""));
  await page.getByRole("button", { name: "Enviar solicitud" }).click();

  await expect(page).toHaveURL("/mis-solicitudes?enviada=si");
  await expect(page.getByText("En revisión")).toBeVisible();

  // En el calendario aparece como propia.
  await page.goto(`/cancha?desde=${grupo(info.project.name, 12, 18)}`);
  await expect(page.locator("label:visible").filter({ hasText: "Tu solicitud" })).toHaveCount(1);

  await page.goto("/mis-solicitudes");
  await page.getByRole("button", { name: /^Cancelar/ }).click();
  await page.getByRole("button", { name: "No, conservarla" }).click();
  await page.getByRole("button", { name: /^Cancelar/ }).click();
  await page.getByRole("button", { name: "Sí, cancelar" }).click();
  await expect(page.getByText("Cancelada", { exact: true })).toBeVisible();
  await expect(page.getByText("No tienes reservas próximas.")).toBeVisible();
});

test("si alguien se adelanta, lo dice y actualiza el calendario", async ({ page }, info) => {
  const desde = grupo(info.project.name, 24, 30);
  await page.goto("/entrar");
  await entrar(page, correoNuevo());
  await page.getByLabel("Tu nombre").fill("Beto Prueba");
  await page.getByLabel("Tu teléfono").fill("75550102");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Guardar mis datos" }).click();
  await expect(page.getByText("Listo, guardamos tus datos.")).toBeVisible();

  await page.goto(`/cancha?desde=${desde}`);
  await tocar(page, "Libre");
  await tocar(page, "Partido");
  const dia = await page.locator('input[name="dia"]').inputValue();
  const franja = Number(await page.locator('input[name="franja"]').inputValue());

  // Mientras tanto, otro vecino pide la misma hora.
  const otro = await vecinoListo();
  const { data } = await otro.cliente.from("franjas").select("inicio, fin").eq("id", franja).single();
  const reserva = await otro.cliente
    .from("reservas")
    .insert({ motivo: "Torneo", periodo: escribirPeriodo(dia, data!) })
    .select("id")
    .single();
  expect(reserva.error).toBeNull();

  try {
    await page.getByRole("button", { name: "Enviar solicitud" }).click();
    await expect(page.getByText("Alguien acaba de pedir esa hora. Elige otra.")).toBeVisible();
    await expect(page.getByText("Todavía falta elegir una hora libre.")).toBeVisible();
    await expect(page.locator("label:visible").filter({ hasText: "En revisión" }).first()).toBeVisible();
  } finally {
    await otro.cliente.rpc("cancelar_reserva", { reserva: reserva.data!.id });
  }
});

test("dos personas piden la misma hora a la vez y solo una lo logra", async ({}, info) => {
  test.skip(info.project.name !== "computadora", "No depende de la pantalla");
  const vecinos = await Promise.all([vecinoListo(), vecinoListo(), vecinoListo()]);
  const horarios = [
    { inicio: "06:00", fin: "08:00" },
    { inicio: "16:00", fin: "18:00" },
  ];
  for (const horario of horarios) {
    const periodo = escribirPeriodo(enDias(45), horario);
    const intentos = await Promise.all(
      vecinos.map(({ cliente }) => cliente.from("reservas").insert({ motivo: "Partido", periodo }).select("id").single()),
    );
    const ganadores = intentos.flatMap((r, i) => (r.data ? [{ id: r.data.id, cliente: vecinos[i].cliente }] : []));
    for (const { id, cliente } of ganadores) await cliente.rpc("cancelar_reserva", { reserva: id });

    expect(ganadores).toHaveLength(1);
    for (const { error } of intentos.filter((r) => r.error)) expect(["23P01", "40P01"]).toContain(error!.code);
  }
});

test("máximo 2 solicitudes en revisión, con el mensaje de la base de datos", async ({}, info) => {
  test.skip(info.project.name !== "computadora", "No depende de la pantalla");
  const { cliente } = await vecinoListo();
  const pedir = (inicio: string, fin: string) =>
    cliente.from("reservas").insert({ motivo: "Partido", periodo: escribirPeriodo(enDias(47), { inicio, fin }) }).select("id").single();
  const primeras = [await pedir("06:00", "08:00"), await pedir("08:00", "10:00")];
  const tercera = await pedir("10:00", "12:00");
  for (const { data } of primeras) await cliente.rpc("cancelar_reserva", { reserva: data!.id });
  expect(primeras.every((r) => r.error === null)).toBe(true);
  expect(tercera.error?.code).toBe("P0001");
  expect(tercera.error?.message).toContain("Ya tienes 2 solicitudes en revisión");
});

test("el calendario público no revela quién reservó", async ({}, info) => {
  test.skip(info.project.name !== "computadora", "No depende de la pantalla");
  const { data, error } = await clienteVisitante().rpc("horarios_ocupados", {
    desde: new Date().toISOString(),
    hasta: new Date(Date.now() + 5 * 86_400_000).toISOString(),
  });
  expect(error).toBeNull();
  expect(data!.length).toBeGreaterThan(0);
  for (const fila of data!) expect(Object.keys(fila).sort()).toEqual(["es_mia", "estado", "fin", "inicio", "motivo"]);
});

// El servidor de pruebas corre en UTC (playwright.config.ts) y aquí el equipo está en Japón.
test.describe("con el equipo en otra zona horaria", () => {
  test.use({ timezoneId: "Asia/Tokyo" });

  test("las horas se ven igual y se guardan en hora de El Salvador", async ({ page }, info) => {
    const dia = grupo(info.project.name, 36, 42);
    const { cliente, id } = await vecinoListo();
    const reserva = await cliente
      .from("reservas")
      .insert({ motivo: "Partido", periodo: `[${dia}T12:00:00-06:00,${dia}T14:00:00-06:00)` })
      .select("id")
      .single();
    expect(reserva.error, `reserva de ${id}`).toBeNull();
    try {
      await page.goto(`/cancha?dia=${dia}`);
      const doce = visible(page, info.project.name === "telefono" ? /^12 a 2 de la tarde/ : /, 12 a 2 de la tarde/);
      await expect(doce.first()).toBeVisible();
      await expect(doce.first()).toBeDisabled();
      const cuatro = visible(page, info.project.name === "telefono" ? /^4 a 6 de la tarde/ : /, 4 a 6 de la tarde/);
      await expect(cuatro.first()).toBeEnabled();
    } finally {
      await cliente.rpc("cancelar_reserva", { reserva: reserva.data!.id });
    }
  });
});

test("se avanza de 6 en 6 días hasta el límite de 60", async ({ page }) => {
  await page.goto("/cancha");
  const cambiar = page.getByRole("navigation", { name: "Cambiar de días" }).filter({ visible: true });
  await expect(cambiar.getByRole("link", { name: "Días anteriores" })).toHaveCount(0);
  await expect(cambiar.getByRole("link", { name: "Volver a hoy" })).toHaveCount(0);
  const estaSemana = await cambiar.getByRole("paragraph").innerText();
  await cambiar.getByRole("link", { name: "Días siguientes" }).click();
  await expect(page).toHaveURL(`/cancha?desde=${enDias(6)}`);
  await expect(cambiar.getByRole("link", { name: "Días anteriores" })).toBeVisible();

  await page.goto(`/cancha?desde=${enDias(300)}`);
  await expect(cambiar.getByRole("link", { name: "Días anteriores" })).toBeVisible();
  await expect(cambiar.getByRole("link", { name: "Días siguientes" })).toHaveCount(0);

  // Desde cualquier fecha, un toque lleva a la semana actual.
  await cambiar.getByRole("link", { name: "Volver a hoy" }).click();
  await expect(page).toHaveURL("/cancha");
  await expect(cambiar.getByRole("paragraph")).toHaveText(estaSemana);
  await expect(cambiar.getByRole("link", { name: "Volver a hoy" })).toHaveCount(0);
});

test("/mis-solicitudes pide entrar", async ({ page }) => {
  await page.goto("/mis-solicitudes");
  await expect(page).toHaveURL("/entrar?volver=%2Fmis-solicitudes");
});
