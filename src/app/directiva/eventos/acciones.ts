"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { erroresDe, esquemaEvento, type EstadoFormulario } from "@/lib/avisos";
import { accesoDirectiva } from "@/lib/directiva";
import { instante } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import type { Resultado } from "../acciones";

const sinPermiso = "Tu cuenta no tiene permiso para hacer esto.";
const sinConexion = "No se pudo guardar. Revisa tu internet y prueba otra vez.";

export async function guardarEvento(_anterior: EstadoFormulario, datos: FormData): Promise<EstadoFormulario> {
  if (!(await accesoDirectiva("/directiva/eventos"))) return { error: sinPermiso };
  const evento = esquemaEvento.safeParse(Object.fromEntries(datos));
  if (!evento.success) return { errores: erroresDe(evento.error) };
  const { dia, hora, ...resto } = evento.data;
  const inicio = instante(dia, hora);
  if (inicio <= new Date()) return { errores: { hora: "Ese día y esa hora ya pasaron." } };
  const fila = { ...resto, inicio: inicio.toISOString() };

  const supabase = await crearClienteServidor();
  if (datos.has("id")) {
    const id = z.uuid().safeParse(datos.get("id"));
    if (!id.success) return { error: "No encontramos ese evento." };
    const { data, error } = await supabase.from("eventos").update(fila).eq("id", id.data).select("id");
    if (error) return { error: sinConexion };
    if (data.length === 0) return { error: "No encontramos ese evento." };
  } else {
    const { error } = await supabase.from("eventos").insert(fila);
    if (error) return { error: sinConexion };
  }
  redirect("/directiva/eventos?guardado=si");
}

export async function borrarEvento(_anterior: Resultado, datos: FormData): Promise<Resultado> {
  if (!(await accesoDirectiva("/directiva/eventos"))) return { error: sinPermiso };
  const id = z.uuid().safeParse(datos.get("id"));
  if (!id.success) return { error: "No encontramos ese evento." };
  const supabase = await crearClienteServidor();
  const { error } = await supabase.from("eventos").delete().eq("id", id.data);
  if (error) return { error: sinConexion };
  redirect("/directiva/eventos?guardado=si");
}
