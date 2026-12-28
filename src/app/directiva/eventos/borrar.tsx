"use client";

import { useState } from "react";
import { Boton } from "@/components/boton";
import { Formulario } from "../formulario";
import { borrarEvento } from "./acciones";

export function Borrar({ id, titulo }: { id: string; titulo: string }) {
  const [preguntando, setPreguntando] = useState(false);
  if (!preguntando) {
    return (
      <Boton variante="secundario" onClick={() => setPreguntando(true)} aria-label={`Borrar: ${titulo}`}>
        Borrar
      </Boton>
    );
  }
  return (
    <div className="grid gap-3">
      <Formulario accion={borrarEvento} boton="Sí, borrar" variante="secundario">
        <input type="hidden" name="id" value={id} />
        <p role="status" className="font-bold">¿Seguro? No se puede recuperar.</p>
      </Formulario>
      <Boton variante="secundario" onClick={() => setPreguntando(false)}>
        Volver
      </Boton>
    </div>
  );
}
