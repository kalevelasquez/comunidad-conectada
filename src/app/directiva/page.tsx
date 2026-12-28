import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { Tarjeta } from "@/components/tarjeta";
import { enlaceEntrar } from "@/lib/acceso";
import { obtenerPerfil } from "@/lib/sesion";

export const metadata: Metadata = { title: "Panel de la directiva" };

export default function PaginaDirectiva() {
  return (
    <>
      <Encabezado
        tono="noche"
        titulo="Panel de la directiva"
        descripcion="Solo se entra con una cuenta autorizada."
      />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Tarjeta>Un momento…</Tarjeta>}>
          <Panel />
        </Suspense>
      </div>
    </>
  );
}

async function Panel() {
  const perfil = await obtenerPerfil();
  if (!perfil) redirect(enlaceEntrar("/directiva"));

  if (perfil.rol !== "directiva") {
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

  return (
    <Tarjeta>
      <h2 className="text-subtitulo">Hola, {perfil.nombre}</h2>
      <p className="mt-1">Muy pronto podrás revisar aquí las solicitudes de los vecinos.</p>
    </Tarjeta>
  );
}
