import type { Metadata } from "next";
import { SeccionEnPreparacion } from "@/components/seccion-en-preparacion";

export const metadata: Metadata = { title: "Partidos y eventos" };

export default function PaginaEventos() {
  return (
    <SeccionEnPreparacion
      titulo="Partidos y eventos"
      descripcion="Lo que viene en la comunidad."
      mensaje="Muy pronto podrás ver los próximos partidos y actividades."
    />
  );
}
