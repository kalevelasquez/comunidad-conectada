import type { Metadata } from "next";
import { Boton } from "@/components/boton";
import { Tarjeta } from "@/components/tarjeta";
import { accesoDirectiva } from "@/lib/directiva";
import { PaginaPanel } from "../marco";

export const metadata: Metadata = { title: "Copia de seguridad" };

export default function PaginaRespaldo() {
  return (
    <PaginaPanel ruta="/directiva/respaldo" titulo="Copia de seguridad" descripcion="Una vez al mes, por si algo se daña." angosto>
      <Contenido />
    </PaginaPanel>
  );
}

async function Contenido() {
  if (!(await accesoDirectiva("/directiva/respaldo"))) return null;
  return (
    <Tarjeta className="grid gap-4">
      <p className="rounded-2xl bg-aviso p-3.5 font-bold">Este archivo lleva nombres y teléfonos de los vecinos. No lo mandes por WhatsApp ni lo compartas.</p>
      <ol className="grid list-inside list-decimal gap-2">
        <li>Descarga la copia en una computadora de confianza.</li>
        <li>Guárdala en el Drive privado de la directiva.</li>
        <li>Borra el archivo de la carpeta de descargas.</li>
        <li>Conserva las últimas 3 copias y borra las más viejas.</li>
      </ol>
      <form action="/directiva/respaldo/descargar" className="grid">
        <Boton type="submit">Descargar la copia</Boton>
      </form>
    </Tarjeta>
  );
}
