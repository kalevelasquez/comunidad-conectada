import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { Tarjeta } from "@/components/tarjeta";

export default function PaginaInicio() {
  return (
    <>
      <Encabezado titulo="Comunidad Conectada" descripcion="Parcelación California">
        <BotonEnlace href="/cancha" className="mt-6 w-full lg:w-auto">
          Reservar la cancha
        </BotonEnlace>
      </Encabezado>
      <div className="grid grid-cols-1 gap-4 px-[18px] pt-5 lg:px-0 lg:pt-7.5">
        <Tarjeta>
          <h2 className="text-subtitulo">Estamos preparando la aplicación</h2>
          <p className="mt-1">Muy pronto verás aquí las horas libres de hoy, los avisos y los próximos eventos.</p>
        </Tarjeta>
        <Ayuda />
      </div>
    </>
  );
}
