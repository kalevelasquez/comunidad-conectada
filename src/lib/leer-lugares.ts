import "server-only";
import type { EstadoPublicacion } from "./avisos";
import { centroMapa } from "./configuracion";
import type { DatosLugar } from "./lugares";
import { crearClienteServidor } from "./supabase/servidor";

/** Lugares publicados, en el orden en que se agregaron. */
export async function lugaresPublicados() {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("lugares")
    .select("id, tipo, nombre, direccion, horario, telefono, lat, lng, revisado_el")
    .eq("estado", "aprobado")
    .order("creado_en")
    .order("id");
  if (error) throw new Error(`No se pudieron leer los lugares: ${error.message}`);
  return data;
}

/** Dónde abrir el mapa para marcar un lugar nuevo: el centro confirmado o, si falta, cerca de los publicados. */
export async function centroParaMarcar() {
  if (centroMapa) return centroMapa;
  const lugares = await lugaresPublicados();
  if (lugares.length === 0) return null;
  const promedio = (valores: number[]) => valores.reduce((a, b) => a + b, 0) / valores.length;
  return { lat: promedio(lugares.map((l) => l.lat)), lng: promedio(lugares.map((l) => l.lng)), zoom: 17 };
}

const columnas =
  "id, tipo, nombre, direccion, horario, telefono, lat, lng, dueno_autoriza, estado, nota_directiva, autor:perfiles(nombre, telefono)";

/** Lugares que administra la directiva, los más nuevos primero. */
export async function lugaresDirectiva(estados: EstadoPublicacion[]) {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("lugares")
    .select(columnas)
    .in("estado", estados)
    .order("creado_en", { ascending: false })
    .limit(200);
  if (error) throw new Error(`No se pudieron leer los lugares: ${error.message}`);
  return data;
}

export type LugarDirectiva = Awaited<ReturnType<typeof lugaresDirectiva>>[number];

export async function lugarPorId(id: string): Promise<LugarDirectiva | null> {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.from("lugares").select(columnas).eq("id", id).maybeSingle();
  return data;
}

export const datosDeLugar = ({ tipo, nombre, direccion, horario, telefono, dueno_autoriza, lat, lng }: LugarDirectiva): DatosLugar => ({
  tipo, nombre, direccion, horario, telefono, dueno_autoriza, lat, lng,
});
