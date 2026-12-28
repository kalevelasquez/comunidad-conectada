/**
 * Fechas y horas de la comunidad, siempre en America/El_Salvador.
 * Un "día" es un texto "2027-02-20" y una "hora" es "14:00:00", como en la base de datos.
 * Nada aquí depende de la zona horaria del teléfono ni del servidor (Vercel usa UTC).
 */
const zona = "America/El_Salvador";
/** El Salvador no cambia de hora en verano. fechas.test.ts lo comprueba. */
const desfase = "-06:00";

const diasSemana = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const meses = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

const formatoLocal = new Intl.DateTimeFormat("en-CA", {
  timeZone: zona,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

/** Día y hora que marca un reloj en El Salvador en ese instante. */
export function enElSalvador(instante: Date): { dia: string; hora: string } {
  const p = Object.fromEntries(formatoLocal.formatToParts(instante).map(({ type, value }) => [type, value]));
  return { dia: `${p.year}-${p.month}-${p.day}`, hora: `${p.hour}:${p.minute}` };
}

/** Instante exacto de un día y una hora de El Salvador. */
export function instante(dia: string, hora: string): Date {
  return new Date(`${dia}T${hora.slice(0, 5)}:00${desfase}`);
}

export function esDia(valor: unknown): valor is string {
  if (typeof valor !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(valor)) return false;
  const fecha = new Date(`${valor}T00:00:00Z`);
  return !Number.isNaN(fecha.getTime()) && fecha.toISOString().startsWith(valor);
}

export function sumarDias(dia: string, cantidad: number): string {
  const fecha = new Date(`${dia}T00:00:00Z`);
  fecha.setUTCDate(fecha.getUTCDate() + cantidad);
  return fecha.toISOString().slice(0, 10);
}

export function diasEntre(desde: string, hasta: string): number {
  return Math.round((Date.parse(`${hasta}T00:00:00Z`) - Date.parse(`${desde}T00:00:00Z`)) / 86_400_000);
}

function partes(dia: string) {
  const [anio, mes, numero] = dia.split("-").map(Number);
  return { anio, mes: meses[mes - 1], numero, semana: diasSemana[new Date(`${dia}T00:00:00Z`).getUTCDay()] };
}

/** { semana: "Sábado", numero: 20 } */
export function nombreDia(dia: string) {
  const { semana, numero } = partes(dia);
  return { semana, numero };
}

/** «Sábado 20 de febrero» */
export function textoDia(dia: string): string {
  const { semana, numero, mes } = partes(dia);
  return `${semana} ${numero} de ${mes}`;
}

/** «Febrero de 2027» */
export function textoMes(dia: string): string {
  const { mes, anio } = partes(dia);
  return `${mes[0].toUpperCase()}${mes.slice(1)} de ${anio}`;
}

/** «Del 20 al 25 de febrero de 2027» */
export function textoRango(desde: string, hasta: string): string {
  const a = partes(desde);
  const b = partes(hasta);
  const inicio =
    a.anio !== b.anio ? `${a.numero} de ${a.mes} de ${a.anio}` : a.mes !== b.mes ? `${a.numero} de ${a.mes}` : a.numero;
  return `Del ${inicio} al ${b.numero} de ${b.mes} de ${b.anio}`;
}

function parteDelDia(minutos: number): string {
  if (minutos < 12 * 60) return "de la mañana";
  return minutos < 18 * 60 ? "de la tarde" : "de la noche";
}

/** «6 de la mañana», «12 del mediodía» */
export function textoHora(hora: string): string {
  const [horas, minutos] = hora.split(":").map(Number);
  if (horas === 12 && minutos === 0) return "12 del mediodía";
  return `${horas % 12 || 12}${minutos ? `:${String(minutos).padStart(2, "0")}` : ""} ${parteDelDia(horas * 60 + minutos)}`;
}

/** «12 a 2 de la tarde», «11 de la mañana a 1 de la tarde» */
export function textoHoras(inicio: string, fin: string): string {
  const minutos = (hora: string) => Number(hora.slice(0, 2)) * 60 + Number(hora.slice(3, 5));
  const numero = (total: number) => {
    const resto = total % 60;
    return `${Math.floor(total / 60) % 12 || 12}${resto ? `:${String(resto).padStart(2, "0")}` : ""}`;
  };
  const a = minutos(inicio);
  const b = minutos(fin);
  // «10 a 12 de la mañana»: el final pertenece a la parte del día que termina ahí.
  const parteA = parteDelDia(a);
  const parteB = parteDelDia(b - 1);
  return parteA === parteB
    ? `${numero(a)} a ${numero(b)} ${parteA}`
    : `${numero(a)} ${parteA} a ${numero(b)} ${parteB}`;
}
