import type { ReactNode } from "react";
import { Estado, type NombreEstado } from "@/components/estado";
import { Tarjeta } from "@/components/tarjeta";
import type { LugarDirectiva } from "@/lib/leer-lugares";
import { enlaceComoLlegar, nombreTipo } from "@/lib/lugares";

const enlace = "inline-block py-[0.8rem] underline underline-offset-4";

export function TarjetaLugarDirectiva({
  lugar: l, estado, children,
}: { lugar: LugarDirectiva; estado?: NombreEstado; children: ReactNode }) {
  return (
    <Tarjeta className="grid content-start gap-3">
      <div>
        <p className="font-bold text-texto-suave">{estado ? nombreTipo[l.tipo] : `Lugar propuesto, ${nombreTipo[l.tipo].toLowerCase()}`}</p>
        <h3 className="text-subtitulo wrap-break-word">{l.nombre}</h3>
        <p className="wrap-break-word">{l.direccion}</p>
        {l.horario ? <p className="font-bold">{l.horario}</p> : null}
        {l.telefono ? <p>Teléfono del lugar: {l.telefono}</p> : null}
        <a href={enlaceComoLlegar(l)} target="_blank" rel="noopener" aria-label={`Ver dónde queda: ${l.nombre}`} className={enlace}>
          Ver dónde queda
        </a>
        {l.tipo === "negocio" && !estado ? (
          <p className="rounded-2xl bg-aviso p-3.5 font-bold">
            {l.dueno_autoriza ? "Quien lo propone dice que el dueño dio permiso. Confírmalo antes de aprobar." : "Falta el permiso del dueño."}
          </p>
        ) : null}
        {l.autor?.nombre ? (
          <p>
            Lo propuso {l.autor.nombre}
            {l.autor.telefono ? (
              <>
                , teléfono{" "}
                <a href={`tel:${l.autor.telefono.replace(/[^\d+]/g, "")}`} className={`${enlace} whitespace-nowrap`}>
                  {l.autor.telefono}
                </a>
              </>
            ) : null}
          </p>
        ) : null}
        {estado ? (
          <p className="mt-1 font-bold text-texto-suave">
            <Estado nombre={estado} />
          </p>
        ) : null}
        {l.nota_directiva ? (
          <p className="mt-1">
            <strong>Motivo:</strong> {l.nota_directiva}
          </p>
        ) : null}
      </div>
      {children}
    </Tarjeta>
  );
}
