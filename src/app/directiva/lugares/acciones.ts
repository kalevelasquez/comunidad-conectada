"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { erroresDe, type EstadoFormulario, type EstadoPublicacion } from "@/lib/avisos";
import { accesoDirectiva } from "@/lib/directiva";
import { enElSalvador } from "@/lib/fechas";
import { esquemaLugar } from "@/lib/lugares";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import type { Resultado } from "../acciones";

const sinPermiso = "Tu cuenta no tiene permiso para hacer esto.";
const sinConexion = "No se pudo guardar. Revisa tu internet y prueba otra vez.";

const esquemaDecision = z.object({
  id: z.uuid(),
  nota: z.string().trim().max(300, "Escribe un motivo más corto, de 300 letras o menos.").optional(),
  quedarse: z.literal("si").optional(),
});

async function cambiarEstado(datos: FormData, desde: EstadoPublicacion[], hacia: EstadoPublicacion): Promise<Resultado> {
  if (!(await accesoDirectiva("/directiva"))) return { error: sinPermiso };
  const decision = esquemaDecision.safeParse(Object.fromEntries(datos));
  if (!decision.success) return { error: decision.error.issues[0].message };
  const { id, nota, quedarse } = decision.data;

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("lugares")
    .update({
      estado: hacia,
      nota_directiva: hacia === "rechazado" ? nota || null : null,
      ...(hacia === "aprobado" ? { revisado_el: enElSalvador(new Date()).dia } : {}),
    })
    .eq("id", id)
    // Otra persona de la directiva pudo decidir antes.
    .in("estado", desde)
    .select("id");
  // La base no publica un negocio sin permiso de su dueño.
  if (error?.code === "23514") return { error: "Falta el permiso del dueño. Ábrelo en «Cambiar» y marca la casilla." };
  if (error) return { error: sinConexion };
  if (data.length === 0) {
    refresh();
    return { error: "Este lugar cambió mientras lo veías. Revísalo otra vez." };
  }
  if (quedarse) {
    refresh();
    return {};
  }
  redirect(`/directiva?lugar=${id}`);
}

export async function aprobarLugar(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["pendiente"], "aprobado");
}
export async function rechazarLugar(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["pendiente"], "rechazado");
}
export async function deshacerLugar(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["aprobado", "rechazado"], "pendiente");
}
export async function retirarLugar(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["aprobado"], "retirado");
}
export async function publicarLugarOtraVez(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["retirado"], "aprobado");
}

/** Publica un lugar de la directiva o guarda los cambios de uno que ya existe. */
export async function guardarLugar(_anterior: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  if (!(await accesoDirectiva("/directiva/lugares"))) return { error: sinPermiso };
  const lugar = esquemaLugar.safeParse(Object.fromEntries(datos));
  if (!lugar.success) return { errores: erroresDe(lugar.error) };
  const fila = { ...lugar.data, revisado_el: enElSalvador(new Date()).dia };

  const supabase = await crearClienteServidor();
  if (datos.has("id")) {
    const id = z.uuid().safeParse(datos.get("id"));
    if (!id.success) return { error: "No encontramos ese lugar." };
    const { data, error } = await supabase.from("lugares").update(fila).eq("id", id.data).select("id");
    if (error) return { error: sinConexion };
    return data.length > 0 ? { listo: true } : { error: "No encontramos ese lugar." };
  }
  const { error } = await supabase.from("lugares").insert({ ...fila, estado: "aprobado" });
  return error ? { error: sinConexion } : { listo: true };
}
