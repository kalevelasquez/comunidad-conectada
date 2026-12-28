"use client";

import { useState } from "react";
import { Boton } from "@/components/boton";
import { Tarjeta } from "@/components/tarjeta";
import { guardarPedido, usePedidoInstalar } from "@/lib/instalacion";

/** Solo aparece si el navegador permite instalar con un toque. */
export function BotonInstalar() {
  const pedido = usePedidoInstalar();
  const [mensaje, setMensaje] = useState("");

  async function instalar() {
    if (!pedido) return;
    const { outcome } = await pedido.prompt();
    // El navegador solo permite usar cada pedido una vez.
    guardarPedido(null);
    setMensaje(outcome === "accepted" ? "Listo. Busca «Comunidad» en la pantalla de tu teléfono." : "No se instaló. Puedes hacerlo después con estos pasos.");
  }

  if (!pedido && !mensaje) return null;
  return (
    <Tarjeta className="grid gap-3">
      {pedido ? (
        <>
          <p>En este teléfono se instala con un solo toque.</p>
          <Boton onClick={instalar}>Instalar ahora</Boton>
        </>
      ) : null}
      <p role="status" className="font-bold">{mensaje}</p>
    </Tarjeta>
  );
}
