import type { ReactNode } from "react";
import { Icono } from "./icono";

/** Error que dice qué hacer. Los lectores de pantalla lo anuncian al aparecer. */
export function MensajeError({ children }: { children: ReactNode }) {
  return (
    <div aria-live="assertive">
      {children ? (
        <p className="flex items-start gap-2.5 rounded-2xl bg-error-fondo px-3.5 py-2.5 font-bold text-error">
          <Icono nombre="alerta" className="mt-0.5 size-6" />
          <span>{children}</span>
        </p>
      ) : null}
    </div>
  );
}

/** Recuadro azul claro para repetir lo que se va a enviar. */
export function Resumen({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div className="rounded-tarjeta bg-azul-claro p-[18px]">
      <p className="font-bold">{titulo}</p>
      {children}
    </div>
  );
}
