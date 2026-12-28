"use client";

import { useEffect, useEffectEvent, useState } from "react";
import { Boton } from "./boton";
import { estiloNumero } from "./numero-lugar";
import { useMapa, vistaPais, type Vista } from "./usar-mapa";

type Punto = { lat: number; lng: number };
type Props = { punto: Punto | null; centro: Vista | null; alMarcar: (punto: Punto) => void; error?: string };

const redondear = (n: number) => Math.round(n * 1e6) / 1e6;

/** Tocar el mapa, usar la ubicación del teléfono o, con teclado, marcar el centro. */
export function MarcarEnMapa({ punto, centro, alMarcar, error }: Props) {
  const { caja, listo, fallo } = useMapa();
  const [mensaje, setMensaje] = useState("");

  const marcar = useEffectEvent((lat: number, lng: number) => {
    setMensaje("");
    alMarcar({ lat: redondear(lat), lng: redondear(lng) });
  });
  const vistaInicial = useEffectEvent((): Vista => (punto ? { ...punto, zoom: 18 } : (centro ?? vistaPais)));

  useEffect(() => {
    if (!listo) return;
    const { lat, lng, zoom } = vistaInicial();
    listo.mapa.setView([lat, lng], zoom);
    listo.mapa.on("click", (e) => marcar(e.latlng.lat, e.latlng.lng));
  }, [listo]);

  const lat = punto?.lat;
  const lng = punto?.lng;
  useEffect(() => {
    if (!listo || lat === undefined || lng === undefined) return;
    const { L, mapa } = listo;
    const nueva = L.marker([lat, lng], {
      icon: L.divIcon({ className: `${estiloNumero("punto", true)} shadow-tarjeta`, iconSize: [52, 52], html: "✓" }),
      interactive: false,
      keyboard: false,
    }).addTo(mapa);
    return () => {
      nueva.remove();
    };
  }, [listo, lat, lng]);

  function usarUbicacion() {
    setMensaje("Buscando tu ubicación…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setMensaje("");
        alMarcar({ lat: redondear(coords.latitude), lng: redondear(coords.longitude) });
        listo?.mapa.setView([coords.latitude, coords.longitude], 18);
      },
      () => setMensaje("No pudimos saber dónde estás. Toca el mapa para marcar el lugar."),
      { enableHighAccuracy: true, timeout: 15_000 },
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3">
      <div className="relative isolate overflow-hidden rounded-boton border-2 border-borde bg-azul-claro">
        <div ref={caja} role="region" aria-label="Mapa para marcar el lugar" className="mapa h-85 lg:h-110" />
      </div>
      <p role="status" className="font-bold">
        {mensaje || (fallo ? "El mapa no cargó. Revisa tu internet o usa tu ubicación." : punto ? "Listo, el lugar está marcado. Toca otro punto para cambiarlo." : "")}
      </p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(13rem,100%),1fr))] gap-2.5">
        <Boton variante="secundario" onClick={usarUbicacion}>
          Estoy en el lugar ahora
        </Boton>
        <Boton
          variante="secundario"
          disabled={!listo}
          onClick={() => {
            const medio = listo?.mapa.getCenter();
            if (!medio) return;
            setMensaje("");
            alMarcar({ lat: redondear(medio.lat), lng: redondear(medio.lng) });
          }}
        >
          Marcar el centro del mapa
        </Boton>
      </div>
      <p aria-live="polite" className="font-bold text-error">{error}</p>
      <input type="hidden" name="lat" value={lat ?? ""} />
      <input type="hidden" name="lng" value={lng ?? ""} />
    </div>
  );
}
