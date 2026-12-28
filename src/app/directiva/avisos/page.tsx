import type { Metadata } from "next";
import { BotonEnlace } from "@/components/boton";
import type { NombreEstado } from "@/components/estado";
import { Tarjeta } from "@/components/tarjeta";
import { accesoDirectiva } from "@/lib/directiva";
import { enElSalvador } from "@/lib/fechas";
import { avisosDirectiva, type AvisoDirectiva } from "@/lib/publicaciones";
import { BotonAccion, Deshacer } from "../decisiones";
import { Listo, PaginaPanel } from "../marco";
import { TarjetaAvisoDirectiva } from "../tarjeta-aviso-directiva";
import { deshacerAviso, publicarOtraVez, retirarAviso } from "./acciones";

export const metadata: Metadata = { title: "Administrar avisos" };

export default function PaginaAvisosDirectiva({ searchParams }: PageProps<"/directiva/avisos">) {
  return (
    <PaginaPanel ruta="/directiva/avisos" titulo="Administrar avisos" descripcion="Publicar, cambiar y retirar avisos.">
      <Contenido searchParams={searchParams} />
    </PaginaPanel>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/directiva/avisos">, "searchParams">) {
  if (!(await accesoDirectiva("/directiva/avisos"))) return null;
  const [{ guardado }, avisos] = await Promise.all([searchParams, avisosDirectiva(["aprobado", "rechazado", "retirado"])]);
  const hoy = enElSalvador(new Date()).dia;
  const publicado = (a: AvisoDirectiva) => a.estado === "aprobado" && a.vence_el >= hoy;
  const publicados = avisos.filter(publicado).sort((a, b) => Number(b.destacado) - Number(a.destacado));
  const otros = avisos.filter((a) => !publicado(a)).slice(0, 30);

  return (
    <>
      {guardado ? <Listo>Listo, el aviso quedó guardado.</Listo> : null}
      <BotonEnlace href="/directiva/avisos/nuevo" className="lg:justify-self-start">
        Publicar un aviso
      </BotonEnlace>
      <Lista titulo="Publicados" vacia="No hay avisos publicados." avisos={publicados} hoy={hoy} />
      {otros.length > 0 ? <Lista titulo="Ya no se ven" vacia="" avisos={otros} hoy={hoy} /> : null}
    </>
  );
}

function Lista({ titulo, vacia, avisos, hoy }: { titulo: string; vacia: string; avisos: AvisoDirectiva[]; hoy: string }) {
  return (
    <section className="mt-2 grid grid-cols-1 gap-4">
      <h2 className="text-subtitulo">{titulo}</h2>
      {avisos.length === 0 ? <Tarjeta>{vacia}</Tarjeta> : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {avisos.map((a) => {
          const vencido = a.vence_el < hoy;
          const estado: NombreEstado = a.estado === "aprobado" ? (vencido ? "vencido" : "publicado") : a.estado === "retirado" ? "retirado" : "rechazado";
          return (
            <TarjetaAvisoDirectiva key={a.id} aviso={a} estado={estado}>
              <div className="grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] items-start gap-2.5">
                {a.estado !== "rechazado" ? (
                  <BotonEnlace href={`/directiva/avisos/${a.id}`} variante="secundario" aria-label={`Cambiar: ${a.titulo}`}>
                    Cambiar
                  </BotonEnlace>
                ) : null}
                {estado === "publicado" ? (
                  <BotonAccion id={a.id} descripcion={a.titulo} accion={retirarAviso} variante="secundario" quedarse>
                    Retirar
                  </BotonAccion>
                ) : null}
                {a.estado === "retirado" && !vencido ? (
                  <BotonAccion id={a.id} descripcion={a.titulo} accion={publicarOtraVez} variante="secundario" quedarse>
                    Publicar otra vez
                  </BotonAccion>
                ) : null}
                {a.estado === "rechazado" && !vencido ? (
                  <Deshacer id={a.id} descripcion={a.titulo} accion={deshacerAviso} />
                ) : null}
              </div>
            </TarjetaAvisoDirectiva>
          );
        })}
      </div>
    </section>
  );
}
