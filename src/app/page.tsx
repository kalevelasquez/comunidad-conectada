import Link from "next/link";
import { Suspense, type ReactNode } from "react";
import { Cargando } from "@/components/cargando";
import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { Estado } from "@/components/estado";
import { FranjaUrgente } from "@/components/franja-urgente";
import { Paisaje } from "@/components/paisaje";
import { Tarjeta } from "@/components/tarjeta";
import { TarjetaEvento } from "@/components/tarjeta-evento";
import { cargarCalendario } from "@/lib/calendario";
import { resumenDeHoy, type Hora } from "@/lib/cancha";
import { enElSalvador, textoDia } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";

export default function PaginaInicio() {
  return (
    <>
      <Suspense fallback={<Portada titulo="Reserva la cancha" texto="Buscando las horas libres…" cargando />}>
        <CanchaHoy />
      </Suspense>
      <div className="grid grid-cols-1 gap-4 px-[18px] pt-5 lg:grid-cols-2 lg:gap-9 lg:px-0 lg:pt-8">
        <Suspense fallback={<Cargando>Buscando avisos y eventos…</Cargando>}>
          <Novedades />
        </Suspense>
      </div>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-2.5 px-[18px] pt-4 lg:px-0 lg:pt-8">
        {/* Si ya está instalada, no hace falta ofrecerlo. */}
        <div className="grid [@media(display-mode:standalone)]:hidden">
          <BotonEnlace href="/instalar" variante="secundario">
            Instalar en mi teléfono
          </BotonEnlace>
        </div>
        <BotonEnlace href="/directiva" variante="secundario">
          Soy de la directiva
        </BotonEnlace>
        <BotonEnlace href="/entrar" variante="secundario">
          Mi cuenta
        </BotonEnlace>
        <BotonEnlace href="/privacidad" variante="secundario">
          Cómo cuidamos tus datos
        </BotonEnlace>
      </div>
    </>
  );
}

function Portada({ titulo, texto, cargando, children }: { titulo: string; texto: string; cargando?: boolean; children?: ReactNode }) {
  return (
    <div className={children ? "lg:mb-2" : undefined}>
      <div className="sobre-oscuro overflow-hidden rounded-b-encabezado bg-azul text-blanco lg:grid lg:grid-cols-2 lg:items-center lg:gap-8 lg:rounded-encabezado lg:p-8 lg:pb-20">
        <div className="px-[22px] pt-6.5 lg:px-4 lg:pt-0">
          <p className="font-titulo font-semibold lg:hidden">Comunidad Conectada</p>
          <p className="mb-5 lg:hidden">Parcelación California</p>
          {/* Mientras carga, reserva las 3 líneas que casi siempre ocupa el título. */}
          <h1 className={`text-titulo lg:text-[3.125rem] ${cargando ? "min-h-[3.6em]" : ""}`}>{titulo}</h1>
          <p className="mt-2 lg:text-[1.3125rem]">{texto}</p>
          <BotonEnlace href="/cancha" className="mt-5 w-full lg:mt-7 lg:w-auto lg:px-10">
            Reservar la cancha
          </BotonEnlace>
        </div>
        <Paisaje className="mt-4 h-50 w-full lg:mt-0 lg:h-95 lg:rounded-encabezado lg:bg-[#2c62e6]" />
      </div>
      {children}
      {cargando ? <div className="hidden h-39 lg:block" /> : null}
    </div>
  );
}

async function CanchaHoy() {
  // Llegan juntos para que la franja no empuje la portada cuando ya se está leyendo.
  const [{ dias }, urgentes] = await Promise.all([cargarCalendario({}), avisosUrgentes()]);
  const { titulo, texto } = resumenDeHoy(dias);
  return (
    <>
      <FranjaUrgente avisos={urgentes} />
      <Portada titulo={titulo} texto={texto}>
        <section className="relative mx-10 -mt-14 hidden rounded-tarjeta bg-blanco p-6.5 shadow-tarjeta lg:block">
          <h2 className="mb-3 text-subtitulo">La cancha hoy</h2>
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-3">
            {dias[0].horas.map((hora) => (
              <HoraDeHoy key={hora.franja} hora={hora} />
            ))}
          </ul>
        </section>
      </Portada>
    </>
  );
}

