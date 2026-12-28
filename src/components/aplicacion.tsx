"use client";

import { useEffect, useSyncExternalStore } from "react";
import { guardarPedido, type PedidoInstalar } from "@/lib/instalacion";

function suscribir(avisar: () => void) {
  window.addEventListener("online", avisar);
  window.addEventListener("offline", avisar);
  return () => {
    window.removeEventListener("online", avisar);
    window.removeEventListener("offline", avisar);
  };
}

/** Prepara la aplicación para instalarse y avisa cuando no hay internet. */
export function Aplicacion() {
  const conectado = useSyncExternalStore(suscribir, () => navigator.onLine, () => true);

  useEffect(() => {
    const alPedir = (evento: Event) => {
      // Evita el cartel del navegador: la persona instala desde /instalar, con explicación.
      evento.preventDefault();
      guardarPedido(evento as PedidoInstalar);
    };
    const alInstalar = () => guardarPedido(null);
    window.addEventListener("beforeinstallprompt", alPedir);
    window.addEventListener("appinstalled", alInstalar);
    // En desarrollo guardaría archivos viejos y confundiría.
    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js", { updateViaCache: "none" }).catch(console.error);
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", alPedir);
      window.removeEventListener("appinstalled", alInstalar);
    };
  }, []);

  return (
    <div role="status">
      {conectado ? null : (
        <p className="bg-aviso px-[20px] py-3 text-center font-bold">No tienes internet. Lo que ves puede estar desactualizado.</p>
      )}
    </div>
  );
}
