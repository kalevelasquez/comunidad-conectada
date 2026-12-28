import "server-only";
import { cache } from "react";
import { crearClienteServidor } from "./supabase/servidor";

/**
 * Perfil de quien tiene la sesión abierta, o null.
 * Úsalo dentro de <Suspense>. Una petición lo consulta una sola vez.
 */
export const obtenerPerfil = cache(async () => {
  const supabase = await crearClienteServidor();
  // getClaims verifica la firma. getSession no: nunca lo uses en el servidor.
  const { data } = await supabase.auth.getClaims();
  if (!data?.claims) return null;

  const { data: perfil, error } = await supabase
    .from("perfiles")
    .select("id, nombre, telefono, rol, acepto_datos_en, creado_en")
    .eq("id", data.claims.sub)
    .maybeSingle();
  if (error) throw new Error(`No se pudo leer el perfil: ${error.message}`);
  if (!perfil) return null;

  return {
    ...perfil,
    correo: data.claims.email ?? "",
    completo: Boolean(perfil.nombre.trim() && perfil.telefono.trim() && perfil.acepto_datos_en),
  };
});
