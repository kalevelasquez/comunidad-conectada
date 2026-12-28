import type { Metadata } from "next";
import { Suspense } from "react";
import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { Cargando } from "@/components/cargando";
import { Encabezado } from "@/components/encabezado";
import { ConfirmarBaja } from "./confirmar";

export const metadata: Metadata = { title: "No recibir más correos", robots: { index: false } };

export default function PaginaBaja({ searchParams }: PageProps<"/baja">) {
  return (
    <>
      <Encabezado titulo="Correos" descripcion="Deja de recibirlos cuando quieras." />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:mx-auto lg:max-w-2xl lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Cargando>Un momento…</Cargando>}>
          <Contenido searchParams={searchParams} />
        </Suspense>
        <BotonEnlace href="/entrar" variante="secundario">
          Mi cuenta
        </BotonEnlace>
        <Ayuda />
      </div>
    </>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/baja">, "searchParams">) {
  const { token } = await searchParams;
  return <ConfirmarBaja token={typeof token === "string" ? token : ""} />;
}
