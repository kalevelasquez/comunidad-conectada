import { afterEach, describe, expect, it, vi } from "vitest";
import { armar, claveUnica, enviarLote, type Correo } from "./correo";

const correo: Correo = {
  id: 1, correo: "ana@ejemplo.com", nombre: "Ana", titulo: "Corte de agua", texto: "Mañana.\nTodo el día.",
  enlace: "/avisos/1", urgente: false, tipo: "aviso", baja_token: "abc",
};
const ajustes = { sitio: "https://ejemplo.com/", remitente: "Comunidad <a@ejemplo.com>", clave: "clave", url: "https://resend.invalid" };
const respuestas = (...lista: (number | Error)[]) => {
  const falso = vi.fn(async () => {
    const r = lista.shift() ?? 200;
    if (r instanceof Error) throw r;
    return new Response("detalle", { status: r });
  });
  vi.stubGlobal("fetch", falso);
  return falso;
};
const enviar = (cantidad: number) => enviarLote(Array.from({ length: cantidad }, (_, i) => ({ ...correo, id: i + 1 })), ajustes, 0);
afterEach(() => vi.unstubAllGlobals());

describe("armar", () => {
  it("no deja que lo escrito por un vecino cambie el correo", () => {
    const c = armar({ ...correo, titulo: 'Hola\r\nBcc: x@x.com <img src=x onerror="a()">', nombre: "<b>Ana</b>" }, ajustes);
    expect(c.subject).not.toMatch(/[\r\n]/);
    expect(c.html).not.toMatch(/<img|<b>/);
  });
  it("lleva el enlace de baja a la vista y para el botón de Gmail", () => {
    const c = armar(correo, ajustes);
    expect(c.text).toContain("https://ejemplo.com/baja?token=abc");
    expect(c.html).toContain("https://ejemplo.com/baja?token=abc");
    expect(c.headers["List-Unsubscribe"]).toBe("<https://ejemplo.com/baja/ya?token=abc>");
    expect(c.html).toContain("Mañana.<br>Todo el día.");
  });
  it("marca lo urgente en el asunto", () => {
    expect(armar({ ...correo, urgente: true }, ajustes).subject).toBe("URGENTE: Corte de agua");
  });
});

describe("enviarLote", () => {
  it("una dirección mala no detiene a las demás", async () => {
    respuestas(200, 422, 200);
    expect((await enviar(3)).map((r) => r.que)).toEqual(["enviado", "fallido", "enviado"]);
  });
  it("si se acaba el cupo, devuelve el resto sin intentarlo", async () => {
    const falso = respuestas(200, 429);
    expect((await enviar(4)).map((r) => r.que)).toEqual(["enviado", "devolver", "devolver", "devolver"]);
    expect(falso).toHaveBeenCalledTimes(2);
  });
  it("reintenta después si Resend o la red fallan", async () => {
    respuestas(500, new Error("sin red"), 409);
    expect((await enviar(3)).map((r) => r.que)).toEqual(["reintentar", "reintentar", "reintentar"]);
  });
  it("usa la misma clave para el mismo correo y otra si cambió", async () => {
    expect(await claveUnica(1, "a")).toBe(await claveUnica(1, "a"));
    expect(await claveUnica(1, "a")).not.toBe(await claveUnica(1, "b"));
    expect(await claveUnica(1, "a")).not.toBe(await claveUnica(2, "a"));
  });
});
