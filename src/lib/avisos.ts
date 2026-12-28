import { z } from "zod";
import { esDia, sumarDias, textoDia } from "./fechas";
import { Constants, type Database } from "./supabase/tipos";

export const categorias = Constants.public.Enums.categoria_aviso;
export const tiposEvento = Constants.public.Enums.tipo_evento;
export type Categoria = (typeof categorias)[number];
export type EstadoPublicacion = Database["public"]["Enums"]["estado_publicacion"];

export const DIAS_MAXIMOS = 90;

export type DatosAviso = { categoria: string; titulo: string; texto: string; fecha: string; vence_el: string; destacado: boolean; urgente: boolean; enviar_correo: boolean };

const largo = (minimo: number, maximo: number, corto: string) =>
  z.string().trim().min(minimo, corto).max(maximo, `Escribe un texto más corto, de ${maximo} letras o menos.`);

/** El formulario de aviso, revisado contra el día de hoy en El Salvador. */
export function esquemaAviso(hoy: string) {
  return z
    .object({
      categoria: z.enum(categorias, "Elige de qué trata."),
      titulo: largo(3, 80, "Escribe un título."),
      texto: largo(3, 600, "Escribe el aviso."),
      fecha: z
        .string()
        .refine((v) => v === "" || esDia(v), "Revisa el día.")
        .transform((v) => v || null),
      vence_el: z
        .string()
        .refine(esDia, "Elige hasta qué día se publica.")
        .refine((v) => !esDia(v) || (v >= hoy && v <= sumarDias(hoy, DIAS_MAXIMOS)), {
          error: `Elige un día entre hoy y el ${textoDia(sumarDias(hoy, DIAS_MAXIMOS)).toLowerCase()}.`,
        }),
    })
    .refine((a) => !a.fecha || a.vence_el >= a.fecha, {
      path: ["vence_el"],
      error: "El aviso debe seguir publicado hasta el día en que ocurre.",
    });
}

export const esquemaEvento = z.object({
  tipo: z.enum(tiposEvento, "Elige si es partido o actividad."),
  titulo: largo(3, 80, "Escribe un título."),
  lugar: largo(2, 120, "Escribe dónde será."),
  dia: z.string().refine(esDia, "Elige el día."),
  hora: z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, "Elige la hora."),
});

export type EstadoFormulario = { errores?: Record<string, string | undefined>; error?: string; listo?: true };

/** Primer mensaje de cada campo. */
export function erroresDe(error: z.ZodError): Record<string, string> {
  const errores: Record<string, string> = {};
  for (const { path, message } of error.issues) errores[String(path[0])] ??= message;
  return errores;
}

/** Deja solo un valor permitido de la dirección. Cualquier otra cosa muestra todo. */
export function filtroValido<T extends string>(permitidos: readonly T[], valor: unknown): T | undefined {
  return permitidos.find((p) => p === valor);
}
