import { expect, test, type Page } from "@playwright/test";
import { enElSalvador, instante, sumarDias } from "../src/lib/fechas";
import { clienteDirectiva, clienteVisitante, correoNuevo, entrar, sesionDirectiva, vecinoListo } from "./apoyo";

const enDias = (cantidad: number) => sumarDias(enElSalvador(new Date()).dia, cantidad);
const unico = (base: string) => `${base} ${crypto.randomUUID().slice(0, 8)}`;
const campana = (page: Page) => page.getByRole("banner").getByRole("link", { name: /^Notificaciones/ });
const fila = (page: Page, texto: string) => page.getByRole("listitem").filter({ hasText: texto, visible: true });
const boton = (page: Page, accion: string, nombre: string) =>
  page.getByRole("button", { name: new RegExp(`^${accion}: .*${nombre}`) });

test("un aviso urgente llega a todos y la respuesta solo a quien lo propuso", async ({ page, browser }) => {
  const titulo = unico("Corte");
  const visitante = await (await browser.newContext({ storageState: { cookies: [], origins: [] } })).newPage();
  await visitante.goto("/");
  await expect.poll(() => visitante.evaluate(() => localStorage.getItem("notificaciones-vistas"))).not.toBeNull();

  await page.goto("/entrar?volver=/avisos/proponer");
  await entrar(page, correoNuevo());
  await page.getByLabel("Tu nombre").fill("Ana Prueba");
  await page.getByLabel("Tu teléfono").fill("75550101");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Guardar mis datos" }).click();
  await expect(page).toHaveURL("/avisos/proponer");
  await page.getByRole("radio", { name: "Servicios" }).check({ force: true });
  await page.getByLabel("Título", { exact: true }).fill(titulo);
  await page.getByLabel("Aviso", { exact: true }).fill("Mañana no habrá energía eléctrica.");
  await page.getByRole("checkbox", { name: /Es urgente/ }).check();
  await page.getByRole("button", { name: "Enviar a la directiva" }).click();
  await expect(page).toHaveURL("/mis-solicitudes?enviada=aviso");

  const directiva = await (await browser.newContext({ storageState: sesionDirectiva })).newPage();
  await directiva.goto("/notificaciones");
  await expect(fila(directiva, titulo)).toContainText("Aviso urgente por revisar");
  await directiva.goto("/directiva");
  const tarjeta = directiva.locator("div.rounded-tarjeta").filter({ hasText: titulo }).filter({ has: directiva.getByRole("checkbox") }).last();
  await expect(tarjeta.getByRole("checkbox", { name: "Publicar como urgente" })).toBeChecked();
  for (const accion of ["Aprobar", "Deshacer", "Aprobar"]) {
    await boton(directiva, accion, titulo).click();
    const frase = accion === "Aprobar" ? "Publicaste el aviso" : "volvió a quedar por revisar";
    await expect(directiva.getByRole("status").filter({ hasText: frase })).toBeVisible();
  }

  await visitante.goto("/");
  await expect(visitante.getByRole("region", { name: "Avisos urgentes" }).getByRole("link", { name: titulo })).toBeVisible();
  await expect(campana(visitante)).toHaveAccessibleName(/^Notificaciones, \d+ nuevas?$/);
  await campana(visitante).click();
  await expect(fila(visitante, titulo)).toHaveCount(1);
  await expect(fila(visitante, titulo)).toContainText("Urgente");
  await expect(fila(visitante, titulo)).toContainText("Nueva");
  await expect(visitante.getByText("Publicamos tu aviso")).toHaveCount(0);

  await campana(page).click();
  const respuesta = fila(page, titulo).filter({ hasText: "Publicamos tu aviso" });
  await expect(respuesta).toContainText("Nueva");
  // La etiqueta sigue ahí mientras se lee, y ya no cuenta como nueva la próxima vez.
  await page.waitForResponse((r) => r.url().endsWith("/notificaciones/nuevas") && r.request().method() === "POST");
  await expect(respuesta).toContainText("Nueva");
  await page.reload();
  await expect(respuesta).toBeVisible();
  await expect(respuesta).not.toContainText("Nueva");
});

