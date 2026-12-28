"use client";

import { useState } from "react";
import { Campo } from "@/components/campo";

/** Los datos se conservan aunque el envío falle. */
export function Contacto() {
  const [nombre, setNombre] = useState("");
  const [telefono, setTelefono] = useState("");
  return (
    <fieldset className="grid gap-3">
      <legend className="mb-2.5 font-titulo text-subtitulo font-bold">
        <span className="lg:hidden">4. </span>
        <span className="hidden lg:inline">3. </span>
        ¿Quién la pidió?
      </legend>
      <Campo name="nombre" etiqueta="Nombre" autoComplete="off" maxLength={80} value={nombre} onChange={(e) => setNombre(e.target.value)} />
      <Campo
        name="telefono"
        type="tel"
        etiqueta="Teléfono"
        ayuda="Los 8 números, por ejemplo 7555 0101."
        autoComplete="off"
        maxLength={20}
        value={telefono}
        onChange={(e) => setTelefono(e.target.value)}
      />
    </fieldset>
  );
}
