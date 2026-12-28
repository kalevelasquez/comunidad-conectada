import { describe, expect, it } from "vitest";
import { esSeccionActual, secciones } from "./secciones";

describe("esSeccionActual", () => {
  it("marca Inicio solo en la portada", () => {
    expect(esSeccionActual("/", "/")).toBe(true);
    expect(esSeccionActual("/", "/cancha")).toBe(false);
  });

  it("marca la sección también en sus páginas internas", () => {
    expect(esSeccionActual("/avisos", "/avisos")).toBe(true);
    expect(esSeccionActual("/avisos", "/avisos/123")).toBe(true);
  });

  it("no confunde rutas que empiezan igual", () => {
    expect(esSeccionActual("/mapa", "/mapas")).toBe(false);
  });

  it("nunca marca dos secciones a la vez", () => {
    for (const { ruta } of secciones) {
      expect(secciones.filter((s) => esSeccionActual(s.ruta, ruta))).toHaveLength(1);
    }
  });
});
