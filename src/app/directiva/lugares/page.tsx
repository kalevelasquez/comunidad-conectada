import type { Metadata } from "next";
import { BotonEnlace } from "@/components/boton";
import { Tarjeta } from "@/components/tarjeta";
import { accesoDirectiva } from "@/lib/directiva";
import { lugaresDirectiva, type LugarDirectiva } from "@/lib/leer-lugares";
import { BotonAccion, Deshacer } from "../decisiones";
import { Listo, PaginaPanel } from "../marco";
import { TarjetaLugarDirectiva } from "../tarjeta-lugar-directiva";
import { deshacerLugar, publicarLugarOtraVez, retirarLugar } from "./acciones";

export const metadata: Metadata = { title: "Administrar el mapa" };

export default function PaginaLugaresDirectiva({ searchParams }: PageProps<"/directiva/lugares">) {
  return (
    <PaginaPanel ruta="/directiva/lugares" titulo="Administrar el mapa" descripcion="Agregar, cambiar y retirar lugares.">
      <Contenido searchParams={searchParams} />
    </PaginaPanel>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/directiva/lugares">, "searchParams">) {
  if (!(await accesoDirectiva("/directiva/lugares"))) return null;
  const [{ guardado }, lugares] = await Promise.all([searchParams, lugaresDirectiva(["aprobado", "rechazado", "retirado"])]);
  const publicados = lugares.filter((l) => l.estado === "aprobado");
  const otros = lugares.filter((l) => l.estado !== "aprobado").slice(0, 30);
  return (
    <>
      {guardado ? <Listo>Listo, el lugar quedó guardado.</Listo> : null}
      <BotonEnlace href="/directiva/lugares/nuevo" className="lg:justify-self-start">
        Agregar un lugar
      </BotonEnlace>
      <Lista titulo="En el mapa" lugares={publicados} />
      {otros.length > 0 ? <Lista titulo="Ya no se ven" lugares={otros} /> : null}
    </>
  );
}

function Lista({ titulo, lugares }: { titulo: string; lugares: LugarDirectiva[] }) {
  return (
    <section className="mt-2 grid grid-cols-1 gap-4">
      <h2 className="text-subtitulo">{titulo}</h2>
      {lugares.length === 0 ? <Tarjeta>Todavía no hay lugares en el mapa.</Tarjeta> : null}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {lugares.map((l) => (
          <TarjetaLugarDirectiva key={l.id} lugar={l} estado={l.estado === "aprobado" ? "publicado" : l.estado === "retirado" ? "retirado" : "rechazado"}>
            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))] items-start gap-2.5">
              {l.estado === "rechazado" ? (
                <Deshacer id={l.id} descripcion={l.nombre} accion={deshacerLugar} />
              ) : (
                <>
                  <BotonEnlace href={`/directiva/lugares/${l.id}`} variante="secundario" aria-label={`Cambiar: ${l.nombre}`}>
                    Cambiar
                  </BotonEnlace>
                  {l.estado === "aprobado" ? (
                    <BotonAccion id={l.id} descripcion={l.nombre} accion={retirarLugar} variante="secundario" quedarse>
                      Retirar
                    </BotonAccion>
                  ) : (
                    <BotonAccion id={l.id} descripcion={l.nombre} accion={publicarLugarOtraVez} variante="secundario" quedarse>
                      Publicar otra vez
                    </BotonAccion>
                  )}
                </>
              )}
            </div>
          </TarjetaLugarDirectiva>
        ))}
      </div>
    </section>
  );
}
