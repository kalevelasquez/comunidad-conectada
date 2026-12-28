import type { Metadata } from "next";
import { Ayuda } from "@/components/ayuda";
import { Encabezado } from "@/components/encabezado";
import { Tarjeta } from "@/components/tarjeta";
import { BotonInstalar } from "./boton-instalar";

export const metadata: Metadata = { title: "Instalar en mi teléfono" };

export default function PaginaInstalar() {
  return (
    <>
      <Encabezado titulo="Instalar en mi teléfono" descripcion="Es gratis, casi no ocupa espacio y se abre como cualquier aplicación." />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:mx-auto lg:max-w-3xl lg:px-0 lg:pt-7.5">
        <BotonInstalar />
        <Pasos
          titulo="Si tu teléfono es Android"
          pasos={["Abre esta página en Chrome.", "Toca los tres puntos, arriba a la derecha.", "Toca «Agregar a la pantalla principal» o «Instalar aplicación».", "Toca «Instalar»."]}
        />
        <Pasos
          titulo="Si tu teléfono es iPhone"
          pasos={["Abre esta página en Safari.", "Toca el botón de compartir: un cuadro con una flecha hacia arriba.", "Baja y toca «Agregar a inicio».", "Toca «Agregar»."]}
        />
        <Ayuda />
      </div>
    </>
  );
}

function Pasos({ titulo, pasos }: { titulo: string; pasos: string[] }) {
  return (
    <Tarjeta>
      <h2 className="text-subtitulo">{titulo}</h2>
      <ol className="mt-2 grid list-inside list-decimal gap-2">
        {pasos.map((paso) => (
          <li key={paso}>{paso}</li>
        ))}
      </ol>
    </Tarjeta>
  );
}
