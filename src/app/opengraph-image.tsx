import { imagenPrevia, medidas } from "@/lib/imagen-previa";

export const alt = "Comunidad Conectada, Parcelación California";
export const size = medidas;
export const contentType = "image/png";

export default function Imagen() {
  return imagenPrevia({ arriba: "Parcelación California", titulo: "Comunidad Conectada", abajo: "Cancha, avisos, eventos y mapa" });
}
