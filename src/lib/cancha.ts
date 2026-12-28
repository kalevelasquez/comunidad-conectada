import { z } from "zod";
import { diasEntre, enElSalvador, esDia, instante, nombreDia, sumarDias, textoDia, textoHora, textoHoras } from "./fechas";
import type { Database } from "./supabase/tipos";

export const DIAS_VISIBLES = 6;
/** La base de datos rechaza lo que esté a más de 60 días. */
const DIAS_RESERVABLES = 60;

/** Motivos que puede elegir un vecino. «Mantenimiento» es solo de la directiva. */
export const motivos = ["Partido", "Entreno", "Torneo", "Evento comunal"] as const;

/** Para completar frases como «reservada para un partido». */
export const motivoEnFrase: Record<Database["public"]["Enums"]["motivo_reserva"], string> = {
  Partido: "un partido",
  Entreno: "un entreno",
  Torneo: "un torneo",
  "Evento comunal": "un evento comunal",
  Mantenimiento: "mantenimiento",
};

export type Franja = Database["public"]["Tables"]["franjas"]["Row"];
type Ocupado = Database["public"]["Functions"]["horarios_ocupados"]["Returns"][number];

export type EstadoHora = "libre" | "ocupada" | "en-revision" | "tuya" | "pasada";
export type Hora = { franja: number; inicio: string; texto: string; estado: EstadoHora };
export type Dia = { dia: string; semana: string; numero: number; texto: string; horas: Hora[] };

/** Grupo de días que se ve, y cuáles son el anterior y el siguiente. */
export function elegirDias(hoy: string, pedido: unknown) {
  const ultimo = DIAS_RESERVABLES - DIAS_VISIBLES;
  const distancia = esDia(pedido) ? diasEntre(hoy, pedido) : 0;
  const inicio = Math.min(Math.max(Math.floor(distancia / DIAS_VISIBLES) * DIAS_VISIBLES, 0), ultimo);
  return {
    dias: Array.from({ length: DIAS_VISIBLES }, (_, i) => sumarDias(hoy, inicio + i)),
    anterior: inicio > 0 ? sumarDias(hoy, inicio - DIAS_VISIBLES) : null,
    siguiente: inicio < ultimo ? sumarDias(hoy, inicio + DIAS_VISIBLES) : null,
  };
}

export function construirCalendario(dias: string[], franjas: Franja[], ocupados: Ocupado[], ahora: Date): Dia[] {
  return dias.map((dia) => ({
    dia,
    ...nombreDia(dia),
    texto: textoDia(dia),
    horas: franjas.map((franja) => ({
      franja: franja.id,
      inicio: franja.inicio,
      texto: textoHoras(franja.inicio, franja.fin),
      estado: estadoHora(instante(dia, franja.inicio), instante(dia, franja.fin), ocupados, ahora),
    })),
  }));
}

/** «a las 12 del mediodía», «a la 1 de la tarde» */
const aLas = (hora: string) => `${/^(01|13):/.test(hora) ? "a la" : "a las"} ${textoHora(hora)}`;

/** Título y frase de Inicio. El primer día es hoy. */
export function resumenDeHoy(dias: Dia[]): { titulo: string; texto: string } {
  const [hoy, ...siguientes] = dias;
  const [primera, ...otras] = hoy.horas.filter((h) => h.estado === "libre");
  if (primera) {
    const mas =
      otras.length === 0 ? "" : otras.length === 1 ? ` También está libre de ${otras[0].texto}.` : ` Hay ${otras.length} horas libres más.`;
    return { titulo: `Hoy hay cancha libre ${aLas(primera.inicio)}`, texto: `${hoy.texto}.${mas}` };
  }
  for (const [i, dia] of siguientes.entries()) {
    const libre = dia.horas.find((h) => h.estado === "libre");
    if (libre) {
      return {
        titulo: `${i === 0 ? "Mañana" : `El ${dia.semana.toLowerCase()}`} hay cancha libre ${aLas(libre.inicio)}`,
        texto: `${dia.texto}. Hoy ya no quedan horas libres.`,
      };
    }
  }
  return { titulo: "Reserva la cancha", texto: "No quedan horas libres en los próximos días. Busca más adelante." };
}

function estadoHora(inicio: Date, fin: Date, ocupados: Ocupado[], ahora: Date): EstadoHora {
  // Un cierre por mantenimiento puede cubrir varias franjas: basta con que se crucen.
  const cruces = ocupados.filter((o) => new Date(o.inicio) < fin && new Date(o.fin) > inicio);
  if (cruces.some((o) => o.es_mia)) return "tuya";
  if (inicio <= ahora) return "pasada";
  if (cruces.some((o) => o.estado === "aprobada")) return "ocupada";
  return cruces.length > 0 ? "en-revision" : "libre";
}

export const esquemaSolicitud = z.object({
  dia: z.string().refine(esDia, "Elige el día y la hora."),
  franja: z.coerce.number("Elige una hora libre.").int().positive("Elige una hora libre."),
  motivo: z.enum(motivos, "Elige para qué la necesitas."),
});

/** Rango [inicio, fin) con zona horaria, como lo guarda la columna «periodo». */
export function escribirPeriodo(dia: string, franja: Pick<Franja, "inicio" | "fin">): string {
  return `[${instante(dia, franja.inicio).toISOString()},${instante(dia, franja.fin).toISOString()})`;
}

export function leerPeriodo(periodo: unknown): { inicio: Date; fin: Date } {
  const [, inicio, fin] = /^\["?([^",]+)"?,"?([^",)]+)"?\)$/.exec(String(periodo)) ?? [];
  // PostgreSQL escribe «2027-02-20 18:00:00+00»; el formato estándar pide «T» y «+00:00».
  const fecha = (texto = "") => new Date(texto.replace(" ", "T").replace(/([+-]\d{2})$/, "$1:00"));
  const rango = { inicio: fecha(inicio), fin: fecha(fin) };
  if (Number.isNaN(rango.inicio.getTime()) || Number.isNaN(rango.fin.getTime())) {
    throw new Error(`Periodo con formato inesperado: ${String(periodo)}`);
  }
  return rango;
}

export function textoPeriodo({ inicio, fin }: { inicio: Date; fin: Date }) {
  const a = enElSalvador(inicio);
  const b = enElSalvador(fin);
  return { dia: textoDia(a.dia), horas: `De ${textoHoras(a.hora, b.hora)}` };
}
