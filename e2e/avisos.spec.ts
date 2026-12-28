import { expect, test, type Page } from "@playwright/test";
import { enElSalvador, sumarDias } from "../src/lib/fechas";
import { clienteVisitante, correoNuevo, entrar, sesionDirectiva, vecinoListo } from "./apoyo";

const enDias = (cantidad: number) => sumarDias(enElSalvador(new Date()).dia, cantidad);
const unico = (base: string) => `${base} ${crypto.randomUUID().slice(0, 8)}`;
/** Next conserva la página anterior oculta: solo interesa el campo que se ve. */
const campo = (page: Page, nombre: string) => page.getByLabel(nombre, { exact: true }).filter({ visible: true });
const boton = (page: Page, accion: string, nombre: string) =>
  page.getByRole("button", { name: new RegExp(`^${accion}: .*${nombre}`) });

test("proponer un aviso sin haber entrado conserva lo escrito", async ({ page }) => {
  const titulo = unico("Venta");
  await page.goto("/avisos/proponer");
  await page.getByRole("button", { name: "Enviar a la directiva" }).click();
  await expect(page.getByText("Elige de qué trata.")).toBeVisible();
  await expect(page.getByText("Escribe un título.")).toBeVisible();

  await page.getByRole("radio", { name: "Ventas" }).check({ force: true });
  await campo(page, "Título").fill(titulo);
  await campo(page, "Aviso").fill("Desde las 7 de la mañana.");
  await page.getByRole("button", { name: "Enviar a la directiva" }).click();

  await expect(page).toHaveURL(/\/entrar\?volver=/);
  await entrar(page, correoNuevo());
  await page.getByLabel("Tu nombre").fill("Ana Prueba");
  await page.getByLabel("Tu teléfono").fill("75550101");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Guardar mis datos" }).click();

  await expect(page).toHaveURL("/avisos/proponer");
  await expect(campo(page, "Título")).toHaveValue(titulo);
  await page.getByRole("button", { name: "Enviar a la directiva" }).click();
  await expect(page).toHaveURL("/mis-solicitudes?enviada=aviso");
  await expect(page.getByRole("heading", { name: titulo })).toBeVisible();

  // Sin aprobar no lo ve nadie más, ni preguntando directo a la base.
  expect((await clienteVisitante().from("avisos").select("id").eq("titulo", titulo)).data).toEqual([]);
  // El borrador ya no hace falta.
  await page.goto("/avisos/proponer");
  await expect(campo(page, "Título")).toHaveValue("");
});

test("filtra los avisos y los eventos", async ({ page }) => {
  await page.goto("/avisos");
  await expect(page.getByRole("heading", { name: "Corte de agua de ejemplo" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Proponer un aviso" })).toHaveCount(1);
  await page.getByRole("link", { name: "Ventas" }).click();
  await expect(page).toHaveURL("/avisos?categoria=Ventas");
  await expect(page.getByRole("heading", { name: "Corte de agua de ejemplo" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: "Ventas" })).toHaveAttribute("aria-current", "true");

  await page.goto("/eventos");
  await expect(page.getByRole("heading", { name: "Partido de ejemplo" })).toBeVisible();
  await page.getByRole("link", { name: "Actividades" }).click();
  await expect(page.getByRole("heading", { name: "Partido de ejemplo" })).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "Jornada de ejemplo" })).toBeVisible();
});

test("un aviso que no existe lo dice con claridad", async ({ page }) => {
  for (const id of [crypto.randomUUID(), "cualquier-cosa"]) {
    await page.goto(`/avisos/${id}`);
    await expect(page.getByRole("heading", { name: "Este aviso ya no está publicado" })).toBeVisible();
  }
});

