"use client";

import { useActionState, useState } from "react";
import { Boton } from "@/components/boton";
import { Campo } from "@/components/campo";
import { MensajeError } from "@/components/mensaje";
import { enviarCodigo, verificarCodigo, type EstadoAcceso } from "./acciones";

const inicial: EstadoAcceso = { paso: "correo", correo: "" };

async function avanzar(anterior: EstadoAcceso, datos: FormData): Promise<EstadoAcceso> {
  try {
    return datos.get("accion") === "verificar"
      ? await verificarCodigo(anterior, datos)
      : await enviarCodigo(anterior, datos);
  } catch (error) {
    // redirect() funciona lanzando un error propio de Next.js: hay que dejarlo pasar.
    if (error instanceof Error && "digest" in error) throw error;
    return { ...anterior, error: "No pudimos conectarnos. Revisa tu internet y prueba otra vez." };
  }
}

export function FormularioAcceso({ volver }: { volver: string }) {
  // Al cambiar la clave, el formulario vuelve a empezar.
  const [intento, setIntento] = useState(0);
  return <Pasos key={intento} volver={volver} reiniciar={() => setIntento(intento + 1)} />;
}

function Pasos({ volver, reiniciar }: { volver: string; reiniciar: () => void }) {
  const [estado, accion, enviando] = useActionState(avanzar, inicial);

  if (estado.paso === "correo") {
    return (
      <form action={accion} noValidate className="grid gap-4">
        <h2 className="text-subtitulo">1. Escribe tu correo</h2>
        <Campo
          name="correo"
          type="email"
          etiqueta="Tu correo"
          ayuda="Te enviaremos un código de 6 números. No necesitas contraseña."
          autoComplete="email"
          defaultValue={estado.correo}
          error={estado.error}
        />
        <Boton type="submit" name="accion" value="enviar" disabled={enviando}>
          {enviando ? "Enviando…" : "Enviarme el código"}
        </Boton>
      </form>
    );
  }

  return (
    <div className="grid gap-4">
      <form action={accion} noValidate className="grid gap-4">
        <h2 className="text-subtitulo">2. Escribe el código</h2>
        <p role="status">
          {estado.aviso ? `${estado.aviso} ` : ""}Lo enviamos a <strong className="break-words">{estado.correo}</strong>.
          Si no lo ves, busca en correo no deseado.
        </p>
        <input type="hidden" name="correo" value={estado.correo} />
        <input type="hidden" name="volver" value={volver} />
        <Campo
          name="codigo"
          etiqueta="Código de 6 números"
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={7}
          autoFocus
          className="tracking-widest"
        />
        <MensajeError>{estado.error}</MensajeError>
        <Boton type="submit" name="accion" value="verificar" disabled={enviando}>
          {enviando ? "Un momento…" : "Entrar"}
        </Boton>
      </form>
      <form action={accion} className="grid gap-3">
        <input type="hidden" name="correo" value={estado.correo} />
        <input type="hidden" name="reenvio" value="si" />
        <Boton type="submit" name="accion" value="enviar" variante="secundario" disabled={enviando}>
          Enviar otro código
        </Boton>
        <Boton variante="secundario" onClick={reiniciar} disabled={enviando}>
          Usar otro correo
        </Boton>
      </form>
    </div>
  );
}
