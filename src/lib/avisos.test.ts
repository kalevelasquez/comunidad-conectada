import { describe, expect, it } from "vitest";
import { erroresDe, esquemaAviso, filtroValido, categorias } from "./avisos";

const hoy = "2027-02-20";
const aviso = { categoria: "Ventas", titulo: "Tamales", texto: "Desde las 7.", fecha: "", vence_el: "2027-02-28" };
const errores = (cambio: Partial<typeof aviso>) => {
  const r = esquemaAviso(hoy).safeParse({ ...aviso, ...cambio });
  return r.success ? {} : erroresDe(r.error);
};

describe("esquemaAviso", () => {
  it("la fecha es opcional", () => {
    expect(esquemaAviso(hoy).parse(aviso).fecha).toBeNull();
    expect(errores({ fecha: "2027-02-25" })).toEqual({});
  });
  it("no publica en el pasado ni más de 90 días", () => {
    expect(errores({ vence_el: "2027-02-19" })).toHaveProperty("vence_el");
    expect(errores({ vence_el: hoy })).toEqual({});
    expect(errores({ vence_el: "2027-05-21" })).toEqual({});
    expect(errores({ vence_el: "2027-05-22" })).toHaveProperty("vence_el");
    expect(errores({ vence_el: "" })).toEqual({ vence_el: "Elige hasta qué día se publica." });
  });
  it("sigue publicado hasta el día en que ocurre", () => {
    expect(errores({ fecha: "2027-03-05" })).toHaveProperty("vence_el");
  });
  it("cuenta el texto sin los espacios de los lados", () => {
    expect(errores({ titulo: "   a   " })).toEqual({ titulo: "Escribe un título." });
  });
});

it("el filtro ignora valores que no existen", () => {
  expect(filtroValido(categorias, "Ventas")).toBe("Ventas");
  expect(filtroValido(categorias, "Otra")).toBeUndefined();
  expect(filtroValido(categorias, ["Ventas"])).toBeUndefined();
});
