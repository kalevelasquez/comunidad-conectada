import { expect, test } from "@playwright/test";
import { entrar, sesionDirectiva } from "./apoyo";

// Entra una sola vez con la cuenta de ejemplo y guarda la sesión para las demás pruebas.
test("/directiva abre para la directiva", async ({ page }) => {
  await page.goto("/directiva");
  await entrar(page, "directiva@ejemplo.com");
  await expect(page).toHaveURL("/directiva");
  await expect(page.getByRole("heading", { name: "La cancha hoy" })).toBeVisible();
  await page.context().storageState({ path: sesionDirectiva });
});
