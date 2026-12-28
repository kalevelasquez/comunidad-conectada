import { esDia, sumarDias, textoMes } from "./fechas";

/** «2027-02» a los días [primero, siguiente mes), o null si no es un mes. */
export function rangoDelMes(mes: unknown): { primero: string; siguiente: string } | null {
  if (typeof mes !== "string" || !esDia(`${mes}-01`)) return null;
  const primero = `${mes}-01`;
  return { primero, siguiente: `${sumarDias(primero, 31).slice(0, 7)}-01` };
}

/** Los últimos 12 meses, del más nuevo al más viejo. */
export function ultimosMeses(hoy: string): { valor: string; nombre: string }[] {
  const meses: { valor: string; nombre: string }[] = [];
  let primero = `${hoy.slice(0, 7)}-01`;
  for (let i = 0; i < 12; i++) {
    meses.push({ valor: primero.slice(0, 7), nombre: textoMes(primero) });
    primero = `${sumarDias(primero, -1).slice(0, 7)}-01`;
  }
  return meses;
}

export type Dato = { que: "Reservas" | "Avisos" | "Eventos"; tipo: string; estado: string };

/** Cuenta los datos iguales. Solo lleva cantidades: ni nombres ni teléfonos. */
export function crearCsv(datos: Dato[]): string {
  const cuentas = new Map<string, number>();
  for (const { que, tipo, estado } of datos) {
    const fila = [que, tipo, estado].join(",");
    cuentas.set(fila, (cuentas.get(fila) ?? 0) + 1);
  }
  const orden = ["Reservas", "Avisos", "Eventos"];
  const lugar = (fila: string) => orden.indexOf(fila.slice(0, fila.indexOf(",")));
  const filas = [...cuentas].sort(([a], [b]) => lugar(a) - lugar(b) || a.localeCompare(b, "es"));
  // La marca del inicio hace que Excel lea bien las tildes.
  return `\uFEFF${["Qué,Tipo,Estado,Cantidad", ...filas.map(([fila, n]) => `${fila},${n}`)].join("\r\n")}\r\n`;
}
