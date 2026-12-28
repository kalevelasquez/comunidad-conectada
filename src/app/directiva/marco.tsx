import { Suspense, type ReactNode } from "react";
import { Cargando } from "@/components/cargando";
import { BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { accesoDirectiva } from "@/lib/directiva";
import { SinPermiso } from "./sin-permiso";

type Props = { ruta: string; titulo: string; descripcion: string; angosto?: boolean; children: ReactNode };

/** Página interna del panel: encabezado, permiso y botón para volver. */
export function PaginaPanel({ ruta, titulo, descripcion, angosto, children }: Props) {
  return (
    <>
      <Encabezado tono="noche" titulo={titulo} descripcion={descripcion} />
      <div className={`grid grid-cols-1 gap-4 px-[20px] pt-5 lg:px-0 lg:pt-7.5 ${angosto ? "lg:mx-auto lg:w-full lg:max-w-3xl" : ""}`}>
        <Suspense fallback={<Cargando>Un momento…</Cargando>}>
          <SoloDirectiva ruta={ruta}>{children}</SoloDirectiva>
        </Suspense>
        <BotonEnlace href="/directiva" variante="secundario" className={`print:hidden ${angosto ? "" : "lg:justify-self-start"}`}>
          Volver al panel
        </BotonEnlace>
      </div>
    </>
  );
}

async function SoloDirectiva({ ruta, children }: { ruta: string; children: ReactNode }) {
  return (await accesoDirectiva(ruta)) ? children : <SinPermiso />;
}

export function Listo({ children }: { children: ReactNode }) {
  return (
    <p role="status" className="rounded-tarjeta bg-azul-claro p-[18px] font-bold">
      {children}
    </p>
  );
}
