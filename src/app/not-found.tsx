import type { Metadata } from "next";
import { BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";

export const metadata: Metadata = { title: "Página no encontrada" };

export default function NoEncontrada() {
  return (
    <>
      <Encabezado titulo="No encontramos esta página" descripcion="Puede que la dirección haya cambiado." />
      <div className="px-[20px] pt-5 lg:px-0 lg:pt-7.5">
        <BotonEnlace href="/" className="w-full lg:w-auto">
          Volver al inicio
        </BotonEnlace>
      </div>
    </>
  );
}
