import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/cargando";
import { BotonEnlace } from "@/components/boton";
import { CambiarDias } from "@/components/cambiar-dias";
import { Encabezado } from "@/components/encabezado";
import { ReiniciarAlSalir } from "@/components/reiniciar-al-salir";
import { Reserva } from "@/components/reserva";
import { cargarCalendario } from "@/lib/calendario";
import { accesoDirectiva } from "@/lib/directiva";
import { registrarEnPersona } from "../acciones";
import { SinPermiso } from "../sin-permiso";
import { Contacto } from "./contacto";

export const metadata: Metadata = { title: "Anotar una reserva en persona" };

export default function PaginaRegistrar({ searchParams }: PageProps<"/directiva/registrar">) {
  return (
    <>
      <Encabezado
        tono="noche"
        titulo="Anotar una reserva"
        descripcion="Para quien la pidió en persona. Queda aprobada de una vez."
      />
      <div className="grid grid-cols-1 gap-6 px-[20px] pt-5 lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Cargando>Buscando las horas libres…</Cargando>}>
          <Contenido searchParams={searchParams} />
        </Suspense>
        <BotonEnlace href="/directiva" variante="secundario" className="lg:justify-self-start">
          Volver al panel
        </BotonEnlace>
      </div>
    </>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/directiva/registrar">, "searchParams">) {
  if (!(await accesoDirectiva("/directiva/registrar"))) return <SinPermiso />;
  const { dias, anterior, siguiente, inicial } = await cargarCalendario(await searchParams);
  return (
    <ReiniciarAlSalir>
      <Reserva
        key={`${inicial.dia}|${inicial.franja}|${inicial.motivo}`}
        dias={dias}
        inicial={inicial}
        accion={registrarEnPersona}
        textoBoton="Anotar la reserva"
        tituloResumen="Vas a anotar:"
        nota="Pide permiso a la persona para guardar su nombre y teléfono."
        navegacion={
          <CambiarDias
            ruta="/directiva/registrar"
            primero={dias[0].dia}
            ultimo={dias[dias.length - 1].dia}
            anterior={anterior}
            siguiente={siguiente}
          />
        }
      >
        <Contacto />
      </Reserva>
    </ReiniciarAlSalir>
  );
}
