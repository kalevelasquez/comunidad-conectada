import type { ComponentProps, ReactNode } from "react";
import type { EstadoHora } from "@/lib/cancha";
import { Estado } from "./estado";

type Props = Omit<ComponentProps<"input">, "type" | "children" | "className"> & {
  children: ReactNode;
  /** Estado de una hora de la cancha. Si está libre, al elegirla dice «Elegida». */
  estado?: EstadoHora;
  /** Dibujo arriba y palabra abajo, para las casillas del calendario semanal. */
  vertical?: boolean;
};

/**
 * Una opción para elegir día, hora o motivo. Por dentro es un botón de radio,
 * así que funciona con teclado y lectores de pantalla.
 * Agrupa las opciones en un <fieldset> con <legend> y el mismo "name".
 */
export function Opcion({ children, estado, vertical, disabled, ...input }: Props) {
  return (
    <label
      className={`group relative flex min-h-15 cursor-pointer flex-wrap items-center gap-x-3 rounded-boton border-2 border-borde bg-blanco py-2 font-titulo text-texto font-semibold text-azul has-checked:border-azul has-checked:bg-azul has-checked:text-blanco has-disabled:cursor-not-allowed has-disabled:border-gris has-disabled:bg-gris has-disabled:text-texto-suave has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-noche ${vertical ? "h-full px-1" : "px-3.5"} ${
        estado && !vertical ? "justify-between" : "justify-center text-center"
      }`}
    >
      <input
        type="radio"
        className="sr-only"
        disabled={disabled || (estado !== undefined && estado !== "libre")}
        {...input}
      />
      <span className={vertical ? "sr-only" : undefined}>{children}</span>
      {estado === "libre" ? (
        <>
          <span className="group-has-checked:hidden">
            <Estado nombre="libre" vertical={vertical} />
          </span>
          <span className="hidden group-has-checked:inline">
            <Estado nombre="elegida" vertical={vertical} />
          </span>
        </>
      ) : estado ? (
        <Estado nombre={estado} vertical={vertical} />
      ) : null}
    </label>
  );
}
