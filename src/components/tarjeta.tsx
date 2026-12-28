import type { ComponentProps } from "react";

export function Tarjeta({ className = "", ...resto }: ComponentProps<"div">) {
  return <div className={`rounded-tarjeta bg-blanco p-[18px] shadow-tarjeta ${className}`} {...resto} />;
}