test("la base limita los avisos de un vecino", async ({}, info) => {
  test.skip(info.project.name !== "computadora", "No depende de la pantalla");
  const { cliente } = await vecinoListo();
  const aviso = { categoria: "Ventas" as const, titulo: "Prueba", texto: "Prueba", vence_el: enDias(5) };
  const insertar = (cambio: object) => cliente.from("avisos").insert({ ...aviso, ...cambio });
  for (const cambio of [{ estado: "aprobado" }, { destacado: true }, { nota_directiva: "x" }]) {
    expect((await insertar(cambio)).error?.code).toBe("42501");
  }
  expect((await insertar({ vence_el: enDias(91) })).error?.code).toBe("P0001");
  expect((await insertar({ vence_el: enDias(-1) })).error?.code).toBe("P0001");

  // Cinco a la vez: solo entran tres.
  const respuestas = await Promise.all(Array.from({ length: 5 }, () => insertar({})));
  expect(respuestas.filter((r) => !r.error)).toHaveLength(3);
  expect(respuestas.find((r) => r.error)?.error?.message).toContain("Ya tienes 3 avisos en revisión");

  expect((await cliente.from("avisos").update({ estado: "aprobado" }).eq("titulo", "Prueba").select("id")).data).toEqual([]);
  expect((await cliente.from("eventos").insert({ tipo: "Partido", titulo: "Prueba", lugar: "Prueba", inicio: `${enDias(3)}T10:00:00-06:00` })).error?.code).toBe("42501");
});

