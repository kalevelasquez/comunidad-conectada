import type { ReactNode } from "react";
import { Tarjeta } from "./tarjeta";

/**
 * Mensaje mientras llegan los datos. Ocupa toda la pantalla para que lo de abajo
 * no salte al terminar: quien iba a tocar un botón tocaría otro.
 */
export function Cargando({ children = "Un momento…", sinTarjeta }: { children?: ReactNode; sinTarjeta?: boolean }) {
  return <div className="min-h-svh">{sinTarjeta ? <p>{children}</p> : <Tarjeta>{children}</Tarjeta>}</div>;
}
