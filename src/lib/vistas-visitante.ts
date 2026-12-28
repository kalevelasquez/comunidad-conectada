"use client";

import { useSyncExternalStore } from "react";

/** Quien no tiene cuenta recuerda en su teléfono hasta dónde vio. Si no se puede guardar, nada sale como nuevo. */
const LLAVE = "notificaciones-vistas";

export function leerVistas(): string | null {
  try {
    return localStorage.getItem(LLAVE);
  } catch {
    return null;
  }
}

export function guardarVistas(hasta: string) {
  try {
    if (hasta > (leerVistas() ?? "")) localStorage.setItem(LLAVE, hasta);
  } catch {
    // El navegador no deja guardar, por ejemplo en modo privado.
  }
}

// Lo visto ANTES de abrir la lista: así «Nueva» no desaparece mientras la persona lee.
let antes: string | null | undefined;
const sinCambios = () => () => {};
export const useVistasAntes = () => useSyncExternalStore(sinCambios, () => (antes ??= leerVistas()), () => null);
export const cerrarLista = () => void (antes = undefined);
