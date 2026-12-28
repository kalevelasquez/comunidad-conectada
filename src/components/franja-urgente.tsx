import Link from "next/link";
import { Icono } from "./icono";

export type AvisoUrgente = { id: string; titulo: string };

/** Arriba de todo en el Inicio, mientras haya avisos urgentes vigentes. */
export function FranjaUrgente({ avisos }: { avisos: AvisoUrgente[] }) {
  if (avisos.length === 0) return null;
  return (
    <section aria-label="Avisos urgentes" className="sobre-oscuro grid gap-px bg-error text-blanco lg:mb-4 lg:overflow-hidden lg:rounded-encabezado">
      {avisos.map((a) => (
        <Link key={a.id} href={`/avisos/${a.id}`} className="flex min-h-16 items-center gap-3 px-[22px] py-3 lg:px-10">
          <Icono nombre="alerta" className="size-7" />
          <span className="min-w-0 wrap-break-word">
            <span className="block font-bold">Urgente</span>
            <span className="block font-titulo text-boton font-semibold underline underline-offset-4">{a.titulo}</span>
          </span>
        </Link>
      ))}
    </section>
  );
}
