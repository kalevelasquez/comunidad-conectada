"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useState } from "react";
import type { EstadoFormulario } from "@/lib/avisos";
import { nombreTipo, tiposLugar, type DatosLugar } from "@/lib/lugares";
import { Boton } from "./boton";
import { Campo } from "./campo";
import { MarcarEnMapa } from "./marcar-en-mapa";
import { MensajeError } from "./mensaje";
import { Opcion } from "./opcion";
import type { Vista } from "./usar-mapa";

type Props = {
  id?: string;
  inicial: DatosLugar;
  centro: Vista | null;
  accion: (anterior: EstadoFormulario, datos: FormData) => Promise<EstadoFormulario>;
  boton: string;
  /** Página a la que se va cuando todo salió bien. */
  destino: string;
  /** Se llama con cada cambio, para guardar un borrador. */
  alCambiar?: (datos: DatosLugar) => void;
  alTerminar?: () => void;
};

export function FormularioLugar({ id, inicial, centro, accion, boton, destino, alCambiar, alTerminar }: Props) {
  const router = useRouter();
  const [datos, setDatos] = useState(inicial);
  const [estado, enviar, enviando] = useActionState(accion, {});
  const errores = estado.errores ?? {};
  const punto = datos.lat !== null && datos.lng !== null ? { lat: datos.lat, lng: datos.lng } : null;

  const cambiar = (cambio: Partial<DatosLugar>) => {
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
        <legend className="mb-2.5 font-titulo text-subtitulo font-bold">1. ¿Qué es?</legend>
        <div className="grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] gap-2">
          {tiposLugar.map((t) => (
            <Opcion key={t} name="tipo" value={t} checked={datos.tipo === t} onChange={() => cambiar({ tipo: t })}>
              {nombreTipo[t]}
            </Opcion>
          ))}
        </div>
        <p className="mt-2 text-nota text-texto-suave">No pongas casas de familias, solo negocios y lugares de todos.</p>
        <p aria-live="polite" className="font-bold text-error">{errores.tipo}</p>
      </fieldset>
      <div className="grid grid-cols-1 gap-4">
        <h2 className="text-subtitulo">2. Escribe los datos</h2>
        <Campo name="nombre" etiqueta="Nombre del lugar" autoComplete="off" maxLength={80} value={datos.nombre} onChange={(e) => cambiar({ nombre: e.target.value })} error={errores.nombre} />
        <Campo name="direccion" etiqueta="¿Dónde queda?" ayuda="La calle o algo cercano." autoComplete="off" maxLength={160} value={datos.direccion} onChange={(e) => cambiar({ direccion: e.target.value })} error={errores.direccion} />
        <Campo name="horario" etiqueta="Horario" ayuda="Puedes dejarlo vacío." autoComplete="off" maxLength={120} value={datos.horario} onChange={(e) => cambiar({ horario: e.target.value })} error={errores.horario} />
        <Campo name="telefono" type="tel" etiqueta="Teléfono del lugar" ayuda="Todos podrán verlo. Puedes dejarlo vacío." autoComplete="off" maxLength={20} value={datos.telefono} onChange={(e) => cambiar({ telefono: e.target.value })} error={errores.telefono} />
      </div>
      <div className="grid grid-cols-1 gap-3">
        <h2 className="text-subtitulo">3. Marca el lugar</h2>
        <p>Acerca el mapa y toca donde queda.</p>
        <MarcarEnMapa punto={punto} centro={centro} alMarcar={cambiar} error={errores.lat ?? errores.lng} />
      </div>
      {datos.tipo === "negocio" ? (
        <div>
          <label className="flex min-h-15 cursor-pointer items-center gap-3.5 rounded-boton border-2 border-borde px-4 py-3">
            <input type="checkbox" name="dueno_autoriza" value="si" checked={datos.dueno_autoriza} onChange={(e) => cambiar({ dueno_autoriza: e.target.checked })} className="size-7 shrink-0 accent-azul" />
            El dueño del negocio dio permiso para ponerlo en el mapa.
          </label>
          <p aria-live="polite" className="font-bold text-error">{errores.dueno_autoriza}</p>
        </div>
      ) : null}
      <MensajeError>{estado.error ?? (estado.errores ? "Revisa lo que está marcado en rojo." : null)}</MensajeError>
      <Boton type="submit" disabled={enviando || estado.listo}>
        {enviando || estado.listo ? "Guardando…" : boton}
      </Boton>
    </form>
  );
}
