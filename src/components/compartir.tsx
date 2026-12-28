"use client";

import { useState } from "react";
import { Boton } from "./boton";

/** Abre el menú de compartir del teléfono. Si no existe, copia el enlace. */
export function Compartir({ ruta, titulo }: { ruta: string; titulo: string }) {
  const [mensaje, setMensaje] = useState("");

  async function compartir() {
    const url = new URL(ruta, window.location.origin).toString();
    if (navigator.share) {
      try {
        await navigator.share({ title: titulo, url });
        return;
      } catch (error) {
        // La persona cerró el menú: no es un error.
        if (error instanceof DOMException && error.name === "AbortError") return;
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setMensaje("Copiamos el enlace. Pégalo en WhatsApp o donde quieras.");
    } catch {
      setMensaje(`Copia este enlace: ${url}`);
    }
  }

  return (
    <>
      <Boton variante="secundario" onClick={compartir} aria-label={`Compartir: ${titulo}`}>
        Compartir
      </Boton>
      <p role="status" className="wrap-anywhere text-nota">{mensaje}</p>
    </>
  );
}
