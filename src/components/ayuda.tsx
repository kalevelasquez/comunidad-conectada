import { telefonoAyuda } from "@/lib/configuracion";
import { Icono } from "./icono";
import { Tarjeta } from "./tarjeta";

export function Ayuda({ telefono = telefonoAyuda }: { telefono?: string | null }) {
  return (
    <Tarjeta className="flex flex-wrap items-center gap-3.5">
      <span className="grid size-13 shrink-0 place-items-center rounded-2xl bg-azul-claro">
        <Icono nombre="telefono" className="size-7" />
      </span>
      {/* Con letra muy grande, el texto pasa debajo del dibujo. */}
      <div className="min-w-0 grow basis-48">
        <h2 className="font-texto text-texto">¿Necesitas ayuda?</h2>
        {telefono ? (
          <a
            href={`tel:+503${telefono.replace(/\D/g, "")}`}
            className="inline-block py-[0.8rem] underline underline-offset-4"
          >
            Llama a la directiva: <span className="whitespace-nowrap">{telefono}</span>
          </a>
        ) : (
          <p>Pronto verás aquí el teléfono de la directiva.</p>
        )}
      </div>
    </Tarjeta>
  );
}
