/** Borrador en el teléfono, para no perder lo escrito mientras la persona entra a su cuenta. */
export function crearBorrador<T extends object>(clave: string) {
  return {
    leer(): Partial<T> {
      try {
        const guardado: unknown = JSON.parse(sessionStorage.getItem(clave) ?? "{}");
        return guardado && typeof guardado === "object" ? guardado : {};
      } catch {
        return {};
      }
    },
    guardar(datos: T) {
      try {
        sessionStorage.setItem(clave, JSON.stringify(datos));
      } catch {
        // Sin espacio o en modo privado: se puede enviar igual, solo no hay borrador.
      }
    },
    borrar() {
      try {
        sessionStorage.removeItem(clave);
      } catch {
        // Si no se pudo guardar, tampoco hay nada que borrar.
      }
    },
  };
}
