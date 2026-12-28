"use client";

import Link from "next/link";
import { useActionState } from "react";
import { Boton } from "@/components/boton";
import { Campo } from "@/components/campo";
import { MensajeError } from "@/components/mensaje";
import { guardarPerfil } from "./acciones";

type Props = { nombre: string; telefono: string; yaAcepto: boolean; volver: string };

export function FormularioPerfil({ nombre, telefono, yaAcepto, volver }: Props) {
  const [estado, accion, guardando] = useActionState(guardarPerfil, { nombre, telefono, errores: {} });
  const { errores } = estado;

  return (
    <form action={accion} noValidate className="grid gap-4">
      <h2 className="text-subtitulo">{yaAcepto ? "Tus datos" : "Completa tus datos"}</h2>
      <p>La directiva los usa para responderte cuando pides la cancha o propones algo. Nadie más los ve.</p>
      <Link href="/privacidad" className="justify-self-start py-[0.8rem] underline underline-offset-4">
        Cómo cuidamos tus datos
      </Link>
      <input type="hidden" name="volver" value={volver} />
      <Campo
        name="nombre"
        etiqueta="Tu nombre"
        autoComplete="name"
        maxLength={80}
        defaultValue={estado.nombre}
        error={errores.nombre}
      />
      <Campo
        name="telefono"
        type="tel"
        etiqueta="Tu teléfono"
        ayuda="Los 8 números, por ejemplo 7555 0101."
        autoComplete="tel-national"
        maxLength={20}
        defaultValue={estado.telefono}
        error={errores.telefono}
      />
      {yaAcepto ? (
        <input type="hidden" name="acepta" value="si" />
      ) : (
        <div>
          <label className="flex min-h-15 cursor-pointer items-center gap-3.5 rounded-boton border-2 border-borde px-4 py-3">
            <input
              type="checkbox"
              name="acepta"
              value="si"
              aria-describedby="acepta-error"
              className="size-7 shrink-0 accent-azul"
            />
            Acepto que la directiva guarde mi nombre y teléfono para responder mis solicitudes.
          </label>
          <p id="acepta-error" aria-live="polite" className="mt-1 font-bold text-error">
            {errores.acepta}
          </p>
        </div>
      )}
      <MensajeError>{errores.general}</MensajeError>
      <Boton type="submit" disabled={guardando}>
        {guardando ? "Guardando…" : "Guardar mis datos"}
      </Boton>
    </form>
  );
}
