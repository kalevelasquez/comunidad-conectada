import "server-only";
import { redirect } from "next/navigation";
import { enlaceEntrar } from "./acceso";
import { leerPeriodo, textoPeriodo } from "./cancha";
import { obtenerPerfil } from "./sesion";
import { crearClienteServidor } from "./supabase/servidor";
import type { Database } from "./supabase/tipos";

/**
 * Perfil de la directiva, o null si la cuenta no tiene el rol. Sin sesión manda a entrar.
 * Sirve para mostrar el mensaje correcto: quien de verdad protege los datos es RLS.
 */
export async function accesoDirectiva(ruta: string) {
  const perfil = await obtenerPerfil();
  if (!perfil) redirect(enlaceEntrar(ruta));
  return perfil.rol === "directiva" ? perfil : null;
}

const columnas =
  "id, motivo, periodo, estado, nota_directiva, usuario_id, contacto_nombre, contacto_telefono, vecino:perfiles!reservas_usuario_id_fkey(nombre, telefono)";

export type ReservaDirectiva = {
  id: string;
  motivo: Database["public"]["Enums"]["motivo_reserva"];
  estado: Database["public"]["Enums"]["estado_reserva"];
  nota: string | null;
  inicio: Date;
  fin: Date;
  dia: string;
  horas: string;
  nombre: string;
  telefono: string;
  /** La anotó la directiva: no hay un vecino con cuenta esperando respuesta. */
  anotada: boolean;
};

/** Reservas que se cruzan con un rango, en orden. Sin «hasta», todas las que vienen. */
export async function reservasEntre(
  desde: Date,
  hasta: Date | null,
  estados: Database["public"]["Enums"]["estado_reserva"][],
): Promise<ReservaDirectiva[]> {
  const supabase = await crearClienteServidor();
  const { data, error } = await supabase
    .from("reservas")
    .select(columnas)
    .in("estado", estados)
    .overlaps("periodo", `[${desde.toISOString()},${hasta?.toISOString() ?? ""})`)
    .order("periodo")
    .limit(300);
  if (error) throw new Error(`No se pudieron leer las reservas: ${error.message}`);
  return data.map(ordenar);
}

export async function reservaPorId(id: string): Promise<ReservaDirectiva | null> {
  const supabase = await crearClienteServidor();
  const { data } = await supabase.from("reservas").select(columnas).eq("id", id).maybeSingle();
  return data ? ordenar(data) : null;
}

type Fila = {
  id: string;
  motivo: ReservaDirectiva["motivo"];
  estado: ReservaDirectiva["estado"];
  periodo: unknown;
  nota_directiva: string | null;
  usuario_id: string | null;
  contacto_nombre: string | null;
  contacto_telefono: string | null;
  vecino: { nombre: string; telefono: string } | null;
};

function ordenar(fila: Fila): ReservaDirectiva {
  const periodo = leerPeriodo(fila.periodo);
  return {
    id: fila.id,
    motivo: fila.motivo,
    estado: fila.estado,
    nota: fila.nota_directiva,
    ...periodo,
    ...textoPeriodo(periodo),
    nombre: fila.vecino?.nombre || fila.contacto_nombre || "",
    telefono: fila.vecino?.telefono || fila.contacto_telefono || "",
    anotada: fila.usuario_id === null,
  };
}
