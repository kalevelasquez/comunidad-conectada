import { z } from "zod";

/**
 * Dirección a la que se vuelve después de entrar. Solo acepta páginas de esta
 * aplicación: así nadie puede mandar a un vecino a otro sitio con un enlace.
 */
export function rutaSegura(valor: unknown): string {
  if (typeof valor !== "string" || !valor.startsWith("/")) return "/";
  const base = "http://interno.invalid";
  try {
    const destino = new URL(valor, base);
    if (destino.origin !== base) return "/";
    const ruta = destino.pathname + destino.search;
    return ruta.startsWith("//") ? "/" : ruta;
  } catch {
    return "/";
  }
}

export function enlaceEntrar(volver: string): string {
  return volver === "/" ? "/entrar" : `/entrar?volver=${encodeURIComponent(volver)}`;
}

/** Ocho números se guardan como «0000 0000». Los de otro país quedan como se escribieron. */
export function ordenarTelefono(valor: string): string {
  const numeros = valor.replace(/\D/g, "");
  return numeros.length === 8 ? `${numeros.slice(0, 4)} ${numeros.slice(4)}` : valor.trim();
}

export const esquemaCorreo = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Revisa tu correo. Debe verse así: nombre@ejemplo.com"));

export const esquemaCodigo = z
  .string()
  .transform((valor) => valor.replace(/\s/g, ""))
  .pipe(z.string().regex(/^\d{6}$/, "Escribe los 6 números del código."));

export const esquemaPerfil = z.object({
  nombre: z.string().trim().min(2, "Escribe tu nombre completo.").max(80, "Escribe un nombre más corto."),
  telefono: z
    .string()
    .trim()
    .max(20, "Escribe tu teléfono con sus 8 números.")
    .refine((valor) => {
      const cantidad = valor.replace(/\D/g, "").length;
      return /^[\d\s()+-]*$/.test(valor) && cantidad >= 8 && cantidad <= 15;
    }, "Escribe tu teléfono con sus 8 números.")
    .transform(ordenarTelefono),
  acepta: z.literal("si", "Marca la casilla para aceptar el uso de tus datos."),
});
