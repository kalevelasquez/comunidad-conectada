import { expect, test } from "@playwright/test";
import { correoNuevo, entrar } from "./apoyo";

test("una persona nueva entra, guarda su perfil y vuelve a lo que estaba haciendo", async ({ page }) => {
  await page.goto(`/entrar?volver=${encodeURIComponent("/cancha?hora=4")}`);
  await entrar(page, correoNuevo());

  await expect(page.getByRole("heading", { name: "Completa tus datos" })).toBeVisible();

  // Sin aceptar no se guarda, y no se pierde lo escrito.
  await page.getByLabel("Tu nombre").fill("Ana Prueba");
  await page.getByLabel("Tu teléfono").fill("75550101");
  await page.getByRole("button", { name: "Guardar mis datos" }).click();
  await expect(page.getByText("Marca la casilla para aceptar")).toBeVisible();
  await expect(page.getByLabel("Tu nombre")).toHaveValue("Ana Prueba");

  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Guardar mis datos" }).click();
  await expect(page).toHaveURL("/cancha?hora=4");

  await page.goto("/entrar");
  await expect(page.getByLabel("Tu nombre")).toHaveValue("Ana Prueba");
  await expect(page.getByLabel("Tu teléfono")).toHaveValue("7555 0101");

  await page.getByRole("button", { name: "Salir de mi cuenta" }).click();
  await expect(page).toHaveURL("/");
  await page.goto("/entrar");
  await expect(page.getByLabel("Tu correo")).toBeVisible();
});

test("los errores dicen qué hacer", async ({ page }) => {
  await page.goto("/entrar");
  await page.getByLabel("Tu correo").fill("ana@");
  await page.getByRole("button", { name: "Enviarme el código" }).click();
  await expect(page.getByText("Revisa tu correo. Debe verse así")).toBeVisible();

  await page.getByLabel("Tu correo").fill(correoNuevo());
  await page.getByRole("button", { name: "Enviarme el código" }).click();
  await page.getByLabel("Código de 6 números").fill("000000");
  await page.getByRole("button", { name: "Entrar", exact: true }).click();
  await expect(page.getByText("El código no es correcto o ya venció")).toBeVisible();

  await page.getByRole("button", { name: "Usar otro correo" }).click();
  await expect(page.getByLabel("Tu correo")).toBeVisible();
});

test("/directiva manda a entrar y rechaza a un vecino", async ({ page }) => {
  await page.goto("/directiva");
  await expect(page).toHaveURL("/entrar?volver=%2Fdirectiva");

  await entrar(page, correoNuevo());
  await expect(page.getByRole("heading", { name: "Completa tus datos" })).toBeVisible();
  await page.goto("/directiva");
  await expect(page.getByText("Tu cuenta no tiene permiso para entrar aquí")).toBeVisible();
  await expect(page.getByText("revisar aquí las solicitudes")).toHaveCount(0);
});

test("/directiva abre para la directiva", async ({ page }, info) => {
  test.skip(info.project.name !== "computadora", "La cuenta de ejemplo es una sola");
  await page.goto("/directiva");
  await entrar(page, "directiva@ejemplo.com");
  await expect(page).toHaveURL("/directiva");
  await expect(page.getByText("revisar aquí las solicitudes")).toBeVisible();
});
