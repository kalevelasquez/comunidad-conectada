import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { Cargando } from "@/components/cargando";
import { Encabezado } from "@/components/encabezado";
import { Icono, type NombreIcono } from "@/components/icono";
import { PreguntaCorreo } from "@/components/pregunta-correo";
import { Tarjeta } from "@/components/tarjeta";
import { enlaceEntrar } from "@/lib/acceso";
import { enElSalvador } from "@/lib/fechas";
import { cuando, DIAS_VISIBLES, esNueva, ordenarNotificaciones, yaPaso } from "@/lib/notificaciones";
import { obtenerPerfil } from "@/lib/sesion";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { EtiquetaNueva, MarcarVistas, NuevaVisitante } from "./marcar";

export const metadata: Metadata = { title: "Notificaciones" };

export default function PaginaNotificaciones() {
  return (
    <>
      <Encabezado titulo={<>Notifica&shy;ciones</>} descripcion={`Lo que pasó en los últimos ${DIAS_VISIBLES} días.`} />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:mx-auto lg:max-w-3xl lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Cargando>Buscando tus notificaciones…</Cargando>}>
          <Lista />
        </Suspense>
        <Ayuda />
      </div>
    </>
  );
}

async function Lista() {
  const perfil = await obtenerPerfil();
  const supabase = await crearClienteServidor();
  const ahora = new Date();
  const hoy = enElSalvador(ahora).dia;
  const [lista, vistas] = await Promise.all([
    // RLS entrega los anuncios para todos, las respuestas propias y, a la directiva, lo que hay por revisar.
    supabase
      .from("notificaciones")
      .select("id, titulo, texto, enlace, urgente, vence_el, creada_en, aviso_id, reserva_id")
      .gt("creada_en", new Date(ahora.getTime() - DIAS_VISIBLES * 86_400_000).toISOString())
      .order("creada_en", { ascending: false })
      .limit(100),
    perfil ? supabase.from("preferencias").select("notificaciones_vistas_en").maybeSingle() : null,
  ]);
  if (lista.error || vistas?.error) throw new Error(`No se pudieron leer las notificaciones: ${(lista.error ?? vistas?.error)?.message}`);
  const vistasEn = perfil ? (vistas?.data?.notificaciones_vistas_en ?? perfil.creado_en) : null;

  return (
    <>
      <PreguntaCorreo />
      {lista.data.length === 0 ? <Tarjeta>No hay notificaciones por ahora.</Tarjeta> : null}
      {lista.data.length > 0 ? <MarcarVistas hasta={lista.data[0].creada_en} cuenta={perfil !== null} /> : null}
      <ul className="grid grid-cols-1 gap-4">
        {ordenarNotificaciones(lista.data, hoy).map((n) => {
          const paso = yaPaso(n, hoy);
          const icono: NombreIcono = n.urgente ? "alerta" : n.reserva_id ? "cancha" : n.aviso_id ? "avisos" : "mapa";
          return (
            <li key={n.id}>
              <Link href={n.enlace} className="flex flex-wrap gap-3.5 rounded-tarjeta bg-blanco p-[18px] shadow-tarjeta">
                <span className={`grid size-13 shrink-0 place-items-center rounded-2xl ${n.urgente && !paso ? "bg-error text-blanco" : "bg-azul-claro text-noche"}`}>
                  <Icono nombre={icono} className="size-7" />
                </span>
                <span className="min-w-[min(12rem,100%)] flex-1">
                  <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
                    {n.urgente ? <span className="font-bold text-error">Urgente</span> : null}
                    <span className="text-texto-suave">{cuando(n.creada_en, hoy)}</span>
                    {paso ? <span className="font-bold text-texto-suave">Ya pasó</span> : null}
                    {perfil ? esNueva(n.creada_en, vistasEn) ? <EtiquetaNueva /> : null : <NuevaVisitante creada={n.creada_en} />}
                  </span>
                  <span className="mt-1 block font-titulo text-boton font-semibold wrap-break-word">{n.titulo}</span>
                  <span className="line-clamp-3 wrap-break-word">{n.texto}</span>
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
      {perfil ? null : (
        <Tarjeta className="grid gap-3">
          <p>Entra con tu cuenta para ver también la respuesta a tus solicitudes.</p>
          <BotonEnlace href={enlaceEntrar("/notificaciones")} variante="secundario">
            Entrar
          </BotonEnlace>
        </Tarjeta>
      )}
    </>
  );
}
