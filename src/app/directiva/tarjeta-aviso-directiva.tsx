import type { ReactNode } from "react";
import { Estado, type NombreEstado } from "@/components/estado";
import { Tarjeta } from "@/components/tarjeta";
import { textoDia } from "@/lib/fechas";
import type { AvisoDirectiva } from "@/lib/publicaciones";

export function TarjetaAvisoDirectiva({
  aviso: a, estado, children,
}: { aviso: AvisoDirectiva; estado?: NombreEstado; children: ReactNode }) {
  return (
    <Tarjeta className="grid content-start gap-3">
      <div>
        <p className="font-bold text-texto-suave">
          {estado ? a.categoria : `Aviso propuesto, ${a.categoria.toLowerCase()}`}
          {a.urgente ? ", urgente" : ""}
          {a.destacado ? ", importante" : ""}
        </p>
        <h3 className="text-subtitulo wrap-break-word">{a.titulo}</h3>
        {a.fecha ? <p className="font-bold">{textoDia(a.fecha)}</p> : null}
        <p className="wrap-break-word whitespace-pre-line">{a.texto}</p>
        <p className="mt-1 text-texto-suave">Se publica hasta el {textoDia(a.vence_el).toLowerCase()}.</p>
        {a.autor?.nombre ? (
          <p>
            {a.autor.nombre}
            {a.autor.telefono ? (
              <>
                , teléfono{" "}
                <a href={`tel:${a.autor.telefono.replace(/[^\d+]/g, "")}`} className="inline-block py-[0.8rem] whitespace-nowrap underline underline-offset-4">
                  {a.autor.telefono}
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
        {a.nota_directiva ? (
          <p className="mt-1">
            <strong>Motivo:</strong> {a.nota_directiva}
          </p>
        ) : null}
      </div>
      {children}
    </Tarjeta>
  );
}
