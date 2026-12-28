import { readFileSync } from "node:fs";
import { expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../src/lib/supabase/tipos";

export const puerto = 3100;
export const supabaseLocal = "http://127.0.0.1:54321";
const correosLocal = "http://127.0.0.1:54324";
/** Clave pública de fábrica: es igual en todas las instalaciones locales de Supabase. */
export const claveLocal = "sb_publishable_ACJWlzQHlZjBrEguHvfOxg_3BJgxAaH";

/** Sesión de la directiva. Playwright vacía esta carpeta en cada corrida y Git la ignora. */
export const sesionDirectiva = "test-results/directiva.json";

export const correoNuevo = () => `prueba-${crypto.randomUUID()}@ejemplo.com`;

/** Lee el último código en el buzón de pruebas. */
export async function leerCodigo(correo: string, desde: number): Promise<string> {
  let codigo = "";
  await expect
    .poll(
      async () => {
        const consulta = encodeURIComponent(`to:"${correo}"`);
        const { messages } = await (await fetch(`${correosLocal}/api/v1/search?query=${consulta}`)).json();
        const mensaje = messages.find((m: { Created: string }) => Date.parse(m.Created) >= desde);
        if (!mensaje) return "";
        const { Text, HTML } = await (await fetch(`${correosLocal}/api/v1/message/${mensaje.ID}`)).json();
        expect(HTML, "el correo trae un código, no un enlace").not.toContain("<a ");
        codigo = /\b\d{6}\b/.exec(Text)?.[0] ?? "";
        return codigo;
      },
      { timeout: 15_000 },
    )
    .toMatch(/^\d{6}$/);
  return codigo;
}

export async function entrar(page: Page, correo: string) {
  const desde = Date.now() - 1000;
  await page.getByLabel("Tu correo").fill(correo);
  await page.getByRole("button", { name: "Enviarme el código" }).click();
  await expect(page.getByLabel("Código de 6 números")).toBeVisible();
  await page.getByLabel("Código de 6 números").fill(await leerCodigo(correo, desde));
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
}

export const clienteVisitante = () =>
  createClient<Database>(supabaseLocal, claveLocal, { auth: { persistSession: false } });

/** Sesión directa contra la base de datos, sin pasar por la interfaz. */
export async function clienteConSesion(correo: string) {
  const cliente = clienteVisitante();
  const desde = Date.now() - 1000;
  const envio = await cliente.auth.signInWithOtp({ email: correo });
  expect(envio.error).toBeNull();
  const { data, error } = await cliente.auth.verifyOtp({
    email: correo,
    token: await leerCodigo(correo, desde),
    type: "email",
  });
  expect(error).toBeNull();
  return { cliente, id: data.user!.id };
}

/** Vecino nuevo con su perfil completo, listo para reservar. */
export async function vecinoListo(nombre = "Vecino Prueba") {
  const sesion = await clienteConSesion(correoNuevo());
  const { error } = await sesion.cliente.rpc("guardar_perfil", {
    nuevo_nombre: nombre,
    nuevo_telefono: "7555 0101",
    acepta: true,
  });
  expect(error).toBeNull();
  return sesion;
}

/** La sesión de la directiva que guardó preparar.setup.ts, leída de sus cookies. */
export function clienteDirectiva() {
  const { cookies } = JSON.parse(readFileSync(sesionDirectiva, "utf8")) as { cookies: { name: string; value: string }[] };
  const texto = cookies
    .filter((c) => /-auth-token(\.\d+)?$/.test(c.name))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }))
    .map((c) => c.value)
    .join("");
  const { access_token } = JSON.parse(Buffer.from(texto.replace(/^base64-/, ""), "base64url").toString());
  return createClient<Database>(supabaseLocal, claveLocal, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${access_token}` } },
  });
}
