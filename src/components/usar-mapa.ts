"use client";

import type * as Leaflet from "leaflet";
import "leaflet/dist/leaflet.css";
import { useEffect, useRef, useState } from "react";
import { mosaicos } from "@/lib/configuracion";

export type MapaListo = { L: typeof Leaflet; mapa: Leaflet.Map };

/**
 * Prepara un mapa en la caja que recibe el "ref". Leaflet se descarga aparte: si
 * falla, "fallo" es verdadero y el resto de la página sigue funcionando.
 */
export function useMapa() {
  const caja = useRef<HTMLDivElement>(null);
  const [listo, setListo] = useState<MapaListo | null>(null);
  const [fallo, setFallo] = useState(false);

  useEffect(() => {
    let vigente = true;
    let mapa: Leaflet.Map | undefined;
    import("leaflet")
      .then(({ default: L }) => {
        if (!vigente || !caja.current) return;
        // Sin zoom con la rueda: quien baja por la página no debe quedar atrapado en el mapa.
        mapa = L.map(caja.current, { scrollWheelZoom: false, zoomControl: false });
        mapa.attributionControl.setPrefix(false);
        L.control.zoom({ zoomInTitle: "Acercar", zoomOutTitle: "Alejar" }).addTo(mapa);
        L.tileLayer(mosaicos.url, {
          attribution: mosaicos.atribucion,
          maxZoom: mosaicos.zoomMaximo,
          // La política de OpenStreetMap pide saber desde qué sitio se usan.
          referrerPolicy: "strict-origin-when-cross-origin",
        })
          .on("tileerror", () => setFallo(true))
          .on("tileload", () => setFallo(false))
          .addTo(mapa);
        setListo({ L, mapa });
      })
      .catch(() => {
        if (vigente) setFallo(true);
      });
    return () => {
      vigente = false;
      mapa?.remove();
      setListo(null);
    };
  }, []);

  return { caja, listo, fallo };
}

export type Vista = { lat: number; lng: number; zoom: number };

/** Todo El Salvador, para cuando todavía no hay un centro confirmado ni lugares. */
export const vistaPais: Vista = { lat: 13.79, lng: -88.9, zoom: 8 };
