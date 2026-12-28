"use client";

import { useActionState, useState } from "react";
import { Boton } from "@/components/boton";
import { MensajeError } from "@/components/mensaje";
import { cancelarReserva } from "./acciones";

/** Pregunta antes de cancelar, porque otra persona podría tomar la hora enseguida. */
export function Cancelar({ id, descripcion }: { id: string; descripcion: string }) {
  const [preguntando, setPreguntando] = useState(false);
  const [estado, accion, cancelando] = useActionState(cancelarReserva, {});

  if (!preguntando) {
    return (
      <Boton variante="secundario" onClick={() => setPreguntando(true)} aria-label={`Cancelar: ${descripcion}`}>
        Cancelar
      </Boton>
    );
  }
  return (
    <form action={accion} className="grid gap-3">
      <input type="hidden" name="reserva" value={id} />
      <p role="status" className="font-bold">
        ¿Seguro que quieres cancelar? Otra persona podrá pedir esa hora.
      </p>
      <MensajeError>{estado.error}</MensajeError>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-2.5">
        <Boton variante="secundario" autoFocus onClick={() => setPreguntando(false)} disabled={cancelando}>
          No, conservarla
        </Boton>
        <Boton type="submit" variante="secundario" disabled={cancelando}>
          {cancelando ? "Cancelando…" : "Sí, cancelar"}
        </Boton>
      </div>
    </form>
  );
}
