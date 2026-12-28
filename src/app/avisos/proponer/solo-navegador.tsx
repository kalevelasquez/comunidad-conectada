"use client";

import dynamic from "next/dynamic";
import type { ComponentProps } from "react";
import { Cargando } from "@/components/cargando";
import { ReiniciarAlSalir } from "@/components/reiniciar-al-salir";

/** El borrador vive en el teléfono, así que el formulario se prepara ahí y no en el servidor. */
const Formulario = dynamic(() => import("./propuesta"), { ssr: false, loading: () => <Cargando sinTarjeta>Un momento…</Cargando> });

export function Propuesta(props: ComponentProps<typeof Formulario>) {
  return (
    <ReiniciarAlSalir>
      <Formulario {...props} />
    </ReiniciarAlSalir>
  );
}
