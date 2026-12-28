import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Ayuda } from "@/components/ayuda";
import { Boton } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { MensajeError, Resumen } from "@/components/mensaje";
import { Opcion } from "@/components/opcion";
import { Tarjeta } from "@/components/tarjeta";

export const metadata: Metadata = { title: "Guía de componentes" };

/** Muestra los componentes para compararlos con docs/pantallas/13. Solo existe con "npm run dev". */
export default function PaginaGuia() {
  if (process.env.NODE_ENV === "production") notFound();

  return (
    <>
      <Encabezado titulo="Guía de componentes" descripcion="Solo para desarrollo. Los datos son de ejemplo." />
      <div className="grid grid-cols-1 gap-5 px-[20px] pt-5 lg:grid-cols-2 lg:px-0 lg:pt-7.5">
        <Tarjeta className="grid content-start gap-3">
          <h2 className="text-subtitulo">Botones</h2>
          <Boton>Reservar</Boton>
          <Boton variante="secundario">Rechazar</Boton>
          <Boton disabled>No disponible</Boton>
        </Tarjeta>
        <Tarjeta>
          <fieldset className="grid gap-2.5">
            <legend className="mb-3 font-titulo text-subtitulo font-bold">Elige la hora</legend>
            <Opcion name="hora" value="6" estado="libre">
              6 a 8 de la mañana
            </Opcion>
            <Opcion name="hora" value="8" estado="ocupada">
              8 a 10 de la mañana
            </Opcion>
            <Opcion name="hora" value="12" estado="libre" defaultChecked>
              12 a 2 de la tarde
            </Opcion>
            <Opcion name="hora" value="14" estado="en-revision">
              2 a 4 de la tarde
            </Opcion>
            <Opcion name="hora" value="16" estado="tuya">
              4 a 6 de la tarde
            </Opcion>
          </fieldset>
        </Tarjeta>
        <Tarjeta className="grid content-start gap-3">
          <h2 className="text-subtitulo">Mensajes</h2>
          <MensajeError>Alguien acaba de pedir esa hora. Elige otra.</MensajeError>
          <Resumen titulo="Vas a pedir:">
            <p className="font-bold">Sábado 20 de febrero, de 12 a 2 de la tarde</p>
            <p>Partido</p>
          </Resumen>
        </Tarjeta>
        <Ayuda telefono="7555 0100" />
      </div>
    </>
  );
}
