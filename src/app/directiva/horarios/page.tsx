import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/cargando";
import { BotonEnlace } from "@/components/boton";
import { Campo } from "@/components/campo";
import { Encabezado } from "@/components/encabezado";
import { Tarjeta } from "@/components/tarjeta";
import { accesoDirectiva } from "@/lib/directiva";
import { textoHoras } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { guardarFranja } from "../acciones";
import { Formulario } from "../formulario";
import { SinPermiso } from "../sin-permiso";
import { Franja } from "./franja";

export const metadata: Metadata = { title: "Horarios de la cancha" };

export default function PaginaHorarios({ searchParams }: PageProps<"/directiva/horarios">) {
  return (
    <>
      <Encabezado tono="noche" titulo="Horarios de la cancha" descripcion="Las horas que los vecinos pueden pedir." />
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

async function Contenido({ searchParams }: Pick<PageProps<"/directiva/horarios">, "searchParams">) {
  if (!(await accesoDirectiva("/directiva/horarios"))) return <SinPermiso />;
  const { guardado } = await searchParams;
  const supabase = await crearClienteServidor();
  const { data: franjas, error } = await supabase.from("franjas").select("id, inicio, fin").order("inicio");
  if (error) throw new Error(`No se pudieron leer los horarios: ${error.message}`);

  return (
    <>
      {guardado ? (
        <p role="status" className="rounded-tarjeta bg-azul-claro p-[18px] font-bold">
          Listo, guardamos los horarios.
        </p>
      ) : null}
      <p>Los cambios valen para solicitudes nuevas. Las reservas que ya existen se quedan con su hora.</p>
      {franjas.map((f) => (
        <Franja key={`${f.id}${f.inicio}${f.fin}`} id={f.id} inicio={f.inicio} fin={f.fin} texto={textoHoras(f.inicio, f.fin)} />
      ))}
      <Tarjeta className="grid gap-3">
        <h2 className="text-subtitulo">Agregar un horario</h2>
        <Formulario key={franjas.length} accion={guardarFranja} boton="Agregar">
          <div className="grid grid-cols-[repeat(auto-fit,minmax(min(10rem,100%),1fr))] gap-3">
            <Campo name="inicio" type="time" etiqueta="Empieza" required />
            <Campo name="fin" type="time" etiqueta="Termina" required />
          </div>
        </Formulario>
      </Tarjeta>
    </>
  );
}
