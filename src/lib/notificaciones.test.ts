import { describe, expect, it } from "vitest";
import { cuando, esNueva, nombreCampana, ordenarNotificaciones, yaPaso } from "./notificaciones";

const hoy = "2027-02-20";

describe("notificaciones", () => {
  it("distingue por microsegundos cuál es nueva", () => {
    expect(esNueva("2027-02-20T14:00:00.123457+00:00", "2027-02-20T14:00:00.123456+00:00")).toBe(true);
    expect(esNueva("2027-02-20T14:00:00.123456+00:00", "2027-02-20T14:00:00.123456+00:00")).toBe(false);
    // Postgres quita los ceros del final.
    expect(esNueva("2027-02-20T14:00:00.12+00:00", "2027-02-20T14:00:00.123+00:00")).toBe(false);
    expect(esNueva("2027-02-20T14:00:00.1+00:00", "2027-02-20T14:00:00+00:00")).toBe(true);
    expect(esNueva("2027-02-20T14:00:00+00:00", null)).toBe(false);
  });
  it("dice el día en El Salvador, no en UTC", () => {
    expect(cuando("2027-02-21T03:00:00+00:00", hoy)).toBe("Hoy");
    expect(cuando("2027-02-20T03:00:00+00:00", hoy)).toBe("Ayer");
    expect(cuando("2027-02-15T18:00:00+00:00", hoy)).toBe("Lunes 15 de febrero");
  });
  it("pone arriba lo urgente solo mientras sigue vigente", () => {
    const lista = [
      { id: 1, urgente: false, vence_el: null },
      { id: 2, urgente: true, vence_el: "2027-02-19" },
      { id: 3, urgente: true, vence_el: hoy },
    ];
    expect(ordenarNotificaciones(lista, hoy).map((n) => n.id)).toEqual([3, 1, 2]);
    expect(yaPaso(lista[1], hoy)).toBe(true);
    expect(yaPaso(lista[2], hoy)).toBe(false);
  });
  it("nombra la campana en singular y plural", () => {
    expect([0, 1, 2].map(nombreCampana)).toEqual(["Notificaciones", "Notificaciones, 1 nueva", "Notificaciones, 2 nuevas"]);
  });
});
