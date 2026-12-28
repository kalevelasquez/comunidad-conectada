import type { Metadata } from "next";
import { SeccionEnPreparacion } from "@/components/seccion-en-preparacion";

export const metadata: Metadata = { title: "Mapa" };

export default function PaginaMapa() {
  return (
    <SeccionEnPreparacion
      titulo="Mapa"
      descripcion="Negocios y puntos importantes."
      mensaje="Muy pronto podrás encontrar los negocios y los puntos importantes de la comunidad."
    />
  );
}
