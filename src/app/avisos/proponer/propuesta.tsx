"use client";

import { FormularioAviso } from "@/components/formulario-aviso";
import type { DatosAviso } from "@/lib/avisos";
import { crearBorrador } from "@/lib/borrador";
import { proponerAviso } from "./acciones";

const borrador = crearBorrador<DatosAviso>("borrador-aviso");

export default function Propuesta({ hoy, ultimoDia, venceEl }: { hoy: string; ultimoDia: string; venceEl: string }) {
  const vacio: DatosAviso = { categoria: "", titulo: "", texto: "", fecha: "", vence_el: venceEl, destacado: false, urgente: false, enviar_correo: true };
  return (
    <FormularioAviso
      inicial={{ ...vacio, ...borrador.leer() }}
      hoy={hoy}
      ultimoDia={ultimoDia}
      accion={proponerAviso}
      boton="Enviar a la directiva"
      destino="/mis-solicitudes?enviada=aviso"
      alCambiar={borrador.guardar}
      alTerminar={borrador.borrar}
    />
  );
}
