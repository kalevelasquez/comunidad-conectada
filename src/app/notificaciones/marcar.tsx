"use client";

import { useEffect } from "react";
import { avisarCampana } from "@/components/campana";
import { esNueva } from "@/lib/notificaciones";
import { cerrarLista, guardarVistas, useVistasAntes } from "@/lib/vistas-visitante";

/**
 * Marca lo que se ve en pantalla. Va aquí y no al preparar la página, porque Next.js
 * puede prepararla antes de que la persona la abra.
 */
export function MarcarVistas({ hasta, cuenta }: { hasta: string; cuenta: boolean }) {
  useEffect(() => {
    const espera = setTimeout(async () => {
      if (cuenta) {
        await fetch("/notificaciones/nuevas", { method: "POST", body: JSON.stringify({ hasta }) }).catch(() => null);
      } else {
        guardarVistas(hasta);
      }
      avisarCampana();
    }, 800);
    return () => {
      clearTimeout(espera);
      cerrarLista();
    };
  }, [hasta, cuenta]);
  return null;
}

export function EtiquetaNueva() {
  return <span className="rounded-2xl bg-azul px-3 py-1 font-bold text-blanco">Nueva</span>;
}

/** Sin cuenta, solo el teléfono sabe qué es nuevo. */
export function NuevaVisitante({ creada }: { creada: string }) {
  return esNueva(creada, useVistasAntes()) ? <EtiquetaNueva /> : null;
}
