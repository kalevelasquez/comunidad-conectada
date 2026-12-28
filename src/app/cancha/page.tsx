import type { Metadata } from "next";
import { Suspense } from "react";
import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { Tarjeta } from "@/components/tarjeta";
import { construirCalendario, elegirDias, motivos } from "@/lib/cancha";
import { enElSalvador, instante, sumarDias, textoRango } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { Reserva } from "./reserva";

export const metadata: Metadata = {
  title: "Reservar la cancha",
  description: "Mira las horas libres de la cancha de Parcelación California y pide la tuya en 3 pasos.",
};

export default function PaginaCancha({ searchParams }: PageProps<"/cancha">) {
  return (
    <>
      <Encabezado titulo="Reservar la cancha" descripcion="Elige una hora libre. Son 3 pasos." />
      <div className="grid grid-cols-1 gap-6 px-[20px] pt-5 lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Tarjeta>Buscando las horas libres…</Tarjeta>}>
          <Calendario searchParams={searchParams} />
        </Suspense>
        <BotonEnlace href="/mis-solicitudes" variante="secundario" className="lg:justify-self-start">
          Ver mis solicitudes
        </BotonEnlace>
        <Ayuda />
      </div>
    </>
  );
}

async function Calendario({ searchParams }: Pick<PageProps<"/cancha">, "searchParams">) {
  const parametros = await searchParams;
  const supabase = await crearClienteServidor();
  const ahora = new Date();
  const { dias, anterior, siguiente } = elegirDias(enElSalvador(ahora).dia, parametros.desde ?? parametros.dia);
  const ultimo = dias[dias.length - 1];

  const [franjas, ocupados] = await Promise.all([
    supabase.from("franjas").select("id, inicio, fin").order("inicio"),
    supabase.rpc("horarios_ocupados", {
      desde: instante(dias[0], "00:00").toISOString(),
      hasta: instante(sumarDias(ultimo, 1), "00:00").toISOString(),
    }),
  ]);
  if (franjas.error || ocupados.error) {
    throw new Error(`No se pudo leer el calendario: ${(franjas.error ?? ocupados.error)?.message}`);
  }

  const motivo = motivos.find((m) => m === parametros.motivo);
  const dia = dias.find((d) => d === parametros.dia);
  const franja = dia ? Number(parametros.franja) || undefined : undefined;

  return (
    <Reserva
      // Next.js conserva el componente al navegar. Con otra elección en la dirección
      // (al volver de /entrar) hay que empezar de nuevo; al cambiar de días, no.
      key={`${dia}|${franja}|${motivo}`}
      dias={construirCalendario(dias, franjas.data, ocupados.data, ahora)}
      inicial={{ dia, franja, motivo }}
      navegacion={
        <nav aria-label="Cambiar de días" className="grid gap-2.5">
          <p className="font-bold">{textoRango(dias[0], ultimo)}</p>
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-2 lg:max-w-lg">
            {anterior ? (
              <BotonEnlace href={`/cancha?desde=${anterior}`} scroll={false} variante="secundario">
                Días anteriores
              </BotonEnlace>
            ) : null}
            {siguiente ? (
              <BotonEnlace href={`/cancha?desde=${siguiente}`} scroll={false} variante="secundario">
                Días siguientes
              </BotonEnlace>
            ) : null}
          </div>
        </nav>
      }
    />
  );
}
