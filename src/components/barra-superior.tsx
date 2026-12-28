import { Campana } from "./campana";
import { Icono } from "./icono";
import { Menu } from "./menu";

export function BarraSuperior() {
  return (
    <header className="print:hidden lg:flex lg:flex-wrap lg:items-center lg:justify-between lg:gap-2 lg:py-4.5">
      <div className="hidden items-center gap-3.5 lg:flex">
        <span className="grid size-13.5 place-items-center rounded-2xl bg-azul text-blanco">
          <Icono nombre="cancha" className="size-8" />
        </span>
        <p>
          <span className="block font-titulo text-subtitulo font-semibold">Comunidad Conectada</span>
          <span className="block text-texto-suave">Parcelación California</span>
        </p>
      </div>
      <Menu />
      <div className="flex justify-end bg-blanco px-2 lg:bg-transparent lg:px-0">
        <Campana />
      </div>
    </header>
  );
}
