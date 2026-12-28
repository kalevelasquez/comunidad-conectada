import { Icono, type NombreIcono } from "./icono";

const estados = {
  libre: { palabra: "Libre", icono: "bien" },
  elegida: { palabra: "Elegida", icono: "bien" },
  ocupada: { palabra: "Ocupada", icono: "no" },
  "en-revision": { palabra: "En revisión", icono: "reloj" },
  tuya: { palabra: "Tu solicitud", icono: "persona" },
} satisfies Record<string, { palabra: string; icono: NombreIcono }>;

export type NombreEstado = keyof typeof estados;

/** Un estado siempre lleva palabra e ícono. El color lo pone quien lo contiene. */
export function Estado({ nombre }: { nombre: NombreEstado }) {
  const { palabra, icono } = estados[nombre];
  return (
    <span className="inline-flex items-center gap-2 whitespace-nowrap">
      <Icono nombre={icono} className="size-5" />
      {palabra}
    </span>
  );
}
