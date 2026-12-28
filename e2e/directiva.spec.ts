import { expect, test, type Page } from "@playwright/test";
import { escribirPeriodo } from "../src/lib/cancha";
import { enElSalvador, sumarDias } from "../src/lib/fechas";
import { clienteVisitante, sesionDirectiva, vecinoListo } from "./apoyo";

test.use({ storageState: sesionDirectiva });

const enDias = (cantidad: number) => sumarDias(enElSalvador(new Date()).dia, cantidad);
const nombreUnico = (base: string) => `${base} ${crypto.randomUUID().slice(0, 8)}`;
const manana = { inicio: "10:00", fin: "12:00" };

type Vecino = Awaited<ReturnType<typeof vecinoListo>>;
async function pedir({ cliente }: Vecino, dia: string, horario = manana) {
  const { data, error } = await cliente
    .from("reservas")
    .insert({ motivo: "Partido", periodo: escribirPeriodo(dia, horario) })
    .select("id")
    .single();
  expect(error).toBeNull();
  return data!.id;
}
const estadoDe = async ({ cliente }: Vecino, id: string) =>
  (await cliente.from("reservas").select("estado, nota_directiva").eq("id", id).single()).data;
const boton = (page: Page, accion: string, nombre: string) =>
  page.getByRole("button", { name: new RegExp(`^${accion}: .*${nombre}`) });

test("solicitar, rechazar con motivo, deshacer, aprobar y ver la hora ocupada", async ({ page }, info) => {
  const nombre = nombreUnico("Carla");
  const vecino = await vecinoListo(nombre);
  const dia = enDias(info.project.name === "telefono" ? 3 : 4);
  const id = await pedir(vecino, dia);
  try {
    await page.goto("/directiva");
    await expect(page.getByRole("heading", { level: 1, name: /por revisar/ })).toBeVisible();
    await boton(page, "Rechazar", nombre).click();
    await page.getByLabel("¿Por qué no la apruebas?").fill("Ese día hay torneo.");
    await page.getByRole("button", { name: "Sí, rechazar" }).click();
    await expect(page.getByRole("status").filter({ hasText: `Rechazaste la solicitud: Partido, ${nombre}` })).toBeVisible();
    expect(await estadoDe(vecino, id)).toEqual({ estado: "rechazada", nota_directiva: "Ese día hay torneo." });

    await boton(page, "Deshacer", nombre).first().click();
    await expect(page.getByRole("status").filter({ hasText: "volvió a quedar por revisar" })).toBeVisible();
    expect(await estadoDe(vecino, id)).toEqual({ estado: "pendiente", nota_directiva: null });

    await boton(page, "Aprobar", nombre).click();
    await expect(page.getByRole("status").filter({ hasText: "Aprobaste la reserva" })).toBeVisible();
    expect((await estadoDe(vecino, id))?.estado).toBe("aprobada");

    const { data } = await clienteVisitante().rpc("horarios_ocupados", {
      desde: `${dia}T10:00:00-06:00`,
      hasta: `${dia}T12:00:00-06:00`,
    });
    expect(data).toMatchObject([{ estado: "aprobada", es_mia: false }]);
  } finally {
    await vecino.cliente.rpc("cancelar_reserva", { reserva: id });
  }
});

test("no deja deshacer un rechazo si otra persona ya tomó la hora", async ({ page }, info) => {
  const nombre = nombreUnico("Diego");
  const [primero, segundo] = [await vecinoListo(nombre), await vecinoListo()];
  const dia = enDias(info.project.name === "telefono" ? 5 : 6);
  await pedir(primero, dia);
  await page.goto("/directiva");
  await boton(page, "Rechazar", nombre).click();
  await page.getByRole("button", { name: "Sí, rechazar" }).click();
  await expect(page.getByRole("status").filter({ hasText: nombre })).toBeVisible();

  const id = await pedir(segundo, dia);
  try {
    await boton(page, "Deshacer", nombre).first().click();
    await expect(page.getByText("No se puede deshacer: esa hora ya está reservada para un partido.").first()).toBeVisible();
  } finally {
    await segundo.cliente.rpc("cancelar_reserva", { reserva: id });
  }
});

test("avisa si la reserva cambió mientras la directiva la veía", async ({ page }, info) => {
  const nombre = nombreUnico("Elsa");
  const vecino = await vecinoListo(nombre);
  const id = await pedir(vecino, enDias(info.project.name === "telefono" ? 9 : 10));
  await page.goto("/directiva");
  await expect(boton(page, "Aprobar", nombre)).toBeVisible();
  await vecino.cliente.rpc("cancelar_reserva", { reserva: id });
  await boton(page, "Aprobar", nombre).click();
  await expect(boton(page, "Aprobar", nombre)).toHaveCount(0);
  expect((await estadoDe(vecino, id))?.estado).toBe("cancelada");
});

