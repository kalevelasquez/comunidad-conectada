import { textoDia } from "@/lib/fechas";
import { imagenPrevia, medidas } from "@/lib/imagen-previa";
import { leerAviso } from "@/lib/leer-aviso";

export const alt = "Aviso de Comunidad Conectada";
export const size = medidas;
export const contentType = "image/png";

export default async function Imagen({ params }: { params: Promise<{ id: string }> }) {
  const aviso = await leerAviso((await params).id);
  return imagenPrevia({
    arriba: "Comunidad Conectada, Parcelación California",
    titulo: aviso?.titulo ?? "Avisos de la comunidad",
    abajo: aviso?.fecha ? textoDia(aviso.fecha) : aviso?.destacado ? "Aviso importante" : (aviso?.categoria ?? "Avisos"),
  });
}
