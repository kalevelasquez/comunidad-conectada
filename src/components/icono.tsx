import type { ReactNode } from "react";

const dibujos = {
  inicio: <path d="M3 11.5 12 4l9 7.5M5.5 9.5V20h4.75v-5.5h3.5V20h4.75V9.5" />,
  cancha: (
    <>
      <rect x="2.5" y="5" width="19" height="14" rx="1.5" />
      <path d="M12 5v14" />
      <circle cx="12" cy="12" r="2.75" />
    </>
  ),
  mapa: (
    <>
      <path d="M12 21.5s7-6.2 7-11.5a7 7 0 1 0-14 0c0 5.3 7 11.5 7 11.5Z" />
      <circle cx="12" cy="10" r="2.5" />
    </>
  ),
  avisos: <path d="M3 10v4h4l9 4.5v-13L7 10H3Zm4 4 1.5 5M19.5 10v4" />,
  eventos: (
    <>
      <rect x="3.5" y="5" width="17" height="15.5" rx="1.5" />
      <path d="M3.5 10h17M8 2.5V7M16 2.5V7" />
    </>
  ),
  telefono: (
    <path d="M6.5 3.5 9.5 4l1.25 4-2 1.75a13 13 0 0 0 5.5 5.5l1.75-2 4 1.25.5 3c0 1.7-1.3 3-3 3A14.5 14.5 0 0 1 3.5 6.5c0-1.7 1.3-3 3-3Z" />
  ),
  persona: (
    <>
      <circle cx="12" cy="8" r="4" />
      <path d="M4.5 20.5c.5-4 3.5-6 7.5-6s7 2 7.5 6" />
    </>
  ),
  campana: <path d="M5.5 17h13c-1.200-1.300-1.750-2.700-1.750-5.500V10a4.750 4.750 0 0 0-9.500 0v1.500c0 2.800-.550 4.200-1.750 5.500ZM10 20a2.250 2.250 0 0 0 4 0M12 5.250V3.500" />,
  bien: <path d="m4.5 12.5 5 5 10-11" />,
  no: <path d="m5.5 5.5 13 13m0-13-13 13" />,
  reloj: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 6.5V12l3.5 2" />
    </>
  ),
  gota: <path d="M12 3.5S6 10.5 6 14.75a6 6 0 0 0 12 0C18 10.5 12 3.5 12 3.5Z" />,
  personas: (
    <>
      <circle cx="9" cy="8" r="3.5" />
      <path d="M2.5 19.5c.4-3.5 3-5 6.5-5s6.100 1.500 6.500 5M15.500 4.750a3.500 3.500 0 0 1 0 6.500M18 14.750c2 .7 3.200 2.300 3.500 4.750" />
    </>
  ),
  bolsa: <path d="M5.500 8.500h13l1 12h-15l1-12ZM8.500 11V7a3.500 3.500 0 0 1 7 0v4" />,
  alerta: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v6M12 16.5v.25" />
    </>
  ),
} satisfies Record<string, ReactNode>;

export type NombreIcono = keyof typeof dibujos;

/** Dibujo de línea. Siempre va junto a una palabra, por eso los lectores de pantalla lo omiten. */
export function Icono({ nombre, className = "size-6" }: { nombre: NombreIcono; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      {dibujos[nombre]}
    </svg>
  );
}
