import { Icono, type NombreIcono } from "./icono";

const estados = {
  libre: { palabra: "Libre", icono: "bien" },
  elegida: { palabra: "Elegida", icono: "bien" },
  ocupada: { palabra: "Ocupada", icono: "no" },
  "en-revision": { palabra: "En revisión", icono: "reloj" },
  tuya: { palabra: "Tu solicitud", icono: "persona" },
  pasada: { palabra: "Ya pasó", icono: "no" },
  aprobada: { palabra: "Aprobada", icono: "bien" },
  rechazada: { palabra: "Rechazada", icono: "no" },
  publicado: { palabra: "Publicado", icono: "bien" },
  rechazado: { palabra: "Rechazado", icono: "no" },
  retirado: { palabra: "Retirado", icono: "no" },
  vencido: { palabra: "Ya venció", icono: "reloj" },
  vencida: { palabra: "Pasó sin respuesta", icono: "reloj" },
  cancelada: { palabra: "Cancelada", icono: "no" },
} satisfies Record<string, { palabra: string; icono: NombreIcono }>;

export type NombreEstado = keyof typeof estados;

/** Un estado siempre lleva palabra e ícono. El color lo pone quien lo contiene. */
export function Estado({ nombre, vertical }: { nombre: NombreEstado; vertical?: boolean }) {
  const { palabra, icono } = estados[nombre];
  return (
    <span className={`inline-flex items-center ${vertical ? "flex-col leading-tight" : "gap-2 whitespace-nowrap"}`}>
      <Icono nombre={icono} className="size-5" />
      {palabra}
    </span>
  );
}
