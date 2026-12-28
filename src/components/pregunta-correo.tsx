import { obtenerPerfil } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { ElegirCorreo } from "./elegir-correo";

/** Pregunta una vez si quiere los avisos por correo. En «Mi cuenta» sigue a la vista para cambiarlo. */
export async function PreguntaCorreo({ siempre }: { siempre?: boolean }) {
  const perfil = await obtenerPerfil();
  if (!perfil?.completo) return null;
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.from("preferencias").select("correo_avisos").maybeSingle();
  if (error) throw new Error(`No se pudo leer la preferencia de correo: ${error.message}`);
  const elegido = data?.correo_avisos ?? null;
  if (elegido !== null && !siempre) return null;
  return <ElegirCorreo elegido={elegido} correo={perfil.correo} />;
}
