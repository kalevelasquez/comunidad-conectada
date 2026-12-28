import type { Metadata } from "next";
import { SeccionEnPreparacion } from "@/components/seccion-en-preparacion";

export const metadata: Metadata = { title: "Reservar la cancha" };

export default function PaginaCancha() {
  return (
    <SeccionEnPreparacion
      titulo="Reservar la cancha"
      descripcion="Cancha de fútbol de la comunidad."
      mensaje="Muy pronto podrás ver las horas libres y pedir la cancha desde aquí."
    />
  );
}
