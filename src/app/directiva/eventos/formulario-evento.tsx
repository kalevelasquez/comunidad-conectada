"use client";

import { useActionState, useState } from "react";
import { Boton } from "@/components/boton";
import { Campo } from "@/components/campo";
import { MensajeError } from "@/components/mensaje";
import { Opcion } from "@/components/opcion";
import { tiposEvento } from "@/lib/avisos";
import { guardarEvento } from "./acciones";

type Datos = { tipo: string; titulo: string; dia: string; hora: string; lugar: string };

export function FormularioEvento({ id, inicial, hoy, boton }: { id?: string; inicial: Datos; hoy: string; boton: string }) {
  const [datos, setDatos] = useState(inicial);
  const [estado, enviar, enviando] = useActionState(guardarEvento, {});
  const errores = estado.errores ?? {};
  const cambiar = (cambio: Partial<Datos>) => setDatos({ ...datos, ...cambio });

  return (
    <form action={enviar} noValidate className="grid grid-cols-1 gap-4">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <fieldset>
        <legend className="mb-2.5 font-titulo text-subtitulo font-bold">¿Qué es?</legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] gap-2">
          {tiposEvento.map((t) => (
            <Opcion key={t} name="tipo" value={t} checked={datos.tipo === t} onChange={() => cambiar({ tipo: t })}>
              {t}
            </Opcion>
          ))}
        </div>
        <p aria-live="polite" className="font-bold text-error">{errores.tipo}</p>
      </fieldset>
      <Campo name="titulo" etiqueta="Título" maxLength={80} value={datos.titulo} onChange={(e) => cambiar({ titulo: e.target.value })} error={errores.titulo} />
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(11rem,100%),1fr))] gap-4">
        <Campo name="dia" type="date" etiqueta="Día" min={hoy} value={datos.dia} onChange={(e) => cambiar({ dia: e.target.value })} error={errores.dia} />
        <Campo name="hora" type="time" etiqueta="Hora" value={datos.hora} onChange={(e) => cambiar({ hora: e.target.value })} error={errores.hora} />
      </div>
      <Campo name="lugar" etiqueta="Lugar" ayuda="Por ejemplo «En la cancha»." maxLength={120} value={datos.lugar} onChange={(e) => cambiar({ lugar: e.target.value })} error={errores.lugar} />
      <MensajeError>{estado.error}</MensajeError>
      <Boton type="submit" disabled={enviando}>
        {enviando ? "Guardando…" : boton}
      </Boton>
    </form>
  );
}
