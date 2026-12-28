import "server-only";
import { createServerClient } from "@supabase/ssr";
import { io } from "next/cache";
import { cookies } from "next/headers";
import { cookiesDeSesion, entornoSupabase } from "./entorno";
import type { Database } from "./tipos";

/** Cliente para el servidor. Crea uno por petición: usa la sesión de esa persona. */
export async function crearClienteServidor() {
  const almacen = await cookies();
  // Supabase compara la hora con el vencimiento de la sesión. Esto le dice a Next.js
  // que espere a la visita real y no prepare la página con datos personales por adelantado.
  await io();
  const { url, clave } = entornoSupabase();

  return createServerClient<Database>(url, clave, {
    cookieOptions: cookiesDeSesion,
    cookies: {
      getAll: () => almacen.getAll(),
      setAll(nuevas) {
        try {
          nuevas.forEach(({ name, value, options }) => almacen.set(name, value, options));
        } catch {
          // Un componente de servidor no puede escribir cookies. src/proxy.ts renueva la sesión.
        }
      },
    },
  });
}
