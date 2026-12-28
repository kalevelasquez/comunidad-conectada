"use client";

import { FormularioAviso } from "@/components/formulario-aviso";
import type { DatosAviso } from "@/lib/avisos";
import { proponerAviso } from "./acciones";

const clave = "borrador-aviso";

function leerBorrador(): Partial<DatosAviso> {
  try {
    const guardado: unknown = JSON.parse(sessionStorage.getItem(clave) ?? "{}");
    return guardado && typeof guardado === "object" ? guardado : {};
  } catch {
    return {};
  }
}

function guardarBorrador(datos: DatosAviso) {
  try {
    sessionStorage.setItem(clave, JSON.stringify(datos));
  } catch {
    // Sin espacio o en modo privado: se puede enviar igual, solo no hay borrador.
  }
}

const borrarBorrador = () => sessionStorage.removeItem(clave);

export default function Propuesta({ hoy, ultimoDia, venceEl }: { hoy: string; ultimoDia: string; venceEl: string }) {
  const vacio: DatosAviso = { categoria: "", titulo: "", texto: "", fecha: "", vence_el: venceEl, destacado: false };
  return (
    <FormularioAviso
      inicial={{ ...vacio, ...leerBorrador() }}
      hoy={hoy}
      ultimoDia={ultimoDia}
      accion={proponerAviso}
      boton="Enviar a la directiva"
      destino="/mis-solicitudes?enviada=aviso"
      alCambiar={guardarBorrador}
      alTerminar={borrarBorrador}
    />
  );
}
