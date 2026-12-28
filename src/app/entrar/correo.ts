"use server";

import { crearClienteServidor } from "@/lib/supabase/servidor";

export type EstadoCorreo = { elegido: boolean | null; error?: string };

export async function elegirCorreo(anterior: EstadoCorreo, datos: FormData): Promise<EstadoCorreo> {
  const respuesta = datos.get("acepta");
  if (respuesta !== "si" && respuesta !== "no") return anterior;
  const acepta = respuesta === "si";
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("guardar_correo_avisos", { acepta });
  if (error) {
    return {
      elegido: anterior.elegido,
      error: error.code === "42501" ? "Entra otra vez con tu cuenta para elegir." : "No se pudo guardar. Revisa tu internet y prueba otra vez.",
    };
  }
  return { elegido: acepta };
}
