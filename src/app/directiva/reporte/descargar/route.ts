import type { NextRequest } from "next/server";
import { leerPeriodo } from "@/lib/cancha";
import { accesoDirectiva } from "@/lib/directiva";
import { instante } from "@/lib/fechas";
import { crearCsv, rangoDelMes, type Dato } from "@/lib/reporte";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { todas } from "@/lib/todas";

const palabra = (estado: string) => `${estado[0].toUpperCase()}${estado.slice(1)}`;

export async function GET(request: NextRequest) {
  if (!(await accesoDirectiva("/directiva/reporte"))) return new Response("Solo la directiva puede descargar el reporte.", { status: 403 });
  const mes = request.nextUrl.searchParams.get("mes");
  const rango = rangoDelMes(mes);
  if (!rango) return new Response("Elige un mes.", { status: 400 });

  const desde = instante(rango.primero, "00:00");
  const hasta = instante(rango.siguiente, "00:00");
  const [a, b] = [desde.toISOString(), hasta.toISOString()];
  const supabase = await crearClienteServidor();
  const [reservas, avisos, eventos] = await Promise.all([
    todas((i, j) => supabase.from("reservas").select("id, motivo, estado, periodo").overlaps("periodo", `[${a},${b})`).order("id").range(i, j)),
    todas((i, j) => supabase.from("avisos").select("id, categoria, estado").gte("creado_en", a).lt("creado_en", b).order("id").range(i, j)),
    todas((i, j) => supabase.from("eventos").select("id, tipo").gte("inicio", a).lt("inicio", b).order("id").range(i, j)),
  ]);

  const datos: Dato[] = [
    // Una reserva que cruza la medianoche cuenta en el mes en que empieza.
    ...reservas.filter((r) => leerPeriodo(r.periodo).inicio >= desde).map((r): Dato => ({ que: "Reservas", tipo: r.motivo, estado: palabra(r.estado) })),
    ...avisos.map((r): Dato => ({ que: "Avisos", tipo: r.categoria, estado: palabra(r.estado) })),
    ...eventos.map((r): Dato => ({ que: "Eventos", tipo: r.tipo, estado: "Programado" })),
  ];
  return new Response(crearCsv(datos), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="reporte-${mes}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
