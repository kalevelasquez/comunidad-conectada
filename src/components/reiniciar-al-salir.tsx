"use client";

import { Fragment, useLayoutEffect, useState, type ReactNode } from "react";

/**
 * Next guarda la página anterior oculta, con todo lo escrito. Aquí se empieza de
 * nuevo al salir, para que un formulario ya enviado no aparezca lleno al volver.
 */
export function ReiniciarAlSalir({ children }: { children: ReactNode }) {
  const [vez, setVez] = useState(0);
  useLayoutEffect(() => () => setVez((v) => v + 1), []);
  return <Fragment key={vez}>{children}</Fragment>;
}
