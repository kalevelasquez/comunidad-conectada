"use client";

import { useActionState } from "react";
import { Boton } from "@/components/boton";
import { MensajeError } from "@/components/mensaje";
import { Tarjeta } from "@/components/tarjeta";
import { confirmarBaja } from "./acciones";

export function ConfirmarBaja({ token }: { token: string }) {
  const [resultado, enviar, enviando] = useActionState(confirmarBaja, null);
  if (resultado === "listo") {
    return (
      <Tarjeta role="status" className="grid gap-2">
        <h2 className="text-subtitulo">Listo, ya no te escribiremos</h2>
        <p>Los avisos siguen en esta página. Si cambias de idea, elige «Sí, quiero» en «Mi cuenta».</p>
      </Tarjeta>
    );
  }
  return (
    <Tarjeta>
      <form action={enviar} className="grid gap-4">
        <input type="hidden" name="token" value={token} />
        <p>Tampoco te escribiremos cuando la directiva responda tus solicitudes. Verás la respuesta en «Notificaciones».</p>
        <MensajeError>
          {resultado === "invalido"
            ? "Este enlace no está completo. Entra en «Mi cuenta» y elige «No recibir más correos»."
            : resultado === "error"
              ? "No se pudo guardar. Revisa tu internet y prueba otra vez."
              : null}
        </MensajeError>
        <Boton type="submit" disabled={enviando}>
          {enviando ? "Guardando…" : "No recibir más correos"}
        </Boton>
      </form>
    </Tarjeta>
  );
}
