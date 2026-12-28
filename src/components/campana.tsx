"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import type { RespuestaCampana } from "@/app/notificaciones/nuevas/route";
import { esNueva, nombreCampana } from "@/lib/notificaciones";
import { guardarVistas, leerVistas } from "@/lib/vistas-visitante";
import { Icono } from "./icono";

const EVENTO = "notificaciones-vistas";
export const avisarCampana = () => window.dispatchEvent(new Event(EVENTO));

async function contar(signal: AbortSignal): Promise<number> {
  const respuesta = await fetch("/notificaciones/nuevas", { signal, cache: "no-store" });
  if (!respuesta.ok) throw new Error(String(respuesta.status));
  const datos: RespuestaCampana = await respuesta.json();
  if (datos.cuenta) return datos.nuevas;
  // Primera visita: se empieza a contar desde ahora, para no recibir a nadie con 20 pendientes.
  if (leerVistas() === null) guardarVistas(datos.ahora);
  return datos.fechas.filter((fecha) => esNueva(fecha, leerVistas())).length;
}

export function Campana() {
  return (
    <Suspense fallback={<Enlace nuevas={0} actual={false} />}>
      <CampanaActual />
    </Suspense>
  );
}

/** Se actualiza al cambiar de página, al volver a la aplicación y al leer la lista. */
function CampanaActual() {
  const direccion = usePathname();
  const [nuevas, setNuevas] = useState(0);

  useEffect(() => {
    let pedido = new AbortController();
    const actualizar = () => {
      pedido.abort();
      pedido = new AbortController();
      // Sin internet se queda el último número.
      contar(pedido.signal).then(setNuevas, () => {});
    };
    const alVolver = () => {
      if (document.visibilityState === "visible") actualizar();
    };
    actualizar();
    window.addEventListener(EVENTO, actualizar);
    document.addEventListener("visibilitychange", alVolver);
    return () => {
      pedido.abort();
      window.removeEventListener(EVENTO, actualizar);
      document.removeEventListener("visibilitychange", alVolver);
    };
  }, [direccion]);

  return <Enlace nuevas={nuevas} actual={direccion === "/notificaciones"} />;
}

function Enlace({ nuevas, actual }: { nuevas: number; actual: boolean }) {
  return (
    <Link
      href="/notificaciones"
      aria-current={actual ? "page" : undefined}
      className={`flex min-h-13 max-w-full items-center justify-center gap-2 rounded-boton px-3.5 font-bold lg:min-h-[4.125rem] lg:flex-col lg:gap-0.5 lg:bg-blanco lg:px-2 lg:text-nota lg:shadow-tarjeta ${
        actual ? "text-azul underline underline-offset-4" : "text-noche"
      }`}
    >
      {/* Lo visible va separado en número y palabra: quien escucha recibe la frase completa. */}
      <span className="sr-only">{nombreCampana(nuevas)}</span>
      <span className="relative" aria-hidden="true">
        <Icono nombre="campana" />
        {nuevas > 0 ? (
          <span className="absolute -top-2 left-4 lg:-top-1.5 min-w-6 rounded-full bg-error px-1.5 text-center text-nota leading-6 text-blanco">
            {nuevas > 99 ? "99+" : nuevas}
          </span>
        ) : null}
      </span>
      <span aria-hidden="true" className={`min-w-0 ${nuevas > 0 ? "ml-3 lg:ml-0" : ""}`}>
        {/* &shy; dice dónde cortar la palabra cuando la letra es muy grande. */}
        Notifica&shy;ciones
      </span>
    </Link>
  );
}
