"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import { categorias, type DatosAviso, type EstadoFormulario } from "@/lib/avisos";
import { AreaTexto } from "./area-texto";
import { Boton } from "./boton";
import { Campo } from "./campo";
import { Casilla } from "./casilla";
import { MensajeError } from "./mensaje";
import { Opcion } from "./opcion";

type Props = {
  id?: string;
  inicial: DatosAviso;
  hoy: string;
  ultimoDia: string;
  accion: (anterior: EstadoFormulario, datos: FormData) => Promise<EstadoFormulario>;
  boton: string;
  /** Página a la que se va cuando todo salió bien. */
  destino: string;
  conDestacado?: boolean;
  /** Se llama con cada cambio, para guardar un borrador. */
  alCambiar?: (datos: DatosAviso) => void;
  alTerminar?: () => void;
};

export function FormularioAviso(props: Props) {
  const { id, inicial, hoy, ultimoDia, accion, boton, destino, conDestacado, alCambiar, alTerminar } = props;
  const router = useRouter();
  const [datos, setDatos] = useState(inicial);
  const [estado, enviar, enviando] = useActionState(accion, {});
  const errores = estado.errores ?? {};

  const cambiar = (cambio: Partial<DatosAviso>) => {
    const nuevos = { ...datos, ...cambio };
    setDatos(nuevos);
    alCambiar?.(nuevos);
  };

  useEffect(() => {
    if (!estado.listo) return;
    alTerminar?.();
    router.push(destino);
  }, [estado, alTerminar, router, destino]);

  return (
    <form action={enviar} noValidate className="grid grid-cols-1 gap-5">
      {id ? <input type="hidden" name="id" value={id} /> : null}
      <fieldset>
        <legend className="mb-2.5 font-titulo text-subtitulo font-bold">1. ¿De qué trata?</legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] gap-2">
          {categorias.map((c) => (
            <Opcion key={c} name="categoria" value={c} checked={datos.categoria === c} onChange={() => cambiar({ categoria: c })}>
              {c}
            </Opcion>
          ))}
        </div>
        <p aria-live="polite" className="font-bold text-error">{errores.categoria}</p>
      </fieldset>
      <div className="grid grid-cols-1 gap-4">
        <h2 className="text-subtitulo">2. Escribe el aviso</h2>
        <Campo name="titulo" etiqueta="Título" ayuda="Corto, por ejemplo «Venta de tamales»." maxLength={80} value={datos.titulo} onChange={(e) => cambiar({ titulo: e.target.value })} error={errores.titulo} />
        <AreaTexto name="texto" etiqueta="Aviso" ayuda="Escribe la hora y el lugar. Todos podrán leerlo." maxLength={600} value={datos.texto} onChange={(e) => cambiar({ texto: e.target.value })} error={errores.texto} />
      </div>
      <div className="grid grid-cols-1 gap-4">
        <h2 className="text-subtitulo">3. Elige las fechas</h2>
        <Campo name="fecha" type="date" etiqueta="¿Qué día ocurre?" ayuda="Déjalo vacío si no tiene un día." min={hoy} value={datos.fecha} onChange={(e) => cambiar({ fecha: e.target.value })} error={errores.fecha} />
        <Campo name="vence_el" type="date" etiqueta="¿Hasta qué día se publica?" ayuda="Después se quita solo." min={hoy} max={ultimoDia} value={datos.vence_el} onChange={(e) => cambiar({ vence_el: e.target.value })} error={errores.vence_el} />
      </div>
      <Casilla name="urgente" checked={datos.urgente} onChange={(e) => cambiar({ urgente: e.target.checked })}>
        Es urgente. Solo si los vecinos deben saberlo hoy, como un corte de luz.
      </Casilla>
      {conDestacado ? (
        <>
          <Casilla name="destacado" checked={datos.destacado} onChange={(e) => cambiar({ destacado: e.target.checked })}>
            Es un aviso importante. Sale primero y en amarillo.
          </Casilla>
          <Casilla name="enviar_correo" checked={datos.enviar_correo} onChange={(e) => cambiar({ enviar_correo: e.target.checked })}>
            Enviar por correo a los vecinos que aceptaron recibirlos.
          </Casilla>
        </>
      ) : null}
      <MensajeError>{estado.error ?? (estado.errores ? "Revisa lo que está marcado en rojo." : null)}</MensajeError>
      <Boton type="submit" disabled={enviando || estado.listo}>
        {enviando || estado.listo ? "Guardando…" : boton}
      </Boton>
    </form>
  );
}
