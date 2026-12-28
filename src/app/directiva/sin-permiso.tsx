import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { Tarjeta } from "@/components/tarjeta";

export function SinPermiso() {
  return (
    <>
      <Tarjeta className="grid gap-3">
        <h2 className="text-subtitulo">Tu cuenta no tiene permiso para entrar aquí</h2>
        <p>Si eres parte de la directiva, pide a otra persona de la directiva que te dé acceso.</p>
        <BotonEnlace href="/">Volver al inicio</BotonEnlace>
      </Tarjeta>
      <Ayuda />
    </>
  );
}
