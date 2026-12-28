"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { EstadoSolicitud } from "@/components/reserva";
import { esquemaPerfil } from "@/lib/acceso";
import { escribirPeriodo, esquemaSolicitud, motivoEnFrase } from "@/lib/cancha";
import { accesoDirectiva, reservaPorId, reservasEntre } from "@/lib/directiva";
import { enElSalvador, esDia, instante } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import type { Database } from "@/lib/supabase/tipos";

export type Resultado = { error?: string };

const sinPermiso = "Tu cuenta no tiene permiso para hacer esto.";
const sinConexion = "No se pudo guardar. Revisa tu internet y prueba otra vez.";
const cambio = "Esta reserva cambió mientras la veías. Revísala otra vez.";

const esquemaDecision = z.object({
  reserva: z.uuid(),
  nota: z.string().trim().max(300, "Escribe un motivo más corto, de 300 letras o menos.").optional(),
  quedarse: z.literal("si").optional(),
});

type Estado = Database["public"]["Enums"]["estado_reserva"];

/** Cambia el estado solo si sigue siendo el esperado: otra persona de la directiva pudo decidir antes. */
async function cambiarEstado(datos: FormData, desde: Estado[], hacia: Estado): Promise<Resultado> {
  if (!(await accesoDirectiva("/directiva"))) return { error: sinPermiso };
  const revisado = esquemaDecision.safeParse(Object.fromEntries(datos));
  if (!revisado.success) return { error: revisado.error.issues[0].message };
  const { reserva, nota, quedarse } = revisado.data;

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("reservas")
    .update({ estado: hacia, nota_directiva: hacia === "rechazada" ? nota || null : null })
    .eq("id", reserva)
    .in("estado", desde)
    .select("id");

  if (error?.code === "23P01") {
    refresh();
    return { error: await explicarChoque(reserva) };
  }
  if (error) return { error: sinConexion };
  if (data.length === 0) {
    refresh();
    return { error: cambio };
  }
  if (quedarse) {
    refresh();
    return {};
  }
  redirect(`/directiva?hecho=${reserva}`);
}

async function explicarChoque(id: string): Promise<string> {
  const reserva = await reservaPorId(id);
  const [otra] = reserva
    ? await reservasEntre(reserva.inicio, reserva.fin, ["pendiente", "aprobada"])
    : [];
  return otra
    ? `No se puede deshacer: esa hora ya está reservada para ${motivoEnFrase[otra.motivo]}.`
    : "No se puede deshacer: esa hora ya está reservada.";
}

export async function aprobar(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["pendiente"], "aprobada");
}

export async function rechazar(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["pendiente", "aprobada"], "rechazada");
}

/** Devuelve la solicitud de un vecino a «por revisar». */
export async function deshacer(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["aprobada", "rechazada"], "pendiente");
}

/** Para lo que anotó la directiva: reservas en persona y cierres. */
export async function quitar(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["aprobada"], "cancelada");
}

export async function registrarEnPersona(_anterior: EstadoSolicitud, datos: FormData): Promise<EstadoSolicitud> {
  if (!(await accesoDirectiva("/directiva/registrar"))) return { error: sinPermiso };
  const solicitud = esquemaSolicitud.safeParse(Object.fromEntries(datos));
  if (!solicitud.success) return { error: solicitud.error.issues[0].message };
  const contacto = esquemaPerfil
    .pick({ nombre: true, telefono: true })
    .safeParse({ nombre: datos.get("nombre") ?? "", telefono: datos.get("telefono") ?? "" });
  if (!contacto.success) return { error: "Escribe el nombre de la persona y su teléfono con los 8 números." };

  const { dia, franja: idFranja, motivo } = solicitud.data;
  const supabase = await crearClienteServidor();
  const { data: franja } = await supabase.from("franjas").select("inicio, fin").eq("id", idFranja).maybeSingle();
  if (!franja) {
    refresh();
    return { error: "Ese horario cambió. Elige otra hora." };
  }
  // La base de datos no revisa la hora cuando escribe la directiva.
  if (instante(dia, franja.inicio) <= new Date()) {
    refresh();
    return { error: "Esa hora ya pasó. Elige otra." };
  }

  const { data, error } = await supabase
    .from("reservas")
    .insert({
      usuario_id: null,
      contacto_nombre: contacto.data.nombre,
      contacto_telefono: contacto.data.telefono,
      motivo,
      periodo: escribirPeriodo(dia, franja),
      estado: "aprobada",
    })
    .select("id")
    .single();
  if (!error) redirect(`/directiva?hecho=${data.id}`);
  refresh();
  return { error: error.code === "23P01" ? "Alguien acaba de pedir esa hora. Elige otra." : sinConexion };
}

const hora = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d(:00)?$/);
const esquemaCierre = z
  .object({ dia: z.string().refine(esDia), desde: hora, hasta: hora })
  .refine((c) => c.hasta > c.desde);

export async function cerrarCancha(_anterior: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await accesoDirectiva("/directiva/mantenimiento"))) return { error: sinPermiso };
  const cierre = esquemaCierre.safeParse(Object.fromEntries(datos));
  if (!cierre.success) return { error: "Elige el día y las horas otra vez." };
  const { dia, desde, hasta } = cierre.data;
  if (dia < enElSalvador(new Date()).dia) return { error: "Ese día ya pasó. Elige otro." };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("reservas")
    .insert({
      usuario_id: null,
      motivo: "Mantenimiento",
      periodo: escribirPeriodo(dia, { inicio: desde, fin: hasta }),
      estado: "aprobada",
    })
    .select("id")
    .single();
  if (!error) redirect(`/directiva?hecho=${data.id}`);
  refresh();
  return {
    error: error.code === "23P01" ? "Alguien acaba de pedir una de esas horas. Resuélvela primero." : sinConexion,
  };
}

const esquemaFranja = z
  .object({
    id: z.coerce.number().int().positive().optional(),
    inicio: z.string().pipe(hora),
    fin: z.string().pipe(hora),
  })
  .refine((f) => f.fin > f.inicio);

export async function guardarFranja(_anterior: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await accesoDirectiva("/directiva/horarios"))) return { error: sinPermiso };
  const franja = esquemaFranja.safeParse(Object.fromEntries(datos));
  if (!franja.success) return { error: "Escribe las dos horas. La final debe ser después de la primera." };
  const { id, inicio, fin } = franja.data;

  const supabase = await crearClienteServidor();
  const { data, error } = id
    ? await supabase.from("franjas").update({ inicio, fin }).eq("id", id).select("id")
    : await supabase.from("franjas").insert({ inicio, fin }).select("id");
  // 23P01: se cruza con otra. 23505: empieza a la misma hora que otra.
  if (error?.code === "23P01" || error?.code === "23505") {
    return { error: "Ese horario se cruza con otro. Cambia las horas." };
  }
  if (error) return { error: sinConexion };
  if (data.length === 0) {
    refresh();
    return { error: "Ese horario ya no existe." };
  }
  redirect("/directiva/horarios?guardado=si");
}

export async function borrarFranja(_anterior: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await accesoDirectiva("/directiva/horarios"))) return { error: sinPermiso };
  const id = z.coerce.number().int().positive().safeParse(datos.get("id"));
  if (!id.success) return { error: "No encontramos ese horario." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("franjas").delete().eq("id", id.data);
  if (error) return { error: sinConexion };
  redirect("/directiva/horarios?guardado=si");
}
