/** Dirección y clave PÚBLICA de Supabase. La clave secreta nunca se usa en esta aplicación. */
export function entornoSupabase() {
  // Next.js solo reemplaza estas variables si se escriben completas.
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const clave = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  if (!url || !clave) {
    throw new Error(
      "Faltan NEXT_PUBLIC_SUPABASE_URL o NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY. Revisa .env.local o las variables de Vercel.",
    );
  }
  return { url, clave };
}

/**
 * La sesión solo la usa el servidor: con httpOnly, ningún código de la página puede leerla.
 * "secure" exige HTTPS, que en la computadora de desarrollo no hay.
 */
export const cookiesDeSesion = {
  httpOnly: true,
  secure: Boolean(process.env.NEXT_PUBLIC_SITE_URL?.startsWith("https://")),
};
