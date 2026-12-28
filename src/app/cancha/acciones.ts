"use server";

import { refresh } from "next/cache";
import { redirect } from "next/navigation";
import type { EstadoSolicitud } from "@/components/reserva";
import { enlaceEntrar } from "@/lib/acceso";
import { escribirPeriodo, esquemaSolicitud } from "@/lib/cancha";
import { obtenerPerfil } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export async function solicitarReserva(_anterior: EstadoSolicitud, datos: FormData): Promise<EstadoSolicitud> {
  const solicitud = esquemaSolicitud.safeParse(Object.fromEntries(datos));
  if (!solicitud.success) return { error: solicitud.error.issues[0].message };
  const { dia, franja: idFranja, motivo } = solicitud.data;

  const perfil = await obtenerPerfil();
  if (!perfil?.completo) {
    // La cuenta se pide solo al enviar. Lo elegido viaja en la dirección para no perderse.
    const eleccion = new URLSearchParams({ dia, franja: String(idFranja), motivo });
    redirect(enlaceEntrar(`/cancha?${eleccion}`));
  }

  const supabase = await crearClienteServidor();
  const { data: franja, error: errorFranja } = await supabase
    .from("franjas")
    .select("inicio, fin")
    .eq("id", idFranja)
    .maybeSingle();
  if (errorFranja) return { error: "No pudimos enviar tu solicitud. Revisa tu internet y prueba otra vez." };
  if (!franja) {
    refresh();
    return { error: "Ese horario cambió. Elige otra hora." };
  }

  const { error } = await supabase.from("reservas").insert({ motivo, periodo: escribirPeriodo(dia, franja) });
  if (!error) redirect("/mis-solicitudes?enviada=si");

  // El calendario que ve la persona ya no está al día: se vuelve a cargar.
  refresh();
  // 23P01: dos reservas en la misma hora. 40P01: chocaron en el mismo instante.
  if (error.code === "23P01" || error.code === "40P01") {
    return { error: "Alguien acaba de pedir esa hora. Elige otra." };
  }
  if (error.code === "P0001") return { error: error.message };
  return { error: "No pudimos enviar tu solicitud. Prueba otra vez en un momento." };
}
