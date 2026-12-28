"use client";

import { FormularioLugar } from "@/components/formulario-lugar";
import type { Vista } from "@/components/usar-mapa";
import { crearBorrador } from "@/lib/borrador";
import { lugarVacio, type DatosLugar } from "@/lib/lugares";
import { proponerLugar } from "./acciones";

const borrador = crearBorrador<DatosLugar>("borrador-lugar");

export default function Propuesta({ centro }: { centro: Vista | null }) {
  return (
    <FormularioLugar
      inicial={{ ...lugarVacio, ...borrador.leer() }}
      centro={centro}
      accion={proponerLugar}
      boton="Enviar a la directiva"
      destino="/mis-solicitudes?enviada=lugar"
      alCambiar={borrador.guardar}
      alTerminar={borrador.borrar}
    />
  );
}
