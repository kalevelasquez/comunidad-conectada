"use server";

import { redirect } from "next/navigation";
import { enlaceEntrar } from "@/lib/acceso";
import { erroresDe, esquemaAviso, type EstadoFormulario } from "@/lib/avisos";
import { enElSalvador } from "@/lib/fechas";
import { obtenerPerfil } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export async function proponerAviso(_anterior: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  const aviso = esquemaAviso(enElSalvador(new Date()).dia).safeParse(Object.fromEntries(datos));
  if (!aviso.success) return { errores: erroresDe(aviso.error) };

  // El borrador queda guardado en el teléfono mientras la persona entra.
  const perfil = await obtenerPerfil();
  if (!perfil?.completo) redirect(enlaceEntrar("/avisos/proponer"));

  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("avisos").insert({ ...aviso.data, urgente: datos.get("urgente") === "si" });
  if (!error) return { listo: true };
  return { error: error.code === "P0001" ? error.message : "No pudimos enviar tu aviso. Revisa tu internet y prueba otra vez." };
}