test("anota una reserva en persona y la quita", async ({ page }, info) => {
  const nombre = nombreUnico("Fidel");
  await page.goto(`/directiva/registrar?desde=${enDias(info.project.name === "telefono" ? 48 : 54)}`);
  await page.locator("label:visible").filter({ hasText: "Libre" }).first().click();
  await page.locator("label:visible").filter({ hasText: "Torneo" }).click();
  await page.getByLabel("Nombre").fill(nombre);
  await page.getByLabel("Teléfono").fill("755");
  await page.getByRole("button", { name: "Anotar la reserva" }).click();
  await expect(page.getByText("Escribe el nombre de la persona y su teléfono")).toBeVisible();
  await expect(page.getByLabel("Nombre")).toHaveValue(nombre);

  await page.getByLabel("Teléfono").fill("75550103");
  await page.getByRole("button", { name: "Anotar la reserva" }).click();
  await expect(page.getByRole("status").filter({ hasText: `Anotaste la reserva: Torneo, ${nombre}` })).toBeVisible();
  await boton(page, "Quitar", nombre).first().click();
  await expect(page.getByRole("status").filter({ hasText: "Quitaste la reserva" })).toBeVisible();
  await expect(boton(page, "Quitar", nombre)).toHaveCount(0);
});

test("para cerrar la cancha hay que resolver antes las reservas de esas horas", async ({ page }, info) => {
  const nombre = nombreUnico("Gloria");
  const vecino = await vecinoListo(nombre);
  const dia = enDias(info.project.name === "telefono" ? 7 : 8);
  const id = await pedir(vecino, dia);

  try {
    await page.goto("/directiva/mantenimiento");
    await page.getByLabel("Día", { exact: true }).fill(dia);
    await page.getByLabel("Desde").selectOption("08:00:00");
    await page.getByLabel("Hasta").selectOption("12:00:00");
    await page.getByRole("button", { name: "Revisar esas horas" }).click();
    await expect(page.getByRole("heading", { name: "2. Resuelve primero estas reservas" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Cerrar la cancha" })).toHaveCount(0);

    await boton(page, "Rechazar", nombre).click();
    await page.getByRole("button", { name: "Sí, rechazar" }).click();
    await expect(page.getByText("de 8 a 12 de la mañana")).toBeVisible();
    expect(await estadoDe(vecino, id)).toEqual({
      estado: "rechazada",
      nota_directiva: "La cancha estará cerrada por mantenimiento.",
    });
    await page.getByRole("button", { name: "Cerrar la cancha" }).click();
    const hecho = page.getByRole("status").filter({ hasText: "Cerraste la cancha" });
    await expect(hecho).toBeVisible();
    await hecho.locator("..").getByRole("button", { name: /^Quitar/ }).click();
    await expect(page.getByRole("status").filter({ hasText: "Quitaste la reserva: Mantenimiento" })).toBeVisible();
  } finally {
    // Si algo falla a mitad de camino, la hora queda libre para la próxima corrida.
    await vecino.cliente.rpc("cancelar_reserva", { reserva: id });
  }
});

test("agrega, cambia y borra un horario, sin dejar que se crucen", async ({ page }, info) => {
  test.skip(info.project.name !== "computadora", "Los horarios son los mismos para todos");
  await page.goto("/directiva/horarios");
  const nuevo = page.locator("form").filter({ has: page.getByRole("button", { name: "Agregar" }) });
  await nuevo.getByLabel("Empieza").fill("07:00");
  await nuevo.getByLabel("Termina").fill("09:00");
  await nuevo.getByRole("button").click();
  await expect(page.getByText("Ese horario se cruza con otro.")).toBeVisible();

  await nuevo.getByLabel("Empieza").fill("18:00");
  await nuevo.getByLabel("Termina").fill("20:00");
  await nuevo.getByRole("button").click();
  await page.getByRole("button", { name: "Cambiar: 6 a 8 de la noche" }).click();
  await page.locator("form").filter({ has: page.getByRole("button", { name: "Guardar" }) }).getByLabel("Termina").fill("19:00");
  await page.getByRole("button", { name: "Guardar" }).click();
  await page.getByRole("button", { name: "Borrar: 6 a 7 de la noche" }).click();
  await page.getByRole("button", { name: "Sí, borrar" }).click();
  await expect(page.getByRole("heading", { name: "6 a 7 de la noche" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "6 a 8 de la mañana" })).toBeVisible();
});

test("con la letra al 200 % el panel cabe en la pantalla", async ({ page }) => {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send("Page.setFontSizes", { fontSizes: { standard: 32 } });
  for (const ruta of ["/directiva", "/directiva/registrar", "/directiva/mantenimiento", "/directiva/horarios", "/directiva/avisos", "/directiva/avisos/nuevo", "/directiva/eventos", "/directiva/eventos/nuevo", "/directiva/personas", "/directiva/lugares", "/directiva/lugares/nuevo", "/directiva/reporte", "/directiva/imprimir", "/directiva/respaldo"]) {
    await page.goto(ruta);
    await expect(page.locator("main button:visible").first()).toBeVisible();
    await expect(page.getByText(/^(Buscando|Un momento)/)).toHaveCount(0);
    const sobra = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(sobra, ruta).toBeLessThanOrEqual(0);
  }
});
