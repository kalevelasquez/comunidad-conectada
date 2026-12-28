"use client";

import { useSyncExternalStore } from "react";

/** Evento de Chrome, Edge y Samsung Internet. Safari no lo tiene. */
export type PedidoInstalar = Event & { prompt: () => Promise<{ outcome: "accepted" | "dismissed" }> };

// El navegador avisa una sola vez, al abrir la página: se guarda hasta que la persona llegue a /instalar.
let pedido: PedidoInstalar | null = null;
const oyentes = new Set<() => void>();

export function guardarPedido(nuevo: PedidoInstalar | null) {
  pedido = nuevo;
  oyentes.forEach((avisar) => avisar());
}

const suscribir = (avisar: () => void) => {
  oyentes.add(avisar);
  return () => oyentes.delete(avisar);
};

export const usePedidoInstalar = () => useSyncExternalStore(suscribir, () => pedido, () => null);
