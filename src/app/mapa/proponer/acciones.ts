"use server";

import { redirect } from "next/navigation";
import { enlaceEntrar } from "@/lib/acceso";
import { erroresDe, type EstadoFormulario } from "@/lib/avisos";
import { esquemaLugar } from "@/lib/lugares";
import { obtenerPerfil } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export async function proponerLugar(_anterior: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const lugar = esquemaLugar.safeParse(Object.fromEntries(datos));
  if (!lugar.success) return { errores: erroresDe(lugar.error) };

  // El borrador queda guardado en el teléfono mientras la persona entra.
  const perfil = await obtenerPerfil();
  if (!perfil?.completo) redirect(enlaceEntrar("/mapa/proponer"));

  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("lugares").insert(lugar.data);
  if (!error) return { listo: true };
  return { error: error.code === "P0001" ? error.message : "No pudimos enviar el lugar. Revisa tu internet y prueba otra vez." };
}
