import Link from "next/link";
import type { ComponentProps } from "react";

type Variante = "principal" | "secundario";

const base =
  "inline-flex items-center justify-center rounded-boton px-6 py-3 text-center font-titulo font-semibold disabled:cursor-not-allowed disabled:bg-gris disabled:text-texto-suave disabled:shadow-none";

/** "principal" es amarillo: úsalo una sola vez por pantalla, para el paso siguiente. */
const estilos: Record<Variante, string> = {
  principal: "min-h-16 bg-amarillo text-boton text-noche shadow-boton hover:brightness-95",
  secundario: "min-h-15 bg-azul-claro text-texto text-azul-oscuro hover:brightness-95",
};

export function Boton({
  variante = "principal",
  type = "button",
  className = "",
  ...resto
}: ComponentProps<"button"> & { variante?: Variante }) {
  return <button type={type} className={`${base} ${estilos[variante]} ${className}`} {...resto} />;
}

/** Se ve como un botón, pero lleva a otra página. */
export function BotonEnlace({
  variante = "principal",
  className = "",
  ...resto
}: ComponentProps<typeof Link> & { variante?: Variante }) {
  return <Link className={`${base} ${estilos[variante]} ${className}`} {...resto} />;
}
