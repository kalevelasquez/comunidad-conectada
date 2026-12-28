"use client";

import { useState } from "react";
import { Boton } from "@/components/boton";
import { Formulario } from "../formulario";
import { cambiarRol } from "./acciones";

export function CambiarRol({ id, nombre, rol }: { id: string; nombre: string; rol: "vecino" | "directiva" }) {
  const [preguntando, setPreguntando] = useState(false);
  const dar = rol === "vecino";
  const texto = dar ? "Dar acceso a la directiva" : "Quitar de la directiva";
  if (!preguntando) {
    return (
      <Boton variante="secundario" onClick={() => setPreguntando(true)} aria-label={`${texto}: ${nombre}`}>
        {texto}
      </Boton>
    );
  }
  return (
    <div className="grid gap-3">
      <Formulario accion={cambiarRol} boton={dar ? "Sí, dar acceso" : "Sí, quitar"} variante="secundario">
        <input type="hidden" name="id" value={id} />
        <input type="hidden" name="rol" value={dar ? "directiva" : "vecino"} />
        <p role="status" className="font-bold">
          {dar
            ? `${nombre} podrá ver nombres y teléfonos, y aprobar o rechazar solicitudes. ¿Seguro?`
            : `${nombre} ya no podrá entrar a este panel. ¿Seguro?`}
        </p>
      </Formulario>
      <Boton variante="secundario" onClick={() => setPreguntando(false)}>
        Volver
      </Boton>
    </div>
  );
}
