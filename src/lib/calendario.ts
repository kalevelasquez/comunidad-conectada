import "server-only";
import { construirCalendario, elegirDias, motivos } from "./cancha";
import { enElSalvador, instante, sumarDias } from "./fechas";
import { crearClienteServidor } from "./supabase/servidor";

type Parametros = Record<string, string | string[] | undefined>;

/** Días con el estado de cada hora, a partir de los parámetros de la dirección. */
export async function cargarCalendario(parametros: Parametros) {
  const supabase = await crearClienteServidor();
  const ahora = new Date();
  const { dias, anterior, siguiente } = elegirDias(enElSalvador(ahora).dia, parametros.desde ?? parametros.dia);

  const [franjas, ocupados] = await Promise.all([
    supabase.from("franjas").select("id, inicio, fin").order("inicio"),
    supabase.rpc("horarios_ocupados", {
      desde: instante(dias[0], "00:00").toISOString(),
      hasta: instante(sumarDias(dias[dias.length - 1], 1), "00:00").toISOString(),
    }),
  ]);
  if (franjas.error || ocupados.error) {
    throw new Error(`No se pudo leer el calendario: ${(franjas.error ?? ocupados.error)?.message}`);
  }

  const dia = dias.find((d) => d === parametros.dia);
  return {
    dias: construirCalendario(dias, franjas.data, ocupados.data, ahora),
    anterior,
    siguiente,
    inicial: {
      dia,
      franja: dia ? Number(parametros.franja) || undefined : undefined,
      motivo: motivos.find((m) => m === parametros.motivo),
    },
  };
}
