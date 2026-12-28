import type { ReactNode } from "react";

type Props = {
  titulo: ReactNode;
  descripcion: string;
  /** Botón pequeño arriba a la derecha, solo en el teléfono. */
  esquina?: ReactNode;
  /** "noche" es solo para el panel de la directiva. */
  tono?: "azul" | "noche";
  children?: ReactNode;
};

export function Encabezado({ titulo, descripcion, tono = "azul", esquina, children }: Props) {
  return (
    <div
      className={`sobre-oscuro relative print:hidden overflow-hidden rounded-b-encabezado px-[22px] py-6.5 text-blanco lg:rounded-encabezado lg:px-10 lg:py-8 ${
        tono === "azul" ? "bg-azul" : "bg-noche"
      }`}
    >
      <CirculoCentral />
      <div className="relative">
        {esquina ? <div className="mb-2 flex justify-end lg:hidden">{esquina}</div> : null}
        <h1 className="text-titulo lg:text-titulo-grande">{titulo}</h1>
        <p className="mt-1 lg:text-[1.3125rem]">{descripcion}</p>
        {children}
      </div>
    </div>
  );
}

/** Adorno: el círculo central de la cancha. */
function CirculoCentral() {
  return (
    <svg
      viewBox="0 0 190 190"
      fill="none"
      stroke="currentColor"
      strokeWidth="7"
      aria-hidden="true"
      className="absolute -top-8 -right-13 size-27 opacity-20 lg:top-1/2 lg:-right-1.5 lg:size-47.5 lg:-translate-y-1/2"
    >
      <path d="M95 0v82M95 108v82" />
      <circle cx="95" cy="95" r="90" />
      <circle cx="95" cy="95" r="9" />
    </svg>
  );
}
