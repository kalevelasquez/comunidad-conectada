import type { Metadata } from "next";
import { BotonEnlace } from "@/components/boton";
import { Tarjeta } from "@/components/tarjeta";
import { TarjetaEvento } from "@/components/tarjeta-evento";
import { accesoDirectiva, reservasEntre } from "@/lib/directiva";
import { enElSalvador, instante } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { Listo, PaginaPanel } from "../marco";
import { Borrar } from "./borrar";

export const metadata: Metadata = { title: "Administrar eventos" };

export default function PaginaEventosDirectiva({ searchParams }: PageProps<"/directiva/eventos">) {
  return (
    <PaginaPanel ruta="/directiva/eventos" titulo="Administrar eventos" descripcion="Partidos y actividades que vienen." angosto>
      <Contenido searchParams={searchParams} />
    </PaginaPanel>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/directiva/eventos">, "searchParams">) {
  if (!(await accesoDirectiva("/directiva/eventos"))) return null;
  const { guardado } = await searchParams;
  const supabase = await crearClienteServidor();
  const ahora = new Date();
  const hoy = enElSalvador(ahora).dia;
  const [eventos, franjas, reservas] = await Promise.all([
    supabase.from("eventos").select("id, tipo, titulo, inicio, lugar").gte("inicio", instante(hoy, "00:00").toISOString()).order("inicio").limit(100),
    supabase.from("franjas").select("id, inicio, fin"),
    reservasEntre(ahora, null, ["pendiente", "aprobada"]),
  ]);
  if (eventos.error || franjas.error) throw new Error("No se pudieron leer los eventos.");

  /** Un evento no aparta la cancha por sí solo: si nadie la apartó, un vecino podría pedir esa hora. */
  const apartar = (evento: { lugar: string; inicio: string }) => {
    const inicio = new Date(evento.inicio);
    if (!/\ben la cancha\b/i.test(evento.lugar) || inicio <= ahora) return null;
    if (reservas.some((r) => r.inicio <= inicio && r.fin > inicio)) return null;
    const { dia, hora } = enElSalvador(inicio);
    const franja = franjas.data.find((f) => f.inicio.slice(0, 5) <= hora && f.fin.slice(0, 5) > hora);
    return `/directiva/registrar?dia=${dia}${franja ? `&franja=${franja.id}` : ""}`;
  };

  return (
    <>
      {guardado ? <Listo>Listo, guardamos los eventos.</Listo> : null}
      <BotonEnlace href="/directiva/eventos/nuevo">Agregar un evento</BotonEnlace>
      <h2 className="text-subtitulo">Próximos eventos</h2>
      {eventos.data.length === 0 ? <Tarjeta>No hay eventos próximos.</Tarjeta> : null}
      {eventos.data.map((evento) => {
        const enlace = apartar(evento);
        return (
          <TarjetaEvento key={evento.id} evento={evento} hoy={hoy}>
            {enlace ? (
              <div className="grid gap-3 rounded-2xl bg-aviso p-3.5">
                <p className="font-bold">La cancha no está apartada a esa hora. Un vecino podría pedirla.</p>
                <BotonEnlace href={enlace} variante="secundario" aria-label={`Apartar la cancha: ${evento.titulo}`}>
                  Apartar la cancha
                </BotonEnlace>
              </div>
            ) : null}
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] items-start gap-2.5">
              <BotonEnlace href={`/directiva/eventos/${evento.id}`} variante="secundario" aria-label={`Cambiar: ${evento.titulo}`}>
                Cambiar
              </BotonEnlace>
              <Borrar id={evento.id} titulo={evento.titulo} />
            </div>
          </TarjetaEvento>
        );
      })}
    </>
  );
}
