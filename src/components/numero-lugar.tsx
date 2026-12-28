import type { TipoLugar } from "@/lib/lugares";

/** Círculo azul para los puntos importantes y cuadro blanco para los negocios. */
export const estiloNumero = (tipo: TipoLugar, elegido: boolean) =>
  `grid place-items-center border-[3px] font-titulo font-bold ${
    elegido
      ? "border-blanco bg-noche text-blanco"
      : tipo === "punto"
        ? "border-azul bg-azul text-blanco"
        : "border-azul bg-blanco text-azul"
  } ${tipo === "punto" ? "rounded-full" : "rounded-2xl"}`;
