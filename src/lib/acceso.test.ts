import { describe, expect, it } from "vitest";
import { enlaceEntrar, esquemaCodigo, esquemaCorreo, esquemaPerfil, rutaSegura } from "./acceso";

describe("rutaSegura", () => {
  it("conserva la página y lo que la persona ya eligió", () => {
    expect(rutaSegura("/cancha?dia=2027-02-20&hora=4")).toBe("/cancha?dia=2027-02-20&hora=4");
  });

  it.each([
    "https://malo.com",
    "//malo.com",
    "/\\malo.com",
    "/\t/malo.com",
    "/.//malo.com",
    "javascript:alert(1)",
    "",
    undefined,
    ["/a"],
  ])("rechaza %j", (valor) => {
    expect(rutaSegura(valor)).toBe("/");
  });

  it("sobrevive al viaje de ida y vuelta por el enlace", () => {
    const volver = "/cancha?dia=2027-02-20&hora=4";
    const enlace = new URL(enlaceEntrar(volver), "http://localhost");
    expect(rutaSegura(enlace.searchParams.get("volver"))).toBe(volver);
  });
});

describe("formularios", () => {
  it("ordena el correo", () => {
    expect(esquemaCorreo.parse("  Ana@Ejemplo.com ")).toBe("ana@ejemplo.com");
    expect(esquemaCorreo.safeParse("ana@").success).toBe(false);
  });

  it("acepta el código con espacios y exige 6 números", () => {
    expect(esquemaCodigo.parse("123 456")).toBe("123456");
    expect(esquemaCodigo.safeParse("12345").success).toBe(false);
    expect(esquemaCodigo.safeParse("12345a").success).toBe(false);
  });

  it.each([
    ["75550101", "7555 0101"],
    ["7555-0101", "7555 0101"],
    ["+1 202 555 0101", "+1 202 555 0101"],
  ])("guarda el teléfono %s como %s", (escrito, guardado) => {
    expect(esquemaPerfil.parse({ nombre: "Ana", telefono: escrito, acepta: "si" }).telefono).toBe(guardado);
  });

  it("exige teléfono completo y consentimiento", () => {
    expect(esquemaPerfil.safeParse({ nombre: "Ana", telefono: "7555", acepta: "si" }).success).toBe(false);
    expect(esquemaPerfil.safeParse({ nombre: "Ana", telefono: "llámame 75550101", acepta: "si" }).success).toBe(false);
    expect(esquemaPerfil.safeParse({ nombre: "Ana", telefono: "75550101" }).success).toBe(false);
  });
});
