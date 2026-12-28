import { createBrowserClient } from "@supabase/ssr";
import { entornoSupabase } from "./entorno";
import type { Database } from "./tipos";

/** Cliente para componentes con "use client". */
export function crearClienteNavegador() {
  const { url, clave } = entornoSupabase();
  return createBrowserClient<Database>(url, clave);
}
