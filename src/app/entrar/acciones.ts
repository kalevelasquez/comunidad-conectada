"use server";

import type { AuthError } from "@supabase/supabase-js";
import { redirect } from "next/navigation";
import { z } from "zod";
import { enlaceEntrar, esquemaCodigo, esquemaCorreo, esquemaPerfil, rutaSegura } from "@/lib/acceso";
import { obtenerPerfil } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/servidor";

const errorGeneral = "No pudimos conectarnos. Revisa tu internet y prueba otra vez.";

export type EstadoAcceso = {
  paso: "correo" | "codigo";
  correo: string;
  error?: string;
  aviso?: string;
};

export async function enviarCodigo(_anterior: EstadoAcceso, datos: FormData): Promise<EstadoAcceso> {
  const escrito = String(datos.get("correo") ?? "");
  const correo = esquemaCorreo.safeParse(escrito);
  if (!correo.success) return { paso: "correo", correo: escrito, error: correo.error.issues[0].message };

  const supabase = await crearClienteServidor();
  const { error } = await supabase.auth.signInWithOtp({ email: correo.data });
  const reenvio = datos.get("reenvio") === "si";
  if (error) {
    return { paso: reenvio ? "codigo" : "correo", correo: correo.data, error: mensajeEnvio(error) };
  }
  return { paso: "codigo", correo: correo.data, aviso: reenvio ? "Te enviamos un código nuevo." : undefined };
}

export async function verificarCodigo(anterior: EstadoAcceso, datos: FormData): Promise<EstadoAcceso> {
  const correo = esquemaCorreo.safeParse(datos.get("correo"));
  if (!correo.success) return { paso: "correo", correo: "", error: correo.error.issues[0].message };
  const estado: EstadoAcceso = { ...anterior, paso: "codigo", correo: correo.data, aviso: undefined };

  const codigo = esquemaCodigo.safeParse(String(datos.get("codigo") ?? ""));
  if (!codigo.success) return { ...estado, error: codigo.error.issues[0].message };

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.verifyOtp({
    email: correo.data,
    token: codigo.data,
    type: "email",
  });
  if (error || !data.user) {
    const vencido = error?.code === "otp_expired";
    if (error?.status === 429) return { ...estado, error: "Hiciste muchos intentos. Espera unos minutos y prueba otra vez." };
    return {
      ...estado,
      error: vencido ? "El código no es correcto o ya venció. Revísalo o pide otro." : errorGeneral,
    };
  }

  const { data: completo } = await supabase.rpc("perfil_completo");
  const volver = rutaSegura(datos.get("volver"));
  redirect(completo ? volver : enlaceEntrar(volver));
}

export async function entrarConGoogle(datos: FormData) {
  const volver = rutaSegura(datos.get("volver"));
  const sitio = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
  const regreso = new URL("/auth/callback", sitio);
  regreso.searchParams.set("volver", volver);

  const supabase = await crearClienteServidor();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: regreso.toString() },
  });
  redirect(error || !data.url ? "/entrar?error=google" : data.url);
}

export type EstadoPerfil = {
  nombre: string;
  telefono: string;
  errores: { nombre?: string; telefono?: string; acepta?: string; general?: string };
};

export async function guardarPerfil(_anterior: EstadoPerfil, datos: FormData): Promise<EstadoPerfil> {
  const escrito = { nombre: String(datos.get("nombre") ?? ""), telefono: String(datos.get("telefono") ?? "") };
  const volver = rutaSegura(datos.get("volver"));

  const perfil = await obtenerPerfil();
  if (!perfil) redirect(enlaceEntrar(volver));

  const revisado = esquemaPerfil.safeParse({ ...escrito, acepta: datos.get("acepta") });
  if (!revisado.success) {
    const { fieldErrors } = z.flattenError(revisado.error);
    return {
      ...escrito,
      errores: {
        nombre: fieldErrors.nombre?.[0],
        telefono: fieldErrors.telefono?.[0],
        acepta: fieldErrors.acepta?.[0],
      },
    };
  }

  const supabase = await crearClienteServidor();
  const { error } = await supabase.rpc("guardar_perfil", {
    nuevo_nombre: revisado.data.nombre,
    nuevo_telefono: revisado.data.telefono,
    acepta: true,
  });
  // Los mensajes P0001 vienen de la base de datos, ya escritos para el vecino.
  if (error) return { ...escrito, errores: { general: error.code === "P0001" ? error.message : errorGeneral } };

  redirect(volver === "/" ? "/entrar?guardado=si" : volver);
}

export async function salir() {
  const supabase = await crearClienteServidor();
  await supabase.auth.signOut({ scope: "local" });
  redirect("/");
}

function mensajeEnvio(error: AuthError): string {
  if (error.status === 429) return "Ya te enviamos un código. Espera un minuto antes de pedir otro.";
  if (error.code === "email_address_invalid") return "Ese correo no funciona. Revisa que esté bien escrito.";
  return errorGeneral;
}
