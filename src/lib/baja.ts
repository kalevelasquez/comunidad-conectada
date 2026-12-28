import "server-only";
import { z } from "zod";
import { crearClienteServidor } from "./supabase/servidor";

export type ResultadoBaja = "listo" | "invalido" | "error";

export async function darDeBaja(token: unknown): Promise<ResultadoBaja> {
  const clave = z.uuid().safeParse(token);
  if (!clave.success) return "invalido";
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.rpc("darse_de_baja", { token: clave.data });
  if (error) return "error";
  return data ? "listo" : "invalido";
}
