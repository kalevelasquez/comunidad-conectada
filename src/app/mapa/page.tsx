import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/cargando";
import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { Filtros } from "@/components/filtros";
import { MapaLugares } from "@/components/mapa-lugares";
import { filtroValido } from "@/lib/avisos";
import { centroMapa } from "@/lib/configuracion";
import { lugaresPublicados } from "@/lib/leer-lugares";
import { numerar, tiposLugar } from "@/lib/lugares";

export const metadata: Metadata = { title: "Mapa", description: "Negocios y puntos importantes de Parcelación California." };

export default function PaginaMapa({ searchParams }: PageProps<"/mapa">) {
  return (
    <>
      <Encabezado titulo="Mapa de la comunidad" descripcion="Negocios y puntos importantes. Elige un número del mapa o un nombre de la lista." />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Cargando>Buscando los lugares…</Cargando>}>
          <Contenido searchParams={searchParams} />
        </Suspense>
        <BotonEnlace href="/mapa/proponer" className="lg:w-[21.9rem] lg:justify-self-end">
          Proponer un lugar
        </BotonEnlace>
        <Ayuda />
      </div>
    </>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/mapa">, "searchParams">) {
  const tipo = filtroValido(tiposLugar, (await searchParams).tipo);
  const lugares = numerar(await lugaresPublicados()).filter((l) => !tipo || l.tipo === tipo);
  return (
    <>
      <Filtros
        ruta="/mapa"
        parametro="tipo"
        elegido={tipo}
        columnas={3}
        enFila
        opciones={[
          { valor: "negocio", nombre: "Negocios" },
          { valor: "punto", nombre: "Puntos importantes" },
        ]}
      />
      <MapaLugares key={tipo} lugares={lugares} centro={centroMapa} />
    </>
  );
}
