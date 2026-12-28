import { accesoDirectiva } from "@/lib/directiva";
import { enElSalvador } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { todas } from "@/lib/todas";

/** Todos los datos en un archivo. Se recupera con supabase/restaurar.sql. */
export async function GET() {
  if (!(await accesoDirectiva("/directiva/respaldo"))) return new Response("Solo la directiva puede descargar la copia.", { status: 403 });
  const supabase = await crearClienteServidor();
  const [perfiles, franjas, reservas, avisos, eventos, lugares] = await Promise.all([
    todas((a, b) => supabase.from("perfiles").select("*").order("id").range(a, b)),
    todas((a, b) => supabase.from("franjas").select("*").order("id").range(a, b)),
    todas((a, b) => supabase.from("reservas").select("*").order("id").range(a, b)),
    todas((a, b) => supabase.from("avisos").select("*").order("id").range(a, b)),
    todas((a, b) => supabase.from("eventos").select("*").order("id").range(a, b)),
    todas((a, b) => supabase.from("lugares").select("*").order("id").range(a, b)),
  ]);
  const ahora = new Date();
  const copia = JSON.stringify({ version: 1, creada_en: ahora.toISOString(), perfiles, franjas, reservas, avisos, eventos, lugares }, null, 1)
    // La copia se pega entre $copia$ y $copia$ en restaurar.sql. Sin este cambio, un
    // vecino podría escribir esa marca en un aviso y colar órdenes en la base.
    .replaceAll("$", "\\u0024");
  return new Response(copia, {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="copia-comunidad-${enElSalvador(ahora).dia}.json"`,
      "Cache-Control": "private, no-store",
    },
  });
}
