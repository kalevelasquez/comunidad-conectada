import type { Metadata, Viewport } from "next";
import { Atkinson_Hyperlegible, Lexend } from "next/font/google";
import { Aplicacion } from "@/components/aplicacion";
import { BarraSuperior } from "@/components/barra-superior";
import "./globals.css";

const lexend = Lexend({
  subsets: ["latin"],
  weight: ["600", "700"],
  variable: "--fuente-lexend",
});

const atkinson = Atkinson_Hyperlegible({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--fuente-atkinson",
});

export const metadata: Metadata = {
  // Las vistas previas de WhatsApp y Facebook necesitan direcciones completas.
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"),
  title: {
    default: "Comunidad Conectada",
    template: "%s | Comunidad Conectada",
  },
  appleWebApp: { title: "Comunidad" },
  description:
    "Reserva de la cancha, avisos, eventos y mapa de Parcelación California, La Libertad, El Salvador.",
};

export const viewport: Viewport = {
  themeColor: "#1546c0",
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-SV" className={`${lexend.variable} ${atkinson.variable}`}>
      <body>
        <a
          href="#contenido"
          className="sr-only z-20 rounded-boton bg-blanco px-5 py-4 font-bold text-azul-oscuro focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
        >
          Saltar al contenido
        </a>
        <div className="mx-auto flex max-w-[80rem] flex-col lg:px-[3.2rem]">
          <Aplicacion />
          <BarraSuperior />
          {/* El espacio de abajo evita que el menú del teléfono tape el final. */}
          <main id="contenido" tabIndex={-1} className="pb-32 outline-none lg:pb-12 print:pb-0">
            {children}
          </main>
        </div>
      </body>
    </html>
  );
}
