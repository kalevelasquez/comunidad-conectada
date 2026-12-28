import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/cargando";
import { Ayuda } from "@/components/ayuda";
import { Encabezado } from "@/components/encabezado";
import { Tarjeta } from "@/components/tarjeta";
import { centroParaMarcar } from "@/lib/leer-lugares";
import { Propuesta } from "./solo-navegador";

export const metadata: Metadata = { title: "Proponer un lugar" };

export default function PaginaProponerLugar() {
  return (
    <>
      <Encabezado titulo="Proponer un lugar" descripcion="La directiva lo revisa antes de publicarlo." />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:mx-auto lg:max-w-3xl lg:px-0 lg:pt-7.5">
        <Tarjeta>
          <Suspense fallback={<Cargando sinTarjeta>Un momento…</Cargando>}>
            <Contenido />
          </Suspense>
        </Tarjeta>
        <Ayuda />
      </div>
    </>
  );
}

async function Contenido() {
  return <Propuesta centro={await centroParaMarcar()} />;
}
