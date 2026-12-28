import type { Metadata } from "next";
import { Suspense, type ReactNode } from "react";
import { z } from "zod";
import { Cargando } from "@/components/cargando";
import { BotonEnlace } from "@/components/boton";
import { Casilla } from "@/components/casilla";
import { Encabezado } from "@/components/encabezado";
import { Estado } from "@/components/estado";
import { Tarjeta } from "@/components/tarjeta";
import type { EstadoPublicacion } from "@/lib/avisos";
import { cargarCalendario } from "@/lib/calendario";
import { accesoDirectiva, reservaPorId, reservasEntre, type ReservaDirectiva } from "@/lib/directiva";
import { enElSalvador } from "@/lib/fechas";
import { lugaresDirectiva, lugarPorId } from "@/lib/leer-lugares";
import { avisoPorId, avisosDirectiva } from "@/lib/publicaciones";
import { salir } from "../entrar/acciones";
import { aprobarAviso, deshacerAviso, rechazarAviso } from "./avisos/acciones";
import { Deshacer, Quitar, Revisar } from "./decisiones";
import { aprobarLugar, deshacerLugar, rechazarLugar } from "./lugares/acciones";
import { SinPermiso } from "./sin-permiso";
import { TarjetaAvisoDirectiva } from "./tarjeta-aviso-directiva";
import { TarjetaLugarDirectiva } from "./tarjeta-lugar-directiva";
import { describir, TarjetaReserva } from "./tarjeta-reserva";

export const metadata: Metadata = { title: "Panel de la directiva" };

export default function PaginaDirectiva({ searchParams }: PageProps<"/directiva">) {
  return (
    <Suspense fallback={<Marco titulo="Panel de la directiva"><Cargando /></Marco>}>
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
  const [{ hecho, aviso: avisoHecho, lugar: lugarHecho }, perfil] = await Promise.all([searchParams, accesoDirectiva("/directiva")]);
  if (!perfil) {
    return (
      <Marco titulo="Panel de la directiva">
        <SinPermiso />
      </Marco>
    );
  }

  const ahora = new Date();
  const idHecho = z.uuid().safeParse(hecho);
  const idAviso = z.uuid().safeParse(avisoHecho);
  const idLugar = z.uuid().safeParse(lugarHecho);
  const [todas, calendario, reciente, propuestos, avisoReciente, lugares, lugarReciente] = await Promise.all([
    reservasEntre(ahora, null, ["pendiente", "aprobada", "rechazada"]),
    cargarCalendario({}),
    idHecho.success ? reservaPorId(idHecho.data) : null,
    avisosDirectiva(["pendiente"]),
    idAviso.success ? avisoPorId(idAviso.data) : null,
    lugaresDirectiva(["pendiente"]),
    idLugar.success ? lugarPorId(idLugar.data) : null,
  ]);
  const futuras = todas.filter((r) => r.inicio > ahora);
  const pendientes = futuras.filter((r) => r.estado === "pendiente");
  const aprobadas = futuras.filter((r) => r.estado === "aprobada");
  const rechazadas = futuras.filter((r) => r.estado === "rechazada");

  const hoy = enElSalvador(ahora).dia;
  const avisos = propuestos.filter((a) => a.vence_el >= hoy);
  const total = pendientes.length + avisos.length + lugares.length;
  const titulo =
    total === 0 ? "Nada por revisar" : total === 1 ? "1 solicitud por revisar" : `${total} solicitudes por revisar`;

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
          {avisoReciente ? (
            <PublicacionHecha que="el aviso" id={avisoReciente.id} nombre={avisoReciente.titulo} estado={avisoReciente.estado} accion={deshacerAviso} />
          ) : null}
          {lugarReciente ? (
            <PublicacionHecha que="el lugar" id={lugarReciente.id} nombre={lugarReciente.nombre} estado={lugarReciente.estado} accion={deshacerLugar} />
          ) : null}
          <h2 className="sr-only">Por revisar</h2>
          {total === 0 ? <Tarjeta>Las solicitudes nuevas de los vecinos aparecerán aquí.</Tarjeta> : null}
          {pendientes.map((r) => (
            <TarjetaReserva key={r.id} reserva={r}>
              <Revisar id={r.id} descripcion={describir(r)} conAprobar />
            </TarjetaReserva>
          ))}
          {avisos.map((a) => (
            <TarjetaAvisoDirectiva key={a.id} aviso={a}>
              {/* El vecino lo sugiere y la directiva decide. */}
              <Casilla name="urgente" form={`aprobar-${a.id}`} defaultChecked={a.urgente}>
                Publicar como urgente
              </Casilla>
              <Casilla name="enviar_correo" form={`aprobar-${a.id}`} defaultChecked={a.enviar_correo}>
                Enviar por correo a los vecinos que aceptaron recibirlos
              </Casilla>
              <Revisar id={a.id} descripcion={`Aviso, ${a.titulo}`} conAprobar alAprobar={aprobarAviso} alRechazar={rechazarAviso} idFormulario={`aprobar-${a.id}`} />
            </TarjetaAvisoDirectiva>
          ))}
          {lugares.map((l) => (
            <TarjetaLugarDirectiva key={l.id} lugar={l}>
              <Revisar id={l.id} descripcion={`Lugar, ${l.nombre}`} conAprobar alAprobar={aprobarLugar} alRechazar={rechazarLugar} />
            </TarjetaLugarDirectiva>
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
          <BotonEnlace href="/directiva/imprimir" variante="secundario">
            Imprimir el calendario
          </BotonEnlace>
          <BotonEnlace href="/directiva/reporte" variante="secundario">
            Reporte del mes
          </BotonEnlace>
          <BotonEnlace href="/directiva/respaldo" variante="secundario">
            Copia de seguridad
          </BotonEnlace>
          <BotonEnlace href="/directiva/avisos" variante="secundario">
            Administrar avisos
          </BotonEnlace>
          <BotonEnlace href="/directiva/eventos" variante="secundario">
            Administrar eventos
          </BotonEnlace>
          <BotonEnlace href="/directiva/lugares" variante="secundario">
            Administrar el mapa
          </BotonEnlace>
          <BotonEnlace href="/directiva/personas" variante="secundario">
            Personas de la directiva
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

type PropsHecha = { que: "el aviso" | "el lugar"; id: string; nombre: string; estado: EstadoPublicacion; accion: typeof deshacerAviso };

function PublicacionHecha({ que, id, nombre, estado, accion }: PropsHecha) {
  const frase = {
    aprobado: `Publicaste ${que}`,
    rechazado: `Rechazaste ${que}`,
    pendiente: `${que.replace("el", "El")} volvió a quedar por revisar`,
    retirado: `Retiraste ${que}`,
  }[estado];
  return (
    <div className="grid gap-3 rounded-tarjeta bg-azul-claro p-[18px] [&_button]:bg-blanco">
      <p role="status">
        <strong>{frase}:</strong> {nombre}.
      </p>
      {estado === "aprobado" || estado === "rechazado" ? (
        <Deshacer id={id} descripcion={nombre} accion={accion} />
      ) : null}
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
