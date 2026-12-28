"use client";

import { useActionState, useState, type ReactNode } from "react";
import { motivos, type Dia } from "@/lib/cancha";
import { Boton } from "./boton";
import { MensajeError, Resumen } from "./mensaje";
import { Opcion } from "./opcion";

export type EstadoSolicitud = { error?: string };

type Props = {
  dias: Dia[];
  inicial: { dia?: string; franja?: number; motivo?: string };
  /** Botones para cambiar de días. */
  navegacion: ReactNode;
  accion: (anterior: EstadoSolicitud, datos: FormData) => Promise<EstadoSolicitud>;
  textoBoton: string;
  nota: string;
  tituloResumen?: string;
  /** Un paso más antes de revisar, por ejemplo quién pidió la cancha en persona. */
  children?: ReactNode;
};

const panel = "lg:rounded-tarjeta lg:bg-blanco lg:p-6 lg:shadow-tarjeta";
const titulo = "font-titulo text-subtitulo font-bold";

/** Los 3 pasos para reservar. Los usan el vecino y la directiva, cada uno con su acción. */
export function Reserva({ dias, inicial, navegacion, accion: enviar, textoBoton, nota, tituloResumen = "Vas a pedir:", children }: Props) {
  const [diaTocado, setDia] = useState(inicial.dia);
  const [franja, setFranja] = useState(inicial.franja);
  const [motivo, setMotivo] = useState(inicial.motivo);
  const [estado, accion, enviando] = useActionState(enviar, {});

  // Si los días cambian, se muestra el primero con una hora libre.
  const dia =
    dias.find((d) => d.dia === diaTocado) ??
    dias.find((d) => d.horas.some((h) => h.estado === "libre")) ??
    dias[0];
  // Una hora elegida deja de contar si otra persona la tomó.
  const hora = dia.dia === diaTocado || diaTocado === undefined
    ? dia.horas.find((h) => h.franja === franja && h.estado === "libre")
    : undefined;

  const elegirDia = (nuevo: string) => {
    setDia(nuevo);
    setFranja(undefined);
  };
  const elegirHora = (nuevoDia: string, nuevaFranja: number) => {
    setDia(nuevoDia);
    setFranja(nuevaFranja);
  };

  return (
    <form action={accion} className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_21.25rem] lg:items-start lg:gap-8">
      {/* Teléfono: primero el día y después la hora. */}
      <div className="grid gap-6 lg:hidden">
        <fieldset>
          <legend className={`mb-2.5 ${titulo}`}>1. Elige el día</legend>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(6.25rem,100%),1fr))] gap-2">
            {dias.map((d) => (
              <Opcion key={d.dia} name="dia-telefono" checked={d.dia === dia.dia} onChange={() => elegirDia(d.dia)}>
                <span className="block text-nota leading-tight">{d.semana}</span>
                <span className="block text-subtitulo leading-tight font-bold">{d.numero}</span>
              </Opcion>
            ))}
          </div>
          <div className="mt-2.5">{navegacion}</div>
        </fieldset>
        <fieldset>
          <legend className={`mb-2.5 ${titulo}`}>2. Elige la hora</legend>
          <div className="grid gap-2">
            {dia.horas.map((h) => (
              <Opcion
                key={h.franja}
                name="hora-telefono"
                estado={h.estado}
                checked={h === hora}
                onChange={() => elegirHora(dia.dia, h.franja)}
              >
                {h.texto}
              </Opcion>
            ))}
          </div>
        </fieldset>
      </div>

      {/* Computadora: los días y las horas en un solo calendario. */}
      <div className={`hidden lg:block ${panel}`}>
        <h2 id="titulo-calendario" className={titulo}>
          1. Elige el día y la hora
        </h2>
        <table aria-labelledby="titulo-calendario" className="mt-3 w-full table-fixed border-separate border-spacing-x-2 border-spacing-y-2">
          <thead>
            <tr>
              <th scope="col" className="w-28 text-nota">Hora</th>
              {dias.map((d) => (
                <th key={d.dia} scope="col" className="text-nota">
                  <span className="block">{d.semana}</span>
                  <span className="block font-titulo text-subtitulo leading-tight">{d.numero}</span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dias[0].horas.map((fila, i) => (
              <tr key={fila.franja}>
                <th scope="row" className="text-left text-nota leading-tight">{fila.texto}</th>
                {dias.map((d) => (
                  <td key={d.dia} className="h-18">
                    <Opcion
                      vertical
                      name="calendario"
                      estado={d.horas[i].estado}
                      checked={d.horas[i] === hora}
                      onChange={() => elegirHora(d.dia, fila.franja)}
                    >
                      {d.texto}, {fila.texto}:
                    </Opcion>
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <div className="mt-4">{navegacion}</div>
      </div>

      <div className={`grid gap-6 ${panel}`}>
        <fieldset>
          <legend className={`mb-2.5 ${titulo}`}>
            <span className="lg:hidden">3. </span>
            <span className="hidden lg:inline">2. </span>
            ¿Para qué la necesitas?
          </legend>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] gap-2">
            {motivos.map((m) => (
              <Opcion key={m} name="opcion-motivo" checked={m === motivo} onChange={() => setMotivo(m)}>
                {m}
              </Opcion>
            ))}
          </div>
        </fieldset>

        {children}

        <div className="grid gap-3">
          <h2 className={`hidden lg:block ${titulo}`}>{children ? "4" : "3"}. Revisa y envía</h2>
          <div aria-live="polite">
            <Resumen titulo={tituloResumen}>
              <p className="font-bold">
                {hora ? `${dia.texto}, de ${hora.texto}` : "Todavía falta elegir una hora libre."}
              </p>
              <p>{motivo ?? "Todavía falta elegir para qué la necesitas."}</p>
            </Resumen>
          </div>
          <input type="hidden" name="dia" value={hora ? dia.dia : ""} />
          <input type="hidden" name="franja" value={hora?.franja ?? ""} />
          <input type="hidden" name="motivo" value={motivo ?? ""} />
          <MensajeError>{estado.error}</MensajeError>
          <Boton type="submit" disabled={enviando}>
            {enviando ? "Enviando…" : textoBoton}
          </Boton>
          <p className="text-nota text-texto-suave">{nota}</p>
        </div>
      </div>
    </form>
  );
}
