import type { Categoria } from "@/lib/avisos";
import { textoDia } from "@/lib/fechas";
import { Compartir } from "./compartir";
import { Icono, type NombreIcono } from "./icono";

const iconos: Record<Categoria, NombreIcono> = { Servicios: "gota", Comunidad: "personas", Ventas: "bolsa" };

export type Aviso = { id: string; categoria: Categoria; titulo: string; texto: string; fecha: string | null; destacado: boolean };

export function TarjetaAviso({ aviso: a, nivel: Titulo = "h3" }: { aviso: Aviso; nivel?: "h2" | "h3" }) {
  return (
    <article className={`flex flex-col rounded-tarjeta p-[18px] shadow-tarjeta ${a.destacado ? "bg-aviso" : "bg-blanco"}`}>
      <p className="flex flex-wrap items-center gap-3 font-bold text-texto-suave">
        <span className={`grid size-13 shrink-0 place-items-center rounded-2xl text-noche ${a.destacado ? "bg-amarillo" : "bg-azul-claro"}`}>
          <Icono nombre={iconos[a.categoria]} className="size-7" />
        </span>
        {a.destacado ? "Aviso importante" : a.categoria}
      </p>
      <Titulo className="mt-2 text-subtitulo">{a.titulo}</Titulo>
      {a.fecha ? <p className="font-bold">{textoDia(a.fecha)}</p> : null}
      <p className="mb-4 wrap-break-word whitespace-pre-line">{a.texto}</p>
      <div className="mt-auto">
        <Compartir ruta={`/avisos/${a.id}`} titulo={a.titulo} />
      </div>
    </article>
  );
}
