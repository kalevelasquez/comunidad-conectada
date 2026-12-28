import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/cargando";
import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { CambiarDias } from "@/components/cambiar-dias";
import { Encabezado } from "@/components/encabezado";
import { Reserva } from "@/components/reserva";
import { cargarCalendario } from "@/lib/calendario";
import { solicitarReserva } from "./acciones";

export const metadata: Metadata = {
  title: "Reservar la cancha",
  description: "Mira las horas libres de la cancha de Parcelación California y pide la tuya en 3 pasos.",
};

export default function PaginaCancha({ searchParams }: PageProps<"/cancha">) {
  return (
    <>
      <Encabezado titulo="Reservar la cancha" descripcion="Elige una hora libre. Son 3 pasos." />
      <div className="grid grid-cols-1 gap-6 px-[20px] pt-5 lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Cargando>Buscando las horas libres…</Cargando>}>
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
  const { dias, anterior, siguiente, inicial } = await cargarCalendario(await searchParams);

  return (
    <Reserva
      // Next.js conserva el componente al navegar. Con otra elección en la dirección
      // (al volver de /entrar) hay que empezar de nuevo; al cambiar de días, no.
      key={`${inicial.dia}|${inicial.franja}|${inicial.motivo}`}
      dias={dias}
      inicial={inicial}
      accion={solicitarReserva}
      textoBoton="Enviar solicitud"
      nota="Solo la directiva verá tu nombre y teléfono."
      navegacion={
        <CambiarDias
          ruta="/cancha"
          primero={dias[0].dia}
          ultimo={dias[dias.length - 1].dia}
          anterior={anterior}
          siguiente={siguiente}
        />
      }
    />
  );
}
