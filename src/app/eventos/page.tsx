import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/cargando";
import { Ayuda } from "@/components/ayuda";
import { Encabezado } from "@/components/encabezado";
import { Filtros } from "@/components/filtros";
import { Tarjeta } from "@/components/tarjeta";
import { TarjetaEvento } from "@/components/tarjeta-evento";
import { filtroValido, tiposEvento } from "@/lib/avisos";
import { enElSalvador, instante, textoMes } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export const metadata: Metadata = { title: "Partidos y eventos", description: "Próximos partidos y actividades de Parcelación California." };

export default function PaginaEventos({ searchParams }: PageProps<"/eventos">) {
  return (
    <>
      <Encabezado titulo="Partidos y eventos" descripcion="Lo que viene en la comunidad." />
      <div className="px-[20px] pt-5 lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Cargando>Buscando los eventos…</Cargando>}>
          <Eventos searchParams={searchParams} />
        </Suspense>
      </div>
    </>
  );
}

async function Eventos({ searchParams }: Pick<PageProps<"/eventos">, "searchParams">) {
  const tipo = filtroValido(tiposEvento, (await searchParams).tipo);
  const supabase = await crearClienteServidor();
  const hoy = enElSalvador(new Date()).dia;
  let consulta = supabase
    .from("eventos")
    .select("id, tipo, titulo, inicio, lugar")
    .gte("inicio", instante(hoy, "00:00").toISOString())
    .order("inicio")
    .limit(100);
  if (tipo) consulta = consulta.eq("tipo", tipo);
  const { data, error } = await consulta;
  if (error) throw new Error(`No se pudieron leer los eventos: ${error.message}`);

  const meses = Map.groupBy(data, (evento) => textoMes(enElSalvador(new Date(evento.inicio)).dia));

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[18.1rem_minmax(0,1fr)] lg:gap-8">
      <Filtros
        ruta="/eventos"
        parametro="tipo"
        elegido={tipo}
        columnas={3}
        opciones={[
          { valor: "Partido", nombre: "Partidos" },
          { valor: "Actividad", nombre: "Actividades" },
        ]}
      />
      <div className="grid grid-cols-1 content-start gap-4 lg:row-span-2">
        {[...meses].map(([mes, eventos]) => (
          <section key={mes} className="grid grid-cols-1 gap-3">
            <h2 className="text-subtitulo">{mes}</h2>
            {eventos.map((evento) => (
              <TarjetaEvento key={evento.id} evento={evento} hoy={hoy} />
            ))}
          </section>
        ))}
        {data.length === 0 ? <Tarjeta>No hay {tipo === "Partido" ? "partidos" : tipo ? "actividades" : "eventos"} por ahora.</Tarjeta> : null}
      </div>
      <div className="self-start">
        <Ayuda />
      </div>
    </div>
  );
}
