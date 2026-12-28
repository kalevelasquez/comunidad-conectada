import { enElSalvador, sumarDias, textoDia } from "./fechas";

export const DIAS_VISIBLES = 30;

/**
 * Compara dos momentos tal como los escribe la base («2027-02-20T14:00:00.123456+00:00»).
 * Como texto y no como Date, que pierde los microsegundos y repetiría la última como nueva.
 * Sin fecha de la última visita, nada es nuevo.
 */
export const esNueva = (creada: string, vistasEn: string | null) => vistasEn !== null && creada > vistasEn;

/** «Hoy», «Ayer» o «Sábado 20 de febrero». */
export function cuando(creada: string, hoy: string): string {
  const { dia } = enElSalvador(new Date(creada));
  if (dia === hoy) return "Hoy";
  return dia === sumarDias(hoy, -1) ? "Ayer" : textoDia(dia);
}

/** Lo urgente que sigue vigente va arriba. Lo demás queda en el orden en que llegó. */
export function ordenarNotificaciones<T extends { urgente: boolean; vence_el: string | null }>(lista: T[], hoy: string): T[] {
  const arriba = (n: T) => n.urgente && !yaPaso(n, hoy);
  return [...lista.filter(arriba), ...lista.filter((n) => !arriba(n))];
}

export const yaPaso = (n: { vence_el: string | null }, hoy: string) => n.vence_el !== null && n.vence_el < hoy;

/** Nombre completo para lectores de pantalla: «Notificaciones, 2 nuevas». */
export const nombreCampana = (nuevas: number) =>
  nuevas === 0 ? "Notificaciones" : `Notificaciones, ${nuevas} ${nuevas === 1 ? "nueva" : "nuevas"}`;