test("la directiva puede quitarle lo urgente a una propuesta", async ({ browser }, info) => {
  test.skip(info.project.name !== "computadora", "No depende de la pantalla");
  const titulo = unico("Rifa");
  const { cliente } = await vecinoListo();
  expect((await cliente.from("avisos").insert({ categoria: "Ventas", titulo, texto: "Junto a la cancha.", vence_el: enDias(3), urgente: true })).error).toBeNull();
  const page = await (await browser.newContext({ storageState: sesionDirectiva })).newPage();
  await page.goto("/directiva");
  const casilla = page.locator("div.rounded-tarjeta").filter({ hasText: titulo }).filter({ has: page.getByRole("checkbox") }).last().getByRole("checkbox", { name: "Publicar como urgente" });
  await casilla.uncheck();
  await boton(page, "Aprobar", titulo).click();
  await expect(page.getByRole("status").filter({ hasText: "Publicaste el aviso" })).toBeVisible();
  const { data } = await clienteVisitante().from("notificaciones").select("urgente").eq("titulo", titulo);
  expect(data).toEqual([{ urgente: false }]);
});

test("reservas y lugares avisan a cada quien, y la base cuida lo demás", async ({}, info) => {
  test.skip(info.project.name !== "computadora", "No depende de la pantalla");
  const directiva = clienteDirectiva();
  const visitante = clienteVisitante();
  const [ana, beto] = await Promise.all([vecinoListo("Ana Prueba"), vecinoListo("Beto Prueba")]);

  let reserva: string | undefined;
  for (let dia = 59; dia > 30 && !reserva; dia--) {
    const periodo = `[${instante(enDias(dia), "14:00").toISOString()},${instante(enDias(dia), "16:00").toISOString()})`;
    reserva = (await ana.cliente.from("reservas").insert({ usuario_id: ana.id, motivo: "Partido", periodo }).select("id").maybeSingle()).data?.id;
  }
  const nombre = unico("Tienda");
  const lugar = await ana.cliente.from("lugares").insert({ tipo: "punto", nombre, lat: 13.7, lng: -89.2 }).select("id").single();
  expect(lugar.error).toBeNull();

  const leer = async (cliente: typeof directiva) =>
    (await cliente.from("notificaciones").select("tipo, titulo, texto").or(`reserva_id.eq.${reserva},lugar_id.eq.${lugar.data!.id}`).order("titulo")).data;
  expect(await leer(directiva)).toMatchObject([{ titulo: "Lugar por revisar", texto: nombre }, { titulo: "Reserva por revisar" }]);
  expect(await leer(ana.cliente)).toEqual([]);

  await directiva.from("reservas").update({ estado: "aprobada" }).eq("id", reserva!);
  await directiva.from("lugares").update({ estado: "rechazado", nota_directiva: "Falta la calle" }).eq("id", lugar.data!.id);
  expect(await leer(ana.cliente)).toEqual([
    { tipo: "respuesta", titulo: "No publicamos tu lugar", texto: `${nombre}. Motivo: Falta la calle` },
    { tipo: "respuesta", titulo: "Tu reserva fue aprobada", texto: expect.stringMatching(/^Partido, \S+ \d+ de \S+, a las 2 de la tarde$/) },
  ]);
  for (const otro of [directiva, beto.cliente, visitante]) expect(await leer(otro)).toEqual([]);

  // Marcar como vistas solo cambia lo propio, y nunca hacia el futuro.
  expect((await ana.cliente.rpc("contar_no_vistas")).data).toBeGreaterThanOrEqual(2);
  expect((await ana.cliente.rpc("marcar_vistas", { hasta: "2099-01-01T00:00:00+00:00" })).error).toBeNull();
  const vistas = (await ana.cliente.from("preferencias").select("notificaciones_vistas_en").single()).data!.notificaciones_vistas_en;
  expect(Date.parse(vistas)).toBeLessThan(Date.now() + 60_000);
  expect((await beto.cliente.from("preferencias").select("usuario_id")).data).toEqual([]);

  // Cancelar retira la respuesta, que ya no es cierta.
  expect((await ana.cliente.rpc("cancelar_reserva", { reserva: reserva! })).error).toBeNull();
  expect(await leer(ana.cliente)).toHaveLength(1);

  // Nadie escribe notificaciones a mano, ni la directiva.
  for (const cliente of [visitante, ana.cliente, directiva]) {
    const falsa = await cliente.from("notificaciones").insert({ clave: "x", tipo: "aviso", titulo: "x", texto: "x", enlace: "/" });
    expect(falsa.error?.code).toBe("42501");
    expect((await cliente.from("notificaciones").delete().eq("titulo", "x")).error?.code).toBe("42501");
  }
  expect((await visitante.from("preferencias").select("usuario_id")).error?.code).toBe("42501");
});
