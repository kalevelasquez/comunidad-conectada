"use server";

import { darDeBaja, type ResultadoBaja } from "@/lib/baja";

export async function confirmarBaja(_anterior: ResultadoBaja | null, datos: FormData): Promise<ResultadoBaja> {
  return darDeBaja(datos.get("token"));
}
