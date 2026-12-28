import "server-only";
import { cache } from "react";
import { z } from "zod";
import { enElSalvador } from "./fechas";
import { crearClienteServidor } from "./supabase/servidor";

/** Aviso publicado y vigente, o null. La página, sus datos y su imagen comparten la consulta. */
export const leerAviso = cache(async (id: string) => {
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("avisos")
    .select("id, categoria, titulo, texto, fecha, destacado")
    .eq("id", id)
    .eq("estado", "aprobado")
    .gte("vence_el", enElSalvador(new Date()).dia)
    .maybeSingle();
  if (error) throw new Error(`No se pudo leer el aviso: ${error.message}`);
  return data;
});
