"use client";

import { useActionState, useId, useState, type ReactNode } from "react";
import { Boton } from "@/components/boton";
import { MensajeError } from "@/components/mensaje";
import { aprobar, deshacer, quitar, rechazar, type Resultado } from "./acciones";

type Accion = (anterior: Resultado, datos: FormData) => Promise<Resultado>;
/** «descripcion» dice de qué reserva es cada botón a quien usa lector de pantalla. */
type Props = {
  id: string;
  descripcion: string;
  /** Después de guardar, sigue en la misma página en vez de ir al panel. */
  quedarse?: boolean;
};

export function BotonAccion({
  id, descripcion, quedarse, accion, variante, idFormulario, children,
}: Props & { accion: Accion; variante: "principal" | "secundario"; idFormulario?: string; children: string }) {
  const [estado, enviar, enviando] = useActionState(accion, {});
  return (
    <form id={idFormulario} action={enviar} className="grid content-start gap-3">
      <input type="hidden" name="id" value={id} />
      {quedarse ? <input type="hidden" name="quedarse" value="si" /> : null}
      <Boton type="submit" variante={variante} disabled={enviando} aria-label={`${children}: ${descripcion}`}>
        {enviando ? "Guardando…" : children}
      </Boton>
      <MensajeError>{estado.error}</MensajeError>
    </form>
  );
}

export const Deshacer = ({ accion = deshacer, ...props }: Props & { accion?: Accion }) => (
  <BotonAccion {...props} accion={accion} variante="secundario">Deshacer</BotonAccion>
);

export const Quitar = (props: Props) => (
  <BotonAccion {...props} accion={quitar} variante="secundario">Quitar</BotonAccion>
);

/** Rechazar abre el motivo antes de enviar. Al lado puede ir «Aprobar». */
export function Revisar({
  id, descripcion, conAprobar, notaInicial = "", quedarse, alAprobar = aprobar, alRechazar = rechazar, idFormulario,
}: Props & {
  conAprobar?: boolean;
  notaInicial?: string;
  alAprobar?: Accion;
  alRechazar?: Accion;
  /** Para que una casilla de afuera viaje con «Aprobar». */
  idFormulario?: string;
}) {
  const [rechazando, setRechazando] = useState(false);
  const [nota, setNota] = useState(notaInicial);
  const [estado, enviar, enviando] = useActionState(alRechazar, {});
  const idNota = useId();

  if (!rechazando) {
    return (
      <Pareja>
        <Boton variante="secundario" onClick={() => setRechazando(true)} aria-label={`Rechazar: ${descripcion}`} className="min-h-16">
          Rechazar
        </Boton>
        {conAprobar ? (
          <BotonAccion id={id} descripcion={descripcion} accion={alAprobar} variante="principal" idFormulario={idFormulario}>
            Aprobar
          </BotonAccion>
        ) : null}
      </Pareja>
    );
  }
  return (
    <form action={enviar} className="grid gap-3">
      <input type="hidden" name="id" value={id} />
      {quedarse ? <input type="hidden" name="quedarse" value="si" /> : null}
      <div>
        <label htmlFor={idNota} className="font-bold">
          ¿Por qué no la apruebas?
        </label>
        <p id={`${idNota}-ayuda`} className="text-nota text-texto-suave">
          El vecino leerá este motivo. Puedes dejarlo vacío.
        </p>
        <textarea
          id={idNota}
          name="nota"
          aria-describedby={`${idNota}-ayuda`}
          rows={3}
          maxLength={300}
          autoFocus
          value={nota}
          onChange={(evento) => setNota(evento.target.value)}
          className="mt-2 w-full rounded-boton border-2 border-borde bg-blanco px-4 py-3"
        />
      </div>
      <MensajeError>{estado.error}</MensajeError>
      <Pareja>
        <Boton variante="secundario" onClick={() => setRechazando(false)} disabled={enviando}>
          Volver
        </Boton>
        <Boton type="submit" variante="secundario" disabled={enviando}>
          {enviando ? "Guardando…" : "Sí, rechazar"}
        </Boton>
      </Pareja>
    </form>
  );
}

function Pareja({ children }: { children: ReactNode }) {
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] items-start gap-2.5 lg:max-w-[33rem]">{children}</div>
  );
}