async function avisosUrgentes() {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("avisos")
    .select("id, titulo")
    .eq("estado", "aprobado")
    .eq("urgente", true)
    .gte("vence_el", enElSalvador(new Date()).dia)
    .order("creado_en", { ascending: false })
    .limit(3);
  if (error) throw new Error(`No se pudieron leer los avisos urgentes: ${error.message}`);
  return data;
}

function HoraDeHoy({ hora }: { hora: Hora }) {
  // «12 a 2 de la tarde» en dos líneas; si cruza el mediodía, va completa en una.
  const [, numeros = hora.texto, parte] = /^(\S+ a \S+) (de la \S+)$/.exec(hora.texto) ?? [];
  return (
    <li className={`rounded-boton px-2 py-3.5 text-center ${hora.estado === "libre" ? "bg-azul-claro text-azul-oscuro" : "bg-gris text-texto-suave"}`}>
      <span className="block font-titulo text-boton font-semibold">{numeros}</span>
      {parte ? <span className="block">{parte}</span> : null}
      <span className="mt-1 block font-bold">
        <Estado nombre={hora.estado} />
      </span>
    </li>
  );
}

async function Novedades() {
  const supabase = await crearClienteServidor();
  const ahora = new Date();
  const hoy = enElSalvador(ahora).dia;
  // Un partido que acaba de empezar todavía interesa.
  const desde = new Date(ahora.getTime() - 2 * 3_600_000).toISOString();
  const [avisos, eventos] = await Promise.all([
    supabase
      .from("avisos")
      .select("id, titulo, texto, fecha, categoria, destacado")
      .eq("estado", "aprobado")
      .gte("vence_el", hoy)
      .order("destacado", { ascending: false })
      .order("fecha", { nullsFirst: false })
      .order("creado_en", { ascending: false })
      .limit(1),
    supabase.from("eventos").select("id, tipo, titulo, inicio, lugar").gte("inicio", desde).order("inicio").limit(2),
  ]);
  if (avisos.error || eventos.error) throw new Error(`No se pudo leer el inicio: ${(avisos.error ?? eventos.error)?.message}`);
  const aviso = avisos.data[0];

  return (
    <>
      <section className="grid grid-cols-1 content-start gap-4">
        <h2 className="text-subtitulo">Avisos</h2>
        {aviso ? (
          <Link href={`/avisos/${aviso.id}`} className={`block rounded-tarjeta p-[18px] shadow-tarjeta ${aviso.destacado ? "bg-aviso" : "bg-blanco"}`}>
            <span className="block font-bold text-texto-suave">{aviso.destacado ? "Aviso importante" : aviso.categoria}</span>
            <span className="block font-titulo text-subtitulo font-bold wrap-break-word">{aviso.titulo}</span>
            {aviso.fecha ? <span className="block font-bold">{textoDia(aviso.fecha)}</span> : null}
            <span className="line-clamp-4 wrap-break-word">{aviso.texto}</span>
          </Link>
        ) : (
          <Tarjeta>No hay avisos por ahora.</Tarjeta>
        )}
        <BotonEnlace href="/avisos" variante="secundario" className="lg:justify-self-start">
          Ver todos los avisos
        </BotonEnlace>
      </section>
      <section className="grid grid-cols-1 content-start gap-4">
        <h2 className="text-subtitulo">Próximos eventos</h2>
        {eventos.data.map((evento) => (
          <TarjetaEvento key={evento.id} evento={evento} hoy={hoy} />
        ))}
        {eventos.data.length === 0 ? <Tarjeta>No hay eventos por ahora.</Tarjeta> : null}
        <BotonEnlace href="/eventos" variante="secundario" className="lg:justify-self-start">
          Ver todos los eventos
        </BotonEnlace>
      </section>
      <div className="lg:col-span-2">
        <Ayuda />
      </div>
    </>
  );
}
