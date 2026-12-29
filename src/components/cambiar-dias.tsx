import { textoRango } from "@/lib/fechas";
import { BotonEnlace } from "./boton";

type Props = { ruta: string; primero: string; ultimo: string; anterior: string | null; siguiente: string | null };

export function CambiarDias({ ruta, primero, ultimo, anterior, siguiente }: Props) {
  return (
    <nav aria-label="Cambiar de días" className="grid gap-2.5">
      <p className="font-bold">{textoRango(primero, ultimo)}</p>
      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(9rem,100%),1fr))] gap-2 lg:max-w-lg">
        {anterior ? (
          <BotonEnlace href={`${ruta}?desde=${anterior}`} scroll={false} variante="secundario">
            Días anteriores
          </BotonEnlace>
        ) : null}
        {siguiente ? (
          <BotonEnlace href={`${ruta}?desde=${siguiente}`} scroll={false} variante="secundario">
            Días siguientes
          </BotonEnlace>
        ) : null}
        {anterior ? (
          <BotonEnlace href={ruta} scroll={false} variante="secundario" className="col-span-full lg:col-auto">
            Volver a hoy
          </BotonEnlace>
        ) : null}
      </div>
    </nav>
  );
}
