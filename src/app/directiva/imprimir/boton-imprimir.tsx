"use client";

import { Boton } from "@/components/boton";

export function BotonImprimir() {
  return <Boton onClick={() => window.print()}>Imprimir</Boton>;
}
