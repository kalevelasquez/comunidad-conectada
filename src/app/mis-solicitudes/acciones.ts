"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export type EstadoCancelar = { error?: string };

export async function cancelarReserva(_anterior: EstadoCancelar, datos: FormData): Promise<EstadoCancelar> {
  const id = z.uuid().safeParse(datos.get("reserva"));
  if (!id.success) return { error: "No encontramos esa reserva. Vuelve a cargar la página." };

  // La base de datos comprueba que la reserva sea de esta persona y que no haya pasado.
  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("cancelar_reserva", { reserva: id.data });
  refresh();
  if (!error) return {};
  return { error: error.code === "P0001" ? error.message : "No pudimos cancelar. Prueba otra vez en un momento." };
}
