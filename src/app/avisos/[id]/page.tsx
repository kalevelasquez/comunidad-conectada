import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/cargando";
import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { Tarjeta } from "@/components/tarjeta";
import { TarjetaAviso } from "@/components/tarjeta-aviso";
import { textoDia } from "@/lib/fechas";
import { leerAviso } from "@/lib/leer-aviso";

export async function generateMetadata({ params }: PageProps<"/avisos/[id]">): Promise<Metadata> {
  const aviso = await leerAviso((await params).id);
  if (!aviso) return { title: "Aviso no disponible", robots: { index: false } };
  const description = [aviso.fecha && `${textoDia(aviso.fecha)}.`, aviso.texto].filter(Boolean).join(" ").slice(0, 200);
  return {
    title: aviso.titulo,
    description,
    openGraph: {
      type: "article",
      locale: "es_SV",
      siteName: "Comunidad Conectada",
      title: aviso.titulo,
      description,
      url: `/avisos/${aviso.id}`,
    },
  };
}

export default function PaginaAviso({ params }: PageProps<"/avisos/[id]">) {
  return (
    <>
      <Encabezado titulo="Aviso" descripcion="Revisado por la directiva." />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:mx-auto lg:max-w-3xl lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Cargando>Buscando el aviso…</Cargando>}>
          <Contenido params={params} />
        </Suspense>
        <BotonEnlace href="/avisos" variante="secundario">
          Ver todos los avisos
        </BotonEnlace>
        <Ayuda />
      </div>
    </>
  );
}

async function Contenido({ params }: Pick<PageProps<"/avisos/[id]">, "params">) {
  const aviso = await leerAviso((await params).id);
  if (aviso) return <TarjetaAviso aviso={aviso} nivel="h2" />;
  return (
    <Tarjeta>
      <h2 className="text-subtitulo">Este aviso ya no está publicado</h2>
      <p>Puede que haya vencido o que la directiva lo haya retirado.</p>
    </Tarjeta>
  );
}
