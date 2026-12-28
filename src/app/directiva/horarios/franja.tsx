"use client";

import { useState } from "react";
import { Boton } from "@/components/boton";
import { Campo } from "@/components/campo";
import { Tarjeta } from "@/components/tarjeta";
import { borrarFranja, guardarFranja } from "../acciones";
import { Formulario } from "../formulario";

const pareja = "grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] gap-2.5";

export function Franja({ id, inicio, fin, texto }: { id: number; inicio: string; fin: string; texto: string }) {
  const [modo, setModo] = useState<"ver" | "cambiar" | "borrar">("ver");
  const volver = (
    <Boton variante="secundario" onClick={() => setModo("ver")}>
      Volver
    </Boton>
  );
  // Las horas de la base traen segundos y el campo de hora no los necesita.
  const corta = (hora: string) => hora.slice(0, 5);

  return (
    <Tarjeta className="grid gap-3">
      <h2 className="text-subtitulo">{texto}</h2>
      {modo === "ver" ? (
        <div className={pareja}>
          <Boton variante="secundario" onClick={() => setModo("cambiar")} aria-label={`Cambiar: ${texto}`}>
            Cambiar
          </Boton>
          <Boton variante="secundario" onClick={() => setModo("borrar")} aria-label={`Borrar: ${texto}`}>
            Borrar
          </Boton>
        </div>
      ) : null}
      {modo === "cambiar" ? (
        <>
          <Formulario accion={guardarFranja} boton="Guardar" variante="secundario">
            <input type="hidden" name="id" value={id} />
            <div className={pareja}>
              <Campo name="inicio" type="time" etiqueta="Empieza" defaultValue={corta(inicio)} required />
              <Campo name="fin" type="time" etiqueta="Termina" defaultValue={corta(fin)} required />
            </div>
          </Formulario>
          {volver}
        </>
      ) : null}
      {modo === "borrar" ? (
        <>
          <Formulario accion={borrarFranja} boton="Sí, borrar" variante="secundario">
            <input type="hidden" name="id" value={id} />
            <p role="status" className="font-bold">
              ¿Seguro? Los vecinos ya no podrán pedir esta hora.
            </p>
          </Formulario>
          {volver}
        </>
      ) : null}
    </Tarjeta>
  );
}
