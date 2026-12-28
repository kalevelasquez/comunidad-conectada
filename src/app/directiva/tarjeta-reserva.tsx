import type { ReactNode } from "react";
import { Estado } from "@/components/estado";
import { Tarjeta } from "@/components/tarjeta";
import type { ReservaDirectiva } from "@/lib/directiva";

export const describir = (r: ReservaDirectiva) => [r.motivo, r.nombre, r.dia, r.horas].filter(Boolean).join(", ");

export function TarjetaReserva({
  reserva: r, conEstado, children,
}: { reserva: ReservaDirectiva; conEstado?: boolean; children: ReactNode }) {
  return (
    <Tarjeta className="grid gap-3">
      <div>
        <p className="font-bold text-texto-suave">
          {r.motivo === "Mantenimiento" ? "Cancha cerrada" : r.anotada ? "Reserva en persona" : "Reserva de cancha"}
        </p>
        <h3 className="text-subtitulo">{r.motivo}</h3>
        <p className="font-bold">
          {r.dia}, {r.horas.toLowerCase()}
        </p>
        {r.nombre ? (
          <p>
            {r.nombre}, teléfono{" "}
            <a href={`tel:${r.telefono.replace(/[^\d+]/g, "")}`} className="inline-block py-[0.8rem] whitespace-nowrap underline underline-offset-4">
              {r.telefono}
            </a>
          </p>
        ) : null}
        {conEstado ? (
          <p className="mt-1 font-bold text-texto-suave">
            <Estado nombre={r.estado === "aprobada" ? "aprobada" : r.estado === "rechazada" ? "rechazada" : "en-revision"} />
          </p>
        ) : null}
        {r.nota ? (
          <p className="mt-1">
            <strong>Motivo:</strong> {r.nota}
          </p>
        ) : null}
      </div>
      {children}
    </Tarjeta>
  );
}
