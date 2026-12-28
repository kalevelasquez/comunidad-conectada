import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { cookiesDeSesion, entornoSupabase } from "@/lib/supabase/entorno";

/**
 * Renueva la sesión antes de cada página. No decide permisos: eso lo hacen
 * cada página y, sobre todo, las reglas RLS de la base de datos.
 */
export async function proxy(request: NextRequest) {
  let respuesta = NextResponse.next({ request });
  const { url, clave } = entornoSupabase();

  const supabase = createServerClient(url, clave, {
    cookieOptions: cookiesDeSesion,
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(nuevas, encabezados) {
        nuevas.forEach(({ name, value }) => request.cookies.set(name, value));
        respuesta = NextResponse.next({ request });
        nuevas.forEach(({ name, value, options }) => respuesta.cookies.set(name, value, options));
        // Evitan que un servidor intermedio guarde la sesión y se la dé a otra persona.
        Object.entries(encabezados).forEach(([nombre, valor]) => respuesta.headers.set(nombre, valor));
      },
    },
  });

  // No quites esta línea ni pongas código antes: es la que renueva la sesión.
  await supabase.auth.getClaims();

  return respuesta;
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|sw\\.js|manifest\\.webmanifest|sin-conexion|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)"],
};
