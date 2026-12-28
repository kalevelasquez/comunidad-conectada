import { z } from "zod";
import { DIAS_VISIBLES } from "@/lib/notificaciones";
import { crearClienteServidor } from "@/lib/supabase/servidor";

/**
 * Lo que necesita la campana. Se pide desde el navegador y no va dentro de la página:
 * el modo sin internet guarda páginas, y ahí no debe quedar nada personal.
 */
export type RespuestaCampana = { cuenta: true; nuevas: number } | { cuenta: false; fechas: string[]; ahora: string };

const responder = (datos: RespuestaCampana | { error: string }, status = 200) =>
  Response.json(datos, { status, headers: { "Cache-Control": "private, no-store" } });

export async function GET() {
  const supabase = await crearClienteServidor();
  const { data: sesion } = await supabase.auth.getClaims();
  if (sesion?.claims) {
    const { data, error } = await supabase.rpc("contar_no_vistas");
    return error ? responder({ error: "No se pudo contar." }, 503) : responder({ cuenta: true, nuevas: data });
  }
  const ahora = new Date();
  const { data, error } = await supabase
    .from("notificaciones")
    .select("creada_en")
    .gt("creada_en", new Date(ahora.getTime() - DIAS_VISIBLES * 86_400_000).toISOString())
    .order("creada_en", { ascending: false })
    .limit(100);
  if (error) return responder({ error: "No se pudo contar." }, 503);
  return responder({ cuenta: false, fechas: data.map((n) => n.creada_en), ahora: ahora.toISOString().replace("Z", "+00:00") });
}

const esquema = z.object({ hasta: z.iso.datetime({ offset: true }) });

/** Marca como vistas las que la persona ya tuvo en pantalla. */
export async function POST(request: Request) {
  const datos = esquema.safeParse(await request.json().catch(() => null));
  if (!datos.success) return responder({ error: "Falta la fecha." }, 400);
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("marcar_vistas", { hasta: datos.data.hasta });
  return error ? responder({ error: "No se pudo guardar." }, 503) : new Response(null, { status: 204 });
}
