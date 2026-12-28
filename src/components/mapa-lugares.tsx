"use client";

import type { Marker } from "leaflet";
import { useEffect, useRef, useState } from "react";
import { textoMes } from "@/lib/fechas";
import { enlaceComoLlegar, nombreTipo, type LugarNumerado } from "@/lib/lugares";
import { estiloNumero } from "./numero-lugar";
import { Tarjeta } from "./tarjeta";
import { useMapa, vistaPais, type Vista } from "./usar-mapa";

/** Mapa, detalle y lista. Elegir en uno cambia los otros. */
export function MapaLugares({ lugares, centro }: { lugares: LugarNumerado[]; centro: Vista | null }) {
  const [id, setId] = useState(lugares[0]?.id);
  const elegido = lugares.find((l) => l.id === id) ?? lugares[0];
  const { caja, listo, fallo } = useMapa();
  const marcas = useRef(new Map<string, Marker>());
  const detalle = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!listo) return;
    const { L, mapa } = listo;
    const puestas = marcas.current;
    // Primero la vista: sin ella Leaflet todavía no dibuja los marcadores.
    if (centro) mapa.setView([centro.lat, centro.lng], centro.zoom);
    else if (lugares.length > 0) mapa.fitBounds(L.latLngBounds(lugares.map((l) => [l.lat, l.lng])), { padding: [48, 48], maxZoom: 17 });
    else mapa.setView([vistaPais.lat, vistaPais.lng], vistaPais.zoom);
    for (const lugar of lugares) {
      const marca = L.marker([lugar.lat, lugar.lng], { icon: L.divIcon({ className: "", iconSize: [52, 52] }) })
        .on("click", () => setId(lugar.id))
        .addTo(mapa);
      const caja = marca.getElement();
      if (caja) {
        caja.textContent = String(lugar.numero);
        caja.setAttribute("aria-label", `${lugar.numero}. ${lugar.nombre}`);
        // Leaflet solo escucha los toques: el teclado se agrega aquí.
        caja.addEventListener("keydown", (e) => {
          if (e.key !== "Enter" && e.key !== " ") return;
          e.preventDefault();
          setId(lugar.id);
        });
      }
      puestas.set(lugar.id, marca);
    }
    return () => {
      for (const marca of puestas.values()) marca.remove();
      puestas.clear();
    };
  }, [listo, lugares, centro]);

  useEffect(() => {
    if (!listo) return;
    for (const lugar of lugares) {
      const marca = marcas.current.get(lugar.id);
      const esElegido = lugar.id === elegido?.id;
      marca?.setZIndexOffset(esElegido ? 1000 : 0);
      const caja = marca?.getElement();
      if (!caja) continue;
      caja.classList.remove(...caja.classList.values().filter((c) => !c.startsWith("leaflet-")));
      caja.classList.add(...estiloNumero(lugar.tipo, esElegido).split(" "), "shadow-tarjeta");
      caja.setAttribute("aria-pressed", String(esElegido));
    }
  }, [listo, lugares, elegido]);

  function elegirEnLista(lugar: LugarNumerado) {
    setId(lugar.id);
    listo?.mapa.panTo([lugar.lat, lugar.lng]);
    // En el teléfono el detalle está arriba de la lista.
    detalle.current?.scrollIntoView({ block: "nearest" });
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[minmax(0,1fr)_21.9rem] lg:gap-7">
      <div>
        <div className="relative isolate overflow-hidden rounded-tarjeta bg-azul-claro shadow-tarjeta">
          <div ref={caja} role="region" aria-label="Mapa de la comunidad" className="mapa h-75 lg:h-170" />
          {!listo ? <p className="absolute inset-0 grid place-items-center p-6 text-center">{fallo ? "" : "Cargando el mapa…"}</p> : null}
        </div>
        <p role="status" className="mt-2 text-texto-suave">
          {fallo ? "El mapa no cargó. Revisa tu internet. La lista de lugares sí funciona." : ""}
        </p>
      </div>
      <div className="grid grid-cols-1 content-start gap-4">
        <div ref={detalle} aria-live="polite" className="scroll-mt-4">
          {elegido ? <Detalle lugar={elegido} /> : <Tarjeta>Todavía no hay lugares aquí.</Tarjeta>}
        </div>
        {lugares.length > 0 ? (
          <section className="grid grid-cols-1 gap-3">
            <h2 className="text-subtitulo lg:sr-only">Lista de lugares</h2>
            <ul className="rounded-tarjeta bg-blanco p-2 shadow-tarjeta">
              {lugares.map((lugar) => {
                const esElegido = lugar.id === elegido?.id;
                return (
                  <li key={lugar.id}>
                    <button
                      type="button"
                      aria-pressed={esElegido}
                      onClick={() => elegirEnLista(lugar)}
                      className={`flex min-h-14 w-full items-center gap-3.5 rounded-2xl px-2.5 py-2 text-left font-titulo font-semibold ${esElegido ? "bg-azul-claro" : "hover:bg-fondo"}`}
                    >
                      <span className={`size-10 shrink-0 ${estiloNumero(lugar.tipo, esElegido)}`}>{lugar.numero}</span>
                      <span className="min-w-0 wrap-break-word">{lugar.nombre}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ) : null}
      </div>
    </div>
  );
}

function Detalle({ lugar: l }: { lugar: LugarNumerado }) {
  return (
    <Tarjeta>
      <p className="font-bold text-texto-suave">{nombreTipo[l.tipo]}</p>
      <h2 className="text-subtitulo">
        {l.numero}. {l.nombre}
      </h2>
      {l.direccion ? <p>{l.direccion}</p> : null}
      {l.horario ? <p className="font-bold">{l.horario}</p> : null}
      {l.telefono ? (
        <a href={`tel:+503${l.telefono.replace(/\D/g, "")}`} className="inline-block py-[0.8rem] underline underline-offset-4">
          Llamar: <span className="whitespace-nowrap">{l.telefono}</span>
        </a>
      ) : null}
      {l.revisado_el ? <p className="text-nota text-texto-suave">Revisado en {textoMes(l.revisado_el).toLowerCase()}.</p> : null}
      <a
        href={enlaceComoLlegar(l)}
        target="_blank"
        rel="noopener"
        aria-label={`Cómo llegar: ${l.nombre}`}
        className="mt-4 flex min-h-15 items-center justify-center rounded-boton bg-azul-claro px-6 py-3 font-titulo font-semibold text-azul-oscuro hover:brightness-95"
      >
        Cómo llegar
      </a>
    </Tarjeta>
  );
}
