import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { z } from "zod";
import { BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { Estado } from "@/components/estado";
import { Tarjeta } from "@/components/tarjeta";
import { cargarCalendario } from "@/lib/calendario";
import { accesoDirectiva, reservaPorId, reservasEntre, type ReservaDirectiva } from "@/lib/directiva";
import { salir } from "../entrar/acciones";
import { Deshacer, Quitar, Revisar } from "./decisiones";
import { SinPermiso } from "./sin-permiso";
import { describir, TarjetaReserva } from "./tarjeta-reserva";

export const metadata: Metadata = { title: "Panel de la directiva" };

export default function PaginaDirectiva({ searchParams }: PageProps<"/directiva">) {
  return (
    <Suspense fallback={<Marco titulo="Panel de la directiva">{<Tarjeta>Un momento…</Tarjeta>}</Marco>}>
      <Panel searchParams={searchParams} />
    </Suspense>
  );
}

function Marco({ titulo, descripcion, esquina, children }: { titulo: string; descripcion?: string; esquina?: ReactNode; children: ReactNode }) {
  return (
    <>
      <Encabezado
        tono="noche"
        titulo={titulo}
        descripcion={descripcion ?? "Solo se entra con una cuenta autorizada."}
        esquina={esquina}
      />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:px-0 lg:pt-7.5">{children}</div>
    </>
  );
}

async function Panel({ searchParams }: Pick<PageProps<"/directiva">, "searchParams">) {
  const [{ hecho }, perfil] = await Promise.all([searchParams, accesoDirectiva("/directiva")]);
  if (!perfil) {
    return (
      <Marco titulo="Panel de la directiva">
        <SinPermiso />
      </Marco>
    );
  }

  const ahora = new Date();
  const idHecho = z.uuid().safeParse(hecho);
  const [todas, calendario, reciente] = await Promise.all([
    reservasEntre(ahora, null, ["pendiente", "aprobada", "rechazada"]),
    cargarCalendario({}),
    idHecho.success ? reservaPorId(idHecho.data) : null,
  ]);
  const futuras = todas.filter((r) => r.inicio > ahora);
  const pendientes = futuras.filter((r) => r.estado === "pendiente");
  const aprobadas = futuras.filter((r) => r.estado === "aprobada");
  const rechazadas = futuras.filter((r) => r.estado === "rechazada");

  const titulo =
    pendientes.length === 0
      ? "Nada por revisar"
      : pendientes.length === 1
        ? "1 solicitud por revisar"
        : `${pendientes.length} solicitudes por revisar`;

  return (
    <Marco
      titulo={titulo}
      descripcion="Panel de la directiva. Solo se entra con una cuenta autorizada."
      esquina={
        <form action={salir}>
          <button type="submit" className="min-h-13 rounded-2xl bg-blanco px-4.5 font-bold text-noche">
            Salir
          </button>
        </form>
      }
    >
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_22.5rem] lg:items-start lg:gap-9">
        <div className="grid grid-cols-1 gap-4">
          {reciente ? <Hecho reserva={reciente} /> : null}
          <h2 className="sr-only">Por revisar</h2>
          {pendientes.length === 0 ? <Tarjeta>Las solicitudes nuevas de los vecinos aparecerán aquí.</Tarjeta> : null}
          {pendientes.map((r) => (
            <TarjetaReserva key={r.id} reserva={r}>
              <Revisar id={r.id} descripcion={describir(r)} conAprobar />
            </TarjetaReserva>
          ))}
        </div>

        <aside className="grid gap-4">
          <Tarjeta className="grid gap-3">
            <h2 className="text-subtitulo">La cancha hoy</h2>
            <ul className="grid gap-2.5">
              {calendario.dias[0].horas.map((hora) => (
                <li key={hora.franja} className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
                  {hora.texto}
                  <span
                    className={`rounded-2xl px-3 py-1 font-bold ${
                      hora.estado === "libre" ? "bg-azul-claro text-azul-oscuro" : "bg-gris text-texto-suave"
                    }`}
                  >
                    <Estado nombre={hora.estado} />
                  </span>
                </li>
              ))}
            </ul>
          </Tarjeta>
          <BotonEnlace href="/directiva/registrar" variante="secundario">
            Anotar una reserva en persona
          </BotonEnlace>
          <BotonEnlace href="/directiva/mantenimiento" variante="secundario">
            Cerrar la cancha por mantenimiento
          </BotonEnlace>
          <BotonEnlace href="/directiva/horarios" variante="secundario">
            Cambiar los horarios
          </BotonEnlace>
        </aside>
      </div>

      <Lista titulo="Próximas reservas aprobadas" vacia="Todavía no hay reservas aprobadas." reservas={aprobadas} />
      {rechazadas.length > 0 ? <Lista titulo="Rechazadas" vacia="" reservas={rechazadas} /> : null}
    </Marco>
  );
}

function Corregir({ reserva }: { reserva: ReservaDirectiva }) {
  const Boton = reserva.anotada ? Quitar : Deshacer;
  return <Boton id={reserva.id} descripcion={describir(reserva)} />;
}

function Lista({ titulo, vacia, reservas }: { titulo: string; vacia: string; reservas: ReservaDirectiva[] }) {
  return (
    <section className="mt-4 grid grid-cols-1 gap-4">
      <h2 className="text-subtitulo">{titulo}</h2>
      {reservas.length === 0 ? <Tarjeta>{vacia}</Tarjeta> : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {reservas.map((r) => (
          <TarjetaReserva key={r.id} reserva={r} conEstado>
            <Corregir reserva={r} />
          </TarjetaReserva>
        ))}
      </div>
    </section>
  );
}

/** Confirma lo último que se hizo y permite corregirlo ahí mismo. */
function Hecho({ reserva: r }: { reserva: ReservaDirectiva }) {
  const frase = {
    aprobada: r.motivo === "Mantenimiento" ? "Cerraste la cancha" : r.anotada ? "Anotaste la reserva" : "Aprobaste la reserva",
    rechazada: "Rechazaste la solicitud",
    pendiente: "La solicitud volvió a quedar por revisar",
    cancelada: "Quitaste la reserva",
  }[r.estado];
  return (
    <div className="grid gap-3 rounded-tarjeta bg-azul-claro p-[18px]">
      <p role="status">
        <strong>{frase}:</strong> {describir(r)}.
      </p>
      {r.estado === "aprobada" || r.estado === "rechazada" ? <CorregirEnBlanco reserva={r} /> : null}
    </div>
  );
}

/** El botón azul claro no se distinguiría sobre el recuadro azul claro. */
function CorregirEnBlanco({ reserva }: { reserva: ReservaDirectiva }) {
  return (
    <div className="[&_button]:bg-blanco">
      <Corregir reserva={reserva} />
    </div>
  );
}
