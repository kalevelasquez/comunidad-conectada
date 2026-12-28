"use client";

import { useActionState, type ReactNode } from "react";
import { Boton } from "@/components/boton";
import { MensajeError } from "@/components/mensaje";
import type { Resultado } from "./acciones";

type Props = {
  accion: (anterior: Resultado, datos: FormData) => Promise<Resultado>;
  boton: string;
  variante?: "principal" | "secundario";
  children: ReactNode;
};

/** Formulario sencillo: campos, error y un botón. */
export function Formulario({ accion, boton, variante, children }: Props) {
  const [estado, enviar, enviando] = useActionState(accion, {});
  return (
    <form action={enviar} className="grid content-start gap-3">
      {children}
      <MensajeError>{estado.error}</MensajeError>
      <Boton type="submit" variante={variante} disabled={enviando}>
        {enviando ? "Guardando…" : boton}
      </Boton>
    </form>
  );
}
