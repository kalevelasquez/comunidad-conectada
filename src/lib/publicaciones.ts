import "server-only";
import type { DatosAviso, EstadoPublicacion } from "./avisos";
import { crearClienteServidor } from "./supabase/servidor";

const columnas = "id, categoria, titulo, texto, fecha, vence_el, destacado, urgente, enviar_correo, estado, nota_directiva, autor:perfiles(nombre, telefono)";

/** Avisos que administra la directiva, los más nuevos primero. */
export async function avisosDirectiva(estados: EstadoPublicacion[]) {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("avisos")
    .select(columnas)
    .in("estado", estados)
    .order("creado_en", { ascending: false })
    .limit(200);
  if (error) throw new Error(`No se pudieron leer los avisos: ${error.message}`);
  return data;
}

export type AvisoDirectiva = Awaited<ReturnType<typeof avisosDirectiva>>[number];

export async function avisoPorId(id: string): Promise<AvisoDirectiva | null> {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.from("avisos").select(columnas).eq("id", id).maybeSingle();
  return data;
}

export const datosDeAviso = (a: AvisoDirectiva): DatosAviso => ({
  categoria: a.categoria,
  titulo: a.titulo,
  texto: a.texto,
  fecha: a.fecha ?? "",
  vence_el: a.vence_el,
  destacado: a.destacado,
  urgente: a.urgente,
  enviar_correo: a.enviar_correo,
});
