export const secciones = [
  { ruta: "/", nombre: "Inicio", icono: "inicio" },
  { ruta: "/cancha", nombre: "Cancha", icono: "cancha" },
  { ruta: "/mapa", nombre: "Mapa", icono: "mapa" },
  { ruta: "/avisos", nombre: "Avisos", icono: "avisos" },
  { ruta: "/eventos", nombre: "Eventos", icono: "eventos" },
] as const;

/** Dice si una sección del menú corresponde a la dirección actual. */
export function esSeccionActual(ruta: string, direccion: string): boolean {
  if (ruta === "/") return direccion === "/";
  return direccion === ruta || direccion.startsWith(`${ruta}/`);
}
