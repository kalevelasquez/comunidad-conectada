import type { Metadata } from "next";
import { BotonEnlace } from "@/components/boton";
import { cargarSemana } from "@/lib/calendario";
import { telefonoAyuda } from "@/lib/configuracion";
import { accesoDirectiva } from "@/lib/directiva";
import { enElSalvador, textoDia, textoRango } from "@/lib/fechas";
import { PaginaPanel } from "../marco";
import { BotonImprimir } from "./boton-imprimir";

export const metadata: Metadata = { title: "Imprimir el calendario" };

const palabras = { libre: "Libre", ocupada: "Ocupada", "en-revision": "En revisión", tuya: "Ocupada", pasada: "Ya pasó" };

export default function PaginaImprimir({ searchParams }: PageProps<"/directiva/imprimir">) {
  return (
    <PaginaPanel ruta="/directiva/imprimir" titulo="Imprimir el calendario" descripcion="Para pegarlo donde lo vean quienes no usan internet.">
      <Contenido searchParams={searchParams} />
    </PaginaPanel>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/directiva/imprimir">, "searchParams">) {
  if (!(await accesoDirectiva("/directiva/imprimir"))) return null;
  const { dias, anterior, siguiente } = await cargarSemana((await searchParams).desde);
  const ultimo = dias[dias.length - 1];
  return (
    <>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(11rem,100%),1fr))] items-start gap-2.5 print:hidden">
        <BotonImprimir />
        {anterior ? (
          <BotonEnlace href={`/directiva/imprimir?desde=${anterior}`} scroll={false} variante="secundario">
            Semana anterior
          </BotonEnlace>
        ) : null}
        {siguiente ? (
          <BotonEnlace href={`/directiva/imprimir?desde=${siguiente}`} scroll={false} variante="secundario">
            Semana siguiente
          </BotonEnlace>
        ) : null}
      </div>
      <p className="print:hidden">No lleva nombres ni teléfonos de los vecinos.</p>
      <article tabIndex={0} aria-label="Hoja para imprimir" className="hoja overflow-x-auto rounded-tarjeta bg-blanco p-[18px] shadow-tarjeta print:overflow-visible print:rounded-none print:p-0 print:shadow-none">
        <h2 className="text-subtitulo">Cancha de Parcelación California</h2>
        <p className="font-bold">{textoRango(dias[0].dia, ultimo.dia)}</p>
        <table className="mt-3 w-full border-collapse text-center text-nota">
          <thead>
            <tr>
              <th scope="col" className="border-2 border-noche p-2">Hora</th>
              {dias.map((d) => (
                <th key={d.dia} scope="col" className="border-2 border-noche p-2">
                  {d.semana} {d.numero}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dias[0].horas.map((hora, i) => (
              <tr key={hora.franja}>
                <th scope="row" className="border-2 border-noche p-2">{hora.texto}</th>
                {dias.map((d) => (
                  <td key={d.dia} className={`h-14 border-2 border-noche p-2 ${d.horas[i].estado === "libre" ? "font-bold" : "text-texto-suave"}`}>
                    {palabras[d.horas[i].estado]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3">
          Para pedir una hora libre, habla con la directiva{telefonoAyuda ? ` o llama al ${telefonoAyuda}` : ""}. Impreso el{" "}
          {textoDia(enElSalvador(new Date()).dia).toLowerCase()}: puede haber cambios.
        </p>
      </article>
    </>
  );
}
