import "server-only";
import { io } from "next/cache";
import { construirCalendario, elegirDias, motivos } from "./cancha";
import { diasEntre, enElSalvador, esDia, instante, sumarDias } from "./fechas";
import { crearClienteServidor } from "./supabase/servidor";

type Parametros = Record<string, string | string[] | undefined>;

async function leerDias(dias: string[], ahora: Date) {
  const supabase = await crearClienteServidor();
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
  return construirCalendario(dias, franjas.data, ocupados.data, ahora);
}

/** Días con el estado de cada hora, a partir de los parámetros de la dirección. */
export async function cargarCalendario(parametros: Parametros) {
  await io();
  const ahora = new Date();
  const { dias, anterior, siguiente } = elegirDias(enElSalvador(ahora).dia, parametros.desde ?? parametros.dia);
  const dia = dias.find((d) => d === parametros.dia);
  return {
    dias: await leerDias(dias, ahora),
    anterior,
    siguiente,
    inicial: {
      dia,
      franja: dia ? Number(parametros.franja) || undefined : undefined,
      motivo: motivos.find((m) => m === parametros.motivo),
    },
  };
}

/** Siete días seguidos desde hoy, o desde otro día de las próximas 8 semanas, para imprimir. */
export async function cargarSemana(desde: unknown) {
  await io();
  const ahora = new Date();
  const hoy = enElSalvador(ahora).dia;
  const semana = esDia(desde) ? Math.min(Math.max(Math.floor(diasEntre(hoy, desde) / 7), 0), 7) : 0;
  const primero = sumarDias(hoy, semana * 7);
  return {
    dias: await leerDias(Array.from({ length: 7 }, (_, i) => sumarDias(primero, i)), ahora),
    anterior: semana > 0 ? sumarDias(primero, -7) : null,
    siguiente: semana < 7 ? sumarDias(primero, 7) : null,
  };
}
