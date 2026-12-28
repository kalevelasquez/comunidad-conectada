import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { Estado, type NombreEstado } from "@/components/estado";
import { Tarjeta } from "@/components/tarjeta";
import { enlaceEntrar } from "@/lib/acceso";
import { leerPeriodo, textoPeriodo } from "@/lib/cancha";
import { enElSalvador } from "@/lib/fechas";
import { obtenerPerfil } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import type { Database } from "@/lib/supabase/tipos";
import { Cancelar } from "./cancelar";

export const metadata: Metadata = { title: "Mis solicitudes" };

export default function PaginaMisSolicitudes({ searchParams }: PageProps<"/mis-solicitudes">) {
  return (
    <>
      <Encabezado titulo="Mis solicitudes" descripcion="Aquí ves la respuesta de la directiva." />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:mx-auto lg:max-w-3xl lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Tarjeta>Buscando tus solicitudes…</Tarjeta>}>
          <Solicitudes searchParams={searchParams} />
        </Suspense>
        <Ayuda />
      </div>
    </>
  );
}

const estados: Record<Database["public"]["Enums"]["estado_reserva"], NombreEstado> = {
  pendiente: "en-revision",
  aprobada: "aprobada",
  rechazada: "rechazada",
  cancelada: "cancelada",
};

const estadosAviso: Record<Database["public"]["Enums"]["estado_publicacion"], NombreEstado> = {
  pendiente: "en-revision",
  aprobado: "publicado",
  rechazado: "rechazado",
  retirado: "retirado",
};

async function Solicitudes({ searchParams }: Pick<PageProps<"/mis-solicitudes">, "searchParams">) {
  const [{ enviada }, perfil] = await Promise.all([searchParams, obtenerPerfil()]);
  if (!perfil) redirect(enlaceEntrar("/mis-solicitudes"));

  const supabase = await crearClienteServidor();
  const ahora = new Date();
  const { data, error } = await supabase
    .from("reservas")
    .select("id, motivo, periodo, estado, nota_directiva")
    // La directiva puede leer todas: aquí solo van las propias.
    .eq("usuario_id", perfil.id)
    .order("periodo", { ascending: false })
    .limit(50);
  const avisos = await supabase
    .from("avisos")
    .select("id, titulo, estado, vence_el, nota_directiva")
    .eq("autor_id", perfil.id)
    .order("creado_en", { ascending: false })
    .limit(30);
  if (avisos.error) throw new Error(`No se pudieron leer los avisos: ${avisos.error.message}`);
  const hoy = enElSalvador(ahora).dia;
  if (error) throw new Error(`No se pudieron leer las solicitudes: ${error.message}`);

  const reservas = data.map((reserva) => {
    const periodo = leerPeriodo(reserva.periodo);
    const activa = reserva.estado === "pendiente" || reserva.estado === "aprobada";
    return { ...reserva, ...textoPeriodo(periodo), vigente: activa && periodo.inicio > ahora };
  });
  const vigentes = reservas.filter((r) => r.vigente).reverse();
  const anteriores = reservas.filter((r) => !r.vigente);

  return (
    <>
      {enviada ? (
        <p role="status" className="rounded-tarjeta bg-azul-claro p-[18px] font-bold">
          {enviada === "aviso" ? "Enviamos tu aviso." : "Enviamos tu solicitud."} La directiva va a revisar lo que pediste y verás la respuesta aquí.
        </p>
      ) : null}
      <h2 className="text-subtitulo">Próximas reservas</h2>
      {vigentes.map((reserva) => (
        <Solicitud key={reserva.id} {...reserva} />
      ))}
      {vigentes.length === 0 ? <Tarjeta>No tienes reservas próximas.</Tarjeta> : null}
      <BotonEnlace href="/cancha">Reservar la cancha</BotonEnlace>
      {avisos.data.length > 0 ? <h2 className="mt-2 text-subtitulo">Mis avisos</h2> : null}
      {avisos.data.map((a) => (
        <Tarjeta key={a.id} className="grid gap-2">
          <h3 className="text-texto wrap-break-word">{a.titulo}</h3>
          <p className="font-bold text-texto-suave">
            <Estado nombre={a.vence_el < hoy && a.estado !== "rechazado" ? "vencido" : estadosAviso[a.estado]} />
          </p>
          {a.nota_directiva ? (
            <p>
              <strong>La directiva dice:</strong> {a.nota_directiva}
            </p>
          ) : null}
        </Tarjeta>
      ))}
      {anteriores.length > 0 ? <h2 className="mt-2 text-subtitulo">Reservas anteriores</h2> : null}
      {anteriores.map((reserva) => (
        <Solicitud key={reserva.id} {...reserva} />
      ))}
    </>
  );
}

type PropsSolicitud = {
  id: string;
  motivo: string;
  estado: keyof typeof estados;
  dia: string;
  horas: string;
  nota_directiva: string | null;
  vigente: boolean;
};

function Solicitud({ id, motivo, estado, dia, horas, nota_directiva, vigente }: PropsSolicitud) {
  return (
    <Tarjeta className="grid gap-3">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <h3 className="text-texto">{dia}</h3>
          <p className="font-bold">{horas}</p>
          <p>{motivo}</p>
        </div>
        <p
          className={`rounded-2xl px-3.5 py-1.5 font-bold ${
            estado === "aprobada" ? "bg-azul-claro text-azul-oscuro" : "bg-gris text-texto-suave"
          }`}
        >
          <Estado nombre={estado === "pendiente" && !vigente ? "vencida" : estados[estado]} />
        </p>
      </div>
      {nota_directiva ? (
        <p>
          <strong>La directiva dice:</strong> {nota_directiva}
        </p>
      ) : null}
      {vigente ? <Cancelar id={id} descripcion={`${dia}, ${horas}`} /> : null}
    </Tarjeta>
  );
}
