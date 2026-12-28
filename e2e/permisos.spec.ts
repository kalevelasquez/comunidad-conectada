import { expect, test } from "@playwright/test";
import { clienteConSesion, clienteVisitante, correoNuevo, vecinoListo } from "./apoyo";

// Prueban la base de datos directamente, como lo haría alguien que se salta la interfaz.
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "computadora", "No dependen de la pantalla");
});

/** De 6 a 8 de la mañana en El Salvador (UTC-6), dentro de unos días. */
function periodo(dias: number) {
  const dia = new Date(Date.now() - 6 * 3_600_000 + dias * 86_400_000).toISOString().slice(0, 10);
  return `[${dia}T06:00:00-06:00,${dia}T08:00:00-06:00)`;
}

test("sin perfil completo la base rechaza reservas, avisos y lugares", async () => {
  const { cliente } = await clienteConSesion(correoNuevo());
  const respuestas = await Promise.all([
    cliente.from("reservas").insert({ motivo: "Partido", periodo: periodo(40) }),
    cliente.from("avisos").insert({ categoria: "Ventas", titulo: "Prueba", texto: "Prueba", vence_el: "2099-01-01" }),
    cliente.from("lugares").insert({ tipo: "punto", nombre: "Prueba", lat: 13.6, lng: -89.4 }),
  ]);
  for (const { error } of respuestas) {
    expect(error?.code).toBe("P0001");
    expect(error?.message).toContain("completa tu nombre y teléfono");
  }
});

test("guardar_perfil exige consentimiento, y con él ya se puede reservar", async () => {
  const { cliente, id } = await clienteConSesion(correoNuevo());
  const datos = { nuevo_nombre: "Ana Prueba", nuevo_telefono: "7555 0101" };

  expect((await cliente.rpc("guardar_perfil", { ...datos, acepta: false })).error?.code).toBe("P0001");
  expect((await cliente.rpc("guardar_perfil", { ...datos, nuevo_telefono: "755", acepta: true })).error?.code).toBe("P0001");
  expect((await cliente.rpc("guardar_perfil", { ...datos, acepta: true })).error).toBeNull();

  const reserva = await cliente.from("reservas").insert({ motivo: "Partido", periodo: periodo(41) }).select("id").single();
  expect(reserva.error).toBeNull();
  expect((await cliente.rpc("cancelar_reserva", { reserva: reserva.data!.id })).error).toBeNull();

  // Nadie se da permisos ni cambia la fecha de aceptación por su cuenta.
  expect((await cliente.from("perfiles").update({ rol: "directiva" }).eq("id", id)).error?.code).toBe("42501");
  expect((await cliente.from("perfiles").update({ acepto_datos_en: null }).eq("id", id)).error?.code).toBe("42501");
  expect((await cliente.rpc("asignar_rol", { perfil: id, nuevo: "directiva" })).error?.code).toBe("42501");

  // Solo ve su propio perfil.
  expect((await cliente.from("perfiles").select("id")).data).toEqual([{ id }]);
});

test("un visitante no puede leer perfiles ni reservas, ni guardar un perfil", async () => {
  const visitante = clienteVisitante();
  expect((await visitante.from("perfiles").select("id")).error?.code).toBe("42501");
  expect((await visitante.from("reservas").select("id")).error?.code).toBe("42501");
  const guardar = await visitante.rpc("guardar_perfil", { nuevo_nombre: "X", nuevo_telefono: "75550101", acepta: true });
  expect(guardar.error?.code).toBe("42501");
});

test("un vecino no puede hacer el trabajo de la directiva", async () => {
  const { cliente } = await vecinoListo();
  const { data } = await cliente.from("reservas").insert({ motivo: "Partido", periodo: periodo(44) }).select("id").single();
  try {
    // RLS no devuelve error al actualizar lo que no se puede tocar: simplemente no cambia nada.
    expect((await cliente.from("reservas").update({ estado: "aprobada" }).eq("id", data!.id).select("id")).data).toEqual([]);
    expect((await cliente.from("reservas").select("estado").eq("id", data!.id).single()).data).toEqual({ estado: "pendiente" });

    const otras = [
      cliente.from("reservas").insert({ motivo: "Mantenimiento", periodo: periodo(46) }),
      cliente.from("reservas").insert({ motivo: "Partido", periodo: periodo(46), estado: "aprobada" }),
      cliente.from("reservas").insert({ motivo: "Partido", periodo: periodo(46), nota_directiva: "x" }),
      cliente.from("franjas").insert({ inicio: "20:00", fin: "22:00" }),
    ];
    for (const { error } of await Promise.all(otras)) expect(error?.code).toBe("42501");
    expect((await cliente.from("franjas").delete().gt("id", 0).select("id")).data).toEqual([]);
  } finally {
    await cliente.rpc("cancelar_reserva", { reserva: data!.id });
  }
});
