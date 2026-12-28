import type { Metadata } from "next";
import Form from "next/form";
import { Suspense } from "react";
import { Cargando } from "@/components/cargando";
import { Boton, BotonEnlace } from "@/components/boton";
import { Campo } from "@/components/campo";
import { Encabezado } from "@/components/encabezado";
import { MensajeError, Resumen } from "@/components/mensaje";
import { Tarjeta } from "@/components/tarjeta";
import { accesoDirectiva, reservasEntre } from "@/lib/directiva";
import { enElSalvador, esDia, instante, textoDia, textoHora, textoHoras } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { cerrarCancha } from "../acciones";
import { Quitar, Revisar } from "../decisiones";
import { Formulario } from "../formulario";
import { SinPermiso } from "../sin-permiso";
import { describir, TarjetaReserva } from "../tarjeta-reserva";

export const metadata: Metadata = { title: "Cerrar la cancha por mantenimiento" };

export default function PaginaMantenimiento({ searchParams }: PageProps<"/directiva/mantenimiento">) {
  return (
    <>
      <Encabezado
        tono="noche"
        titulo="Cerrar la cancha"
        descripcion="Por mantenimiento. Nadie podrá pedir esas horas."
      />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:mx-auto lg:max-w-3xl lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Cargando>Un momento…</Cargando>}>
          <Contenido searchParams={searchParams} />
        </Suspense>
        <BotonEnlace href="/directiva" variante="secundario">
          Volver al panel
        </BotonEnlace>
      </div>
    </>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/directiva/mantenimiento">, "searchParams">) {
  if (!(await accesoDirectiva("/directiva/mantenimiento"))) return <SinPermiso />;
  const supabase = await crearClienteServidor();
  const { data: franjas, error } = await supabase.from("franjas").select("inicio, fin").order("inicio");
  if (error) throw new Error(`No se pudieron leer los horarios: ${error.message}`);

  const { dia, desde, hasta } = await searchParams;
  const hoy = enElSalvador(new Date()).dia;
  const elegido = esDia(dia) && typeof desde === "string" && typeof hasta === "string";
  const valido =
    elegido && dia >= hoy && hasta > desde && franjas.some((f) => f.inicio === desde) && franjas.some((f) => f.fin === hasta);

  return (
    <>
      <Tarjeta>
        <Form action="/directiva/mantenimiento" scroll={false} className="grid grid-cols-1 gap-4">
          <h2 className="text-subtitulo">1. Elige cuándo</h2>
          <Campo name="dia" type="date" etiqueta="Día" min={hoy} defaultValue={elegido ? dia : hoy} required />
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(11rem,100%),1fr))] gap-4">
            <Selector name="desde" etiqueta="Desde" valor={elegido ? desde : franjas[0]?.inicio} horas={franjas.map((f) => f.inicio)} />
            <Selector name="hasta" etiqueta="Hasta" valor={elegido ? hasta : franjas.at(-1)?.fin} horas={franjas.map((f) => f.fin)} />
          </div>
          <Boton type="submit" variante="secundario">
            Revisar esas horas
          </Boton>
        </Form>
      </Tarjeta>
      {elegido && !valido ? (
        <MensajeError>Elige un día que no haya pasado, y una hora final después de la primera.</MensajeError>
      ) : null}
      {valido ? <Revision key={`${dia}${desde}${hasta}`} dia={dia} desde={desde} hasta={hasta} /> : null}
    </>
  );
}

function Selector({ name, etiqueta, valor, horas }: { name: string; etiqueta: string; valor?: string; horas: string[] }) {
  return (
    <div className="min-w-0">
      <label htmlFor={`cierre-${name}`} className="font-bold">
        {etiqueta}
      </label>
      <select
        id={`cierre-${name}`}
        name={name}
        defaultValue={valor}
        className="mt-2 min-h-15 w-full rounded-boton border-2 border-borde bg-blanco px-4 text-boton"
      >
        {horas.map((hora) => (
          <option key={hora} value={hora}>
            {textoHora(hora)}
          </option>
        ))}
      </select>
    </div>
  );
}

async function Revision({ dia, desde, hasta }: { dia: string; desde: string; hasta: string }) {
  const choques = await reservasEntre(instante(dia, desde), instante(dia, hasta), ["pendiente", "aprobada"]);

  if (choques.length > 0) {
    return (
      <>
        <h2 className="text-subtitulo">2. Resuelve primero estas reservas</h2>
        <p>Llama a cada persona antes de rechazar. Cuando no quede ninguna, podrás cerrar la cancha.</p>
        {choques.map((r) => (
          <TarjetaReserva key={r.id} reserva={r} conEstado>
            {r.anotada ? (
              <Quitar id={r.id} descripcion={describir(r)} quedarse />
            ) : (
              <Revisar
                id={r.id}
                descripcion={describir(r)}
                notaInicial="La cancha estará cerrada por mantenimiento."
                quedarse
              />
            )}
          </TarjetaReserva>
        ))}
      </>
    );
  }
  return (
    <Tarjeta className="grid gap-4">
      <h2 className="text-subtitulo">2. Revisa y confirma</h2>
      <Resumen titulo="Vas a cerrar la cancha:">
        <p className="font-bold">
          {textoDia(dia)}, de {textoHoras(desde, hasta)}
        </p>
        <p>Mantenimiento</p>
      </Resumen>
      <Formulario accion={cerrarCancha} boton="Cerrar la cancha">
        <input type="hidden" name="dia" value={dia} />
        <input type="hidden" name="desde" value={desde} />
        <input type="hidden" name="hasta" value={hasta} />
      </Formulario>
    </Tarjeta>
  );
}