test.describe("la directiva", () => {
  test.use({ storageState: sesionDirectiva });

  test("aprueba un aviso, se comparte con vista previa y después se retira", async ({ page, request, context }) => {
    const titulo = unico("Rifa");
    const { cliente } = await vecinoListo(unico("Rosa"));
    const { data, error } = await cliente
      .from("avisos")
      .insert({ categoria: "Comunidad", titulo, texto: "Junto a la cancha.", vence_el: enDias(6) })
      .select("id")
      .single();
    expect(error).toBeNull();
    const ruta = `/avisos/${data!.id}`;

    await page.goto("/directiva");
    await boton(page, "Aprobar", titulo).click();
    await expect(page.getByRole("status").filter({ hasText: `Publicaste el aviso: ${titulo}` })).toBeVisible();
    await boton(page, "Deshacer", titulo).click();
    await expect(page.getByRole("status").filter({ hasText: "volvió a quedar por revisar" })).toBeVisible();
    await boton(page, "Aprobar", titulo).click();
    await expect(page.getByRole("status").filter({ hasText: "Publicaste el aviso" })).toBeVisible();

    // Como lo pide WhatsApp: los datos deben venir dentro de <head>.
    const html = await (await request.get(ruta, { headers: { "User-Agent": "WhatsApp/2.23.20.0" } })).text();
    const cabeza = html.slice(0, html.indexOf("</head>"));
    expect(cabeza).toContain(`property="og:title" content="${titulo}"`);
    expect(cabeza).toContain('property="og:description" content="Junto a la cancha."');
    const imagen = /property="og:image" content="([^"]+)"/.exec(cabeza)?.[1].replaceAll("&amp;", "&");
    const respuesta = await request.get(imagen!);
    expect(respuesta.status()).toBe(200);
    expect(respuesta.headers()["content-type"]).toBe("image/png");

    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.addInitScript(() => Object.defineProperty(navigator, "share", { value: undefined }));
    await page.goto(ruta);
    await page.getByRole("button", { name: /^Compartir/ }).click();
    await expect(page.getByText("Copiamos el enlace.")).toBeVisible();
    expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(new URL(ruta, page.url()).toString());

    await page.goto("/directiva/avisos");
    await boton(page, "Retirar", titulo).click();
    await expect(boton(page, "Publicar otra vez", titulo)).toBeVisible();
    await page.goto(ruta);
    await expect(page.getByRole("heading", { name: "Este aviso ya no está publicado" })).toBeVisible();
  });

  test("rechaza un aviso con motivo y el vecino lo puede leer", async ({ page }) => {
    const titulo = unico("Anuncio");
    const { cliente } = await vecinoListo();
    const { data } = await cliente.from("avisos").insert({ categoria: "Ventas", titulo, texto: "Prueba", vence_el: enDias(6) }).select("id").single();
    await page.goto("/directiva");
    await boton(page, "Rechazar", titulo).click();
    await page.getByLabel("¿Por qué no la apruebas?").fill("Falta el lugar.");
    await page.getByRole("button", { name: "Sí, rechazar" }).click();
    await expect(page.getByRole("status").filter({ hasText: `Rechazaste el aviso: ${titulo}` })).toBeVisible();
    expect((await cliente.from("avisos").select("estado, nota_directiva").eq("id", data!.id).single()).data).toEqual({
      estado: "rechazado",
      nota_directiva: "Falta el lugar.",
    });
  });

  test("publica un aviso importante, lo cambia y lo retira", async ({ page }) => {
    const titulo = unico("Importante");
    await page.goto("/directiva/avisos/nuevo");
    await page.getByRole("radio", { name: "Servicios" }).check({ force: true });
    await campo(page, "Título").fill(titulo);
    await campo(page, "Aviso").fill("Prueba.");
    await page.getByRole("checkbox", { name: /importante/ }).check();
    await page.getByRole("button", { name: "Publicar" }).click();
    await expect(page).toHaveURL("/directiva/avisos?guardado=si");

    // Al volver, el formulario está vacío y se puede usar otra vez.
    await page.getByRole("link", { name: "Publicar un aviso" }).click();
    await expect(campo(page, "Título")).toHaveValue("");
    await expect(page.getByRole("button", { name: "Publicar", exact: true })).toBeEnabled();
    await page.getByRole("link", { name: "Volver al panel" }).click();
    await page.getByRole("link", { name: "Administrar avisos" }).click();

    await page.getByRole("link", { name: `Cambiar: ${titulo}` }).click();
    await expect(page.getByRole("checkbox", { name: /importante/ })).toBeChecked();
    await campo(page, "Aviso").fill("Texto corregido.");
    await page.getByRole("button", { name: "Guardar los cambios" }).click();
    await expect(page).toHaveURL("/directiva/avisos?guardado=si");
    const publico = await clienteVisitante().from("avisos").select("texto, destacado").eq("titulo", titulo);
    expect(publico.data).toEqual([{ texto: "Texto corregido.", destacado: true }]);

    await boton(page, "Retirar", titulo).click();
    await expect(boton(page, "Publicar otra vez", titulo)).toBeVisible();
  });

  test("agrega, cambia y borra un evento, y avisa si la cancha no está apartada", async ({ page }) => {
    const titulo = unico("Torneo");
    await page.goto("/directiva/eventos/nuevo");
    await page.getByRole("radio", { name: "Partido" }).check({ force: true });
    await campo(page, "Título").fill(titulo);
    await campo(page, "Día").fill(enDias(50));
    await campo(page, "Hora").fill("08:30");
    await campo(page, "Lugar").fill("En la cancha");
    await page.getByRole("button", { name: "Agregar el evento" }).click();
    await expect(page).toHaveURL("/directiva/eventos?guardado=si");
    await expect(page.getByRole("link", { name: `Apartar la cancha: ${titulo}` })).toHaveAttribute(
      "href",
      new RegExp(`/directiva/registrar\\?dia=${enDias(50)}&franja=\\d+`),
    );

    await page.getByRole("link", { name: "Agregar un evento" }).click();
    await expect(campo(page, "Título")).toHaveValue("");
    await page.goBack();

    await page.getByRole("link", { name: `Cambiar: ${titulo}` }).click();
    await expect(campo(page, "Hora")).toHaveValue("08:30");
    await campo(page, "Lugar").fill("Entrada principal");
    await page.getByRole("button", { name: "Guardar los cambios" }).click();
    await expect(page).toHaveURL("/directiva/eventos?guardado=si");
    await expect(page.getByRole("link", { name: `Apartar la cancha: ${titulo}` })).toHaveCount(0);

    await boton(page, "Borrar", titulo).click();
    await page.getByRole("button", { name: "Sí, borrar" }).click();
    await expect(page.getByRole("heading", { name: titulo })).toHaveCount(0);
    expect((await clienteVisitante().from("eventos").select("id").eq("titulo", titulo)).data).toEqual([]);
  });

  test("da y quita el acceso a la directiva", async ({ page }) => {
    const nombre = unico("Elena");
    const { cliente, id } = await vecinoListo(nombre);
    const rol = async () => (await cliente.from("perfiles").select("rol").eq("id", id).single()).data?.rol;
    await page.goto("/directiva/personas");
    await page.getByLabel("Nombre o teléfono").fill(nombre);
    await page.getByRole("button", { name: "Buscar" }).click();
    await boton(page, "Dar acceso a la directiva", nombre).click();
    await page.getByRole("button", { name: "Sí, dar acceso" }).click();
    await expect(boton(page, "Quitar de la directiva", nombre)).toBeVisible();
    expect(await rol()).toBe("directiva");
    await boton(page, "Quitar de la directiva", nombre).click();
    await page.getByRole("button", { name: "Sí, quitar" }).click();
    await expect(boton(page, "Quitar de la directiva", nombre)).toHaveCount(0);
    await expect.poll(rol).toBe("vecino");
  });
});
