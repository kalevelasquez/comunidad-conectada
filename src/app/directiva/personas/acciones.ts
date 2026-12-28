"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { accesoDirectiva } from "@/lib/directiva";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import type { Resultado } from "../acciones";

const esquema = z.object({ id: z.uuid(), rol: z.enum(["vecino", "directiva"]) });

/** asignar_rol() comprueba en la base que quien lo pide sea de la directiva y no cambie su propio rol. */
export async function cambiarRol(_anterior: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await accesoDirectiva("/directiva/personas"))) return { error: "Tu cuenta no tiene permiso para hacer esto." };
  const cambio = esquema.safeParse(Object.fromEntries(datos));
  if (!cambio.success) return { error: "No encontramos a esa persona." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("asignar_rol", { perfil: cambio.data.id, nuevo: cambio.data.rol });
  if (error) {
    return { error: error.code === "P0001" ? error.message : "No se pudo guardar. Revisa tu internet y prueba otra vez." };
  }
  redirect("/directiva/personas?guardado=si");
}
