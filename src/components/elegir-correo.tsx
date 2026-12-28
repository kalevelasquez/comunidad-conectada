"use client";

import { useActionState } from "react";
import { elegirCorreo } from "@/app/entrar/correo";
import { Boton } from "./boton";
import { MensajeError } from "./mensaje";
import { Tarjeta } from "./tarjeta";

export function ElegirCorreo({ elegido: inicial, correo }: { elegido: boolean | null; correo: string }) {
  const [estado, enviar, enviando] = useActionState(elegirCorreo, { elegido: inicial });
  const { elegido, error } = estado;
  return (
    <Tarjeta className="grid gap-3">
      <h2 className="text-subtitulo">{elegido === null ? "¿Quieres recibir los avisos por correo?" : "Avisos por correo"}</h2>
      <p role="status" className="wrap-break-word">
        {elegido === null
          ? `Te escribiríamos a ${correo} cuando haya un aviso para todos. Puedes cambiarlo cuando quieras.`
          : elegido
            ? `Sí los recibes, en ${correo}.`
            : "No recibes ningún correo nuestro, solo el código para entrar."}
      </p>
      <MensajeError>{error}</MensajeError>
      <form action={enviar} className="grid grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-2.5">
        {elegido !== true ? (
          <Boton type="submit" name="acepta" value="si" variante="secundario" disabled={enviando}>
            Sí, quiero
          </Boton>
        ) : null}
        {elegido !== false ? (
          <Boton type="submit" name="acepta" value="no" variante="secundario" disabled={enviando}>
            {elegido ? "No recibir más correos" : "No, gracias"}
          </Boton>
        ) : null}
      </form>
    </Tarjeta>
  );
}
