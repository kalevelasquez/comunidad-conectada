import type { ReactNode } from "react";
import { Ayuda } from "./ayuda";
import { Encabezado } from "./encabezado";
import { Tarjeta } from "./tarjeta";

/** Contenido temporal: cada etapa de docs/plan.md lo cambia por la pantalla real. */
export function SeccionEnPreparacion(props: { titulo: ReactNode; descripcion: string; mensaje: string }) {
  return (
    <>
      <Encabezado titulo={props.titulo} descripcion={props.descripcion} />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:px-0 lg:pt-7.5">
        <Tarjeta>
          <h2 className="text-subtitulo">Estamos preparando esta sección</h2>
          <p className="mt-1">{props.mensaje}</p>
        </Tarjeta>
        <Ayuda />
      </div>
    </>
  );
}
