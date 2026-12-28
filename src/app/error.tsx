"use client";

import { useEffect } from "react";
import { Boton } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";

export default function PaginaError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <>
      <Encabezado titulo="Algo no funcionó" descripcion="Revisa tu internet y prueba otra vez." />
      <div className="px-[20px] pt-5 lg:px-0 lg:pt-7.5">
        <Boton onClick={() => retry()} className="w-full lg:w-auto">
          Probar otra vez
        </Boton>
      </div>
    </>
  );
}
