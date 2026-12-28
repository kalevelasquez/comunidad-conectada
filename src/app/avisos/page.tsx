import type { Metadata } from "next";
import { SeccionEnPreparacion } from "@/components/seccion-en-preparacion";

export const metadata: Metadata = { title: "Avisos" };

export default function PaginaAvisos() {
  return (
    <SeccionEnPreparacion
      titulo="Avisos"
      descripcion="Revisados por la directiva."
      mensaje="Muy pronto podrás leer y proponer avisos para la comunidad."
    />
  );
}
