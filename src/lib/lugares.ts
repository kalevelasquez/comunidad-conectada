import { z } from "zod";
import { ordenarTelefono } from "./acceso";
import { Constants, type Database } from "./supabase/tipos";

type Fila = Database["public"]["Tables"]["lugares"]["Row"];
export type TipoLugar = Fila["tipo"];
export type Lugar = Pick<Fila, "id" | "tipo" | "nombre" | "direccion" | "horario" | "telefono" | "lat" | "lng" | "revisado_el">;
export type LugarNumerado = Lugar & { numero: number };

export const tiposLugar = Constants.public.Enums.tipo_lugar;
export const nombreTipo: Record<TipoLugar, string> = { negocio: "Negocio", punto: "Punto importante" };

/** Primero los puntos importantes y después los negocios. El número no cambia al filtrar. */
export function numerar(lugares: Lugar[]): LugarNumerado[] {
  const orden = (l: Lugar) => (l.tipo === "punto" ? 0 : 1);
  return lugares.toSorted((a, b) => orden(a) - orden(b)).map((lugar, i) => ({ ...lugar, numero: i + 1 }));
}

/** Abre la aplicación de mapas del teléfono, o el navegador si no la tiene. */
export function enlaceComoLlegar({ lat, lng }: { lat: number; lng: number }): string {
  return `https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(`${lat},${lng}`)}`;
}

export type DatosLugar = {
  tipo: string;
  nombre: string;
  direccion: string;
  horario: string;
  telefono: string;
  dueno_autoriza: boolean;
  lat: number | null;
  lng: number | null;
};

export const lugarVacio: DatosLugar = {
  tipo: "", nombre: "", direccion: "", horario: "", telefono: "", dueno_autoriza: false, lat: null, lng: null,
};

const sinMarcar = "Marca el lugar en el mapa.";
const coordenada = (minimo: number, maximo: number) =>
  z
    .string(sinMarcar)
    .min(1, sinMarcar)
    .transform(Number)
    .refine((n) => n >= minimo && n <= maximo, "Ese punto está fuera de El Salvador. Márcalo otra vez.");
const corto = (maximo: number) => z.string().trim().max(maximo, `Escribe un texto más corto, de ${maximo} letras o menos.`);

export const esquemaLugar = z
  .object({
    tipo: z.enum(tiposLugar, "Elige si es negocio o punto importante."),
    nombre: corto(80).min(2, "Escribe el nombre."),
    direccion: corto(160).min(3, "Escribe dónde queda."),
    horario: corto(120),
    telefono: z
      .string()
      .trim()
      .refine((v) => v === "" || /^\d{8}$/.test(v.replace(/\D/g, "")), "Escribe los 8 números del teléfono, o déjalo vacío.")
      .transform((v) => (v ? ordenarTelefono(v) : "")),
    dueno_autoriza: z
      .literal("si")
      .optional()
      .transform((v) => v === "si"),
    lat: coordenada(13.0, 14.6),
    lng: coordenada(-90.3, -87.6),
  })
  .refine((l) => l.tipo === "punto" || l.dueno_autoriza, {
    path: ["dueno_autoriza"],
    error: "Pide permiso al dueño antes de poner su negocio en el mapa.",
  });
