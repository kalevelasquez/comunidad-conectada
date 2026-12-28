"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { erroresDe, esquemaAviso, type EstadoFormulario, type EstadoPublicacion } from "@/lib/avisos";
import { accesoDirectiva } from "@/lib/directiva";
import { enElSalvador } from "@/lib/fechas";
import { avisoPorId } from "@/lib/publicaciones";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import type { Resultado } from "../acciones";

const sinPermiso = "Tu cuenta no tiene permiso para hacer esto.";
const sinConexion = "No se pudo guardar. Revisa tu internet y prueba otra vez.";
const cambio = "Este aviso cambió mientras lo veías. Revísalo otra vez.";

const esquemaDecision = z.object({
  id: z.uuid(),
  nota: z.string().trim().max(300, "Escribe un motivo más corto, de 300 letras o menos.").optional(),
  quedarse: z.literal("si").optional(),
});

async function cambiarEstado(datos: FormData, desde: EstadoPublicacion[], hacia: EstadoPublicacion, extra: { urgente?: boolean; enviar_correo?: boolean } = {}): Promise<Resultado> {
  if (!(await accesoDirectiva("/directiva"))) return { error: sinPermiso };
  const decision = esquemaDecision.safeParse(Object.fromEntries(datos));
  if (!decision.success) return { error: decision.error.issues[0].message };
  const { id, nota, quedarse } = decision.data;

  if (hacia === "aprobado") {
    const aviso = await avisoPorId(id);
    if (aviso && aviso.vence_el < enElSalvador(new Date()).dia) {
      return { error: "Este aviso ya venció. Cámbiale la fecha para publicarlo." };
    }
  }

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("avisos")
    .update({ estado: hacia, nota_directiva: hacia === "rechazado" ? nota || null : null, ...extra })
    .eq("id", id)
    // Otra persona de la directiva pudo decidir antes.
    .in("estado", desde)
    .select("id");
  if (error) return { error: sinConexion };
  if (data.length === 0) {
    refresh();
    return { error: cambio };
  }
  if (quedarse) {
    refresh();
    return {};
  }
  redirect(`/directiva?aviso=${id}`);
}

export async function aprobarAviso(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["pendiente"], "aprobado", { urgente: datos.get("urgente") === "si", enviar_correo: datos.get("enviar_correo") === "si" });
}
export async function rechazarAviso(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["pendiente"], "rechazado");
}
export async function deshacerAviso(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["aprobado", "rechazado"], "pendiente");
}
export async function retirarAviso(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["aprobado"], "retirado");
}
export async function publicarOtraVez(_anterior: Resultado, datos: FormData) {
  return cambiarEstado(datos, ["retirado"], "aprobado");
}

/** Publica un aviso de la directiva o guarda los cambios de uno que ya existe. */
export async function guardarAviso(_anterior: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  if (!(await accesoDirectiva("/directiva/avisos"))) return { error: sinPermiso };
  const aviso = esquemaAviso(enElSalvador(new Date()).dia).safeParse(Object.fromEntries(datos));
  if (!aviso.success) return { errores: erroresDe(aviso.error) };
  const marcada = (nombre: string) => datos.get(nombre) === "si";
  const fila = { ...aviso.data, destacado: marcada("destacado"), urgente: marcada("urgente"), enviar_correo: marcada("enviar_correo") };

  const supabase = await crearClienteServidor();
  if (datos.has("id")) {
    const id = z.uuid().safeParse(datos.get("id"));
    if (!id.success) return { error: "No encontramos ese aviso." };
    const { data, error } = await supabase.from("avisos").update(fila).eq("id", id.data).select("id");
    if (error) return { error: sinConexion };
    return data.length > 0 ? { listo: true } : { error: "No encontramos ese aviso." };
  }
  const { error } = await supabase.from("avisos").insert({ ...fila, estado: "aprobado" });
  return error ? { error: sinConexion } : { listo: true };
}
