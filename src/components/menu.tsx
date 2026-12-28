"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { esSeccionActual, secciones } from "@/lib/secciones";
import { Icono } from "./icono";

/**
 * Abajo en el teléfono y arriba en la computadora.
 * Con letra muy grande (menos de 20rem de ancho) deja de estar fijo y queda al
 * principio de la página, para no tapar el contenido.
 */
export function Menu() {
  const direccion = usePathname();

  return (
    <nav
      aria-label="Menú principal"
      className="z-10 m-2 rounded-[28px] bg-blanco p-1.5 shadow-tarjeta min-[20rem]:fixed min-[20rem]:inset-x-0 min-[20rem]:bottom-[env(safe-area-inset-bottom)] lg:static lg:m-0"
    >
      <ul className="flex flex-wrap justify-between lg:gap-1">
        {secciones.map(({ ruta, nombre, icono }) => {
          const actual = esSeccionActual(ruta, direccion);
          return (
            <li key={ruta} className="grow">
              <Link
                href={ruta}
                aria-current={actual ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 rounded-boton px-1 text-nota font-bold lg:min-h-[3.375rem] lg:flex-row lg:gap-2 lg:px-3.5 lg:text-texto ${
                  actual ? "bg-azul text-blanco" : "text-noche hover:bg-azul-claro"
                }`}
              >
                <Icono nombre={icono} />
                {nombre}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
