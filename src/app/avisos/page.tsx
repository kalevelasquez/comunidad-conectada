import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/cargando";
import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { Filtros } from "@/components/filtros";
import { Tarjeta } from "@/components/tarjeta";
import { TarjetaAviso } from "@/components/tarjeta-aviso";
import { categorias, filtroValido } from "@/lib/avisos";
import { enElSalvador } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Avisos", description: "Avisos de Parcelación California, revisados por la directiva." };

export default function PaginaAvisos({ searchParams }: PageProps<"/avisos">) {
  return (
    <>
      <Encabezado titulo="Avisos" descripcion="Revisados por la directiva." />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Cargando>Buscando los avisos…</Cargando>}>
          <Avisos searchParams={searchParams} />
        </Suspense>
        <BotonEnlace href="/avisos/proponer" className="lg:hidden">
          Proponer un aviso
        </BotonEnlace>
        <Ayuda />
      </div>
    </>
  );
}

async function Avisos({ searchParams }: Pick<PageProps<"/avisos">, "searchParams">) {
  const categoria = filtroValido(categorias, (await searchParams).categoria);
  const supabase = await crearClienteServidor();
  let consulta = supabase
    .from("avisos")
    .select("id, categoria, titulo, texto, fecha, destacado")
    // RLS ya oculta lo demás a los vecinos; la directiva puede leer todo y aquí ve lo mismo que ellos.
    .eq("estado", "aprobado")
    .gte("vence_el", enElSalvador(new Date()).dia)
    .order("destacado", { ascending: false })
    .order("fecha", { nullsFirst: false })
    .order("creado_en", { ascending: false });
  if (categoria) consulta = consulta.eq("categoria", categoria);
  const { data, error } = await consulta;
  if (error) throw new Error(`No se pudieron leer los avisos: ${error.message}`);

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[16.3rem_minmax(0,1fr)] lg:gap-8">
      <div className="grid content-start gap-8">
        <Filtros ruta="/avisos" parametro="categoria" elegido={categoria} opciones={categorias.map((c) => ({ valor: c, nombre: c }))} />
        <div className="hidden lg:grid">
          <BotonEnlace href="/avisos/proponer">Proponer un aviso</BotonEnlace>
        </div>
      </div>
      <section aria-label="Avisos" className="grid grid-cols-1 content-start gap-4 lg:grid-cols-2">
        {data.map((aviso) => (
          <TarjetaAviso key={aviso.id} aviso={aviso} nivel="h2" />
        ))}
        {data.length === 0 ? <Tarjeta>{categoria ? `No hay avisos de ${categoria.toLowerCase()} por ahora.` : "No hay avisos por ahora."}</Tarjeta> : null}
      </section>
    </div>
  );
}
