import { describe, expect, it } from "vitest";
import { erroresDe } from "./avisos";
import { enlaceComoLlegar, esquemaLugar, numerar, type Lugar } from "./lugares";

const tienda = { tipo: "negocio", nombre: "Tienda", direccion: "Calle 1", horario: "", telefono: "", dueno_autoriza: "si", lat: "13.7", lng: "-89.4" };
const errores = (cambio: object) => {
  const r = esquemaLugar.safeParse({ ...tienda, ...cambio });
  return r.success ? {} : erroresDe(r.error);
};

describe("esquemaLugar", () => {
  it("un negocio necesita permiso del dueño y un punto no", () => {
    expect(errores({})).toEqual({});
    expect(errores({ dueno_autoriza: undefined })).toHaveProperty("dueno_autoriza");
    expect(errores({ tipo: "punto", dueno_autoriza: undefined })).toEqual({});
  });
  it("pide marcar el mapa y no acepta otro país", () => {
    expect(errores({ lat: "", lng: "" })).toEqual({ lat: "Marca el lugar en el mapa.", lng: "Marca el lugar en el mapa." });
    expect(errores({ lat: "40.4" })).toHaveProperty("lat");
    expect(errores({ lng: "x" })).toHaveProperty("lng");
  });
  it("el teléfono es opcional y queda ordenado", () => {
    expect(esquemaLugar.parse({ ...tienda, telefono: "75550101" }).telefono).toBe("7555 0101");
    expect(errores({ telefono: "755" })).toHaveProperty("telefono");
  });
});

it("numera primero los puntos importantes", () => {
  const lugar = (id: string, tipo: Lugar["tipo"]) => ({ id, tipo }) as Lugar;
  const r = numerar([lugar("a", "negocio"), lugar("b", "punto"), lugar("c", "negocio"), lugar("d", "punto")]);
  expect(r.map((l) => `${l.numero}${l.id}`)).toEqual(["1b", "2d", "3a", "4c"]);
});

it("el enlace para llegar lleva la coma codificada", () => {
  expect(enlaceComoLlegar({ lat: 13.7, lng: -89.4 })).toBe("https://www.google.com/maps/dir/?api=1&destination=13.7%2C-89.4");
});
