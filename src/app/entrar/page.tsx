import type { Metadata } from "next";
import { Suspense } from "react";
import { Cargando } from "@/components/cargando";
import { Ayuda } from "@/components/ayuda";
import { Boton, BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { MensajeError } from "@/components/mensaje";
import { PreguntaCorreo } from "@/components/pregunta-correo";
import { Tarjeta } from "@/components/tarjeta";
import { rutaSegura } from "@/lib/acceso";
import { obtenerPerfil } from "@/lib/sesion";
import { entrarConGoogle, salir } from "./acciones";
import { FormularioAcceso } from "./formulario-acceso";
import { FormularioPerfil } from "./formulario-perfil";

export const metadata: Metadata = { title: "Mi cuenta" };

export default function PaginaEntrar({ searchParams }: PageProps<"/entrar">) {
  return (
    <>
      <Encabezado titulo="Mi cuenta" descripcion="Para pedir la cancha y proponer avisos." />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:mx-auto lg:max-w-2xl lg:px-0 lg:pt-7.5">
        <Suspense fallback={<Cargando>Un momento…</Cargando>}>
          <Contenido searchParams={searchParams} />
        </Suspense>
        <Ayuda />
      </div>
    </>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/entrar">, "searchParams">) {
  const parametros = await searchParams;
  const volver = rutaSegura(parametros.volver);
  const perfil = await obtenerPerfil();

  if (!perfil) {
    return (
      <Tarjeta className="grid gap-4">
        {parametros.error ? (
          <MensajeError>No pudimos entrar con Google. Prueba otra vez o usa tu correo.</MensajeError>
        ) : null}
        <FormularioAcceso volver={volver} />
        {/* Se muestra cuando Google ya está configurado en Supabase. */}
        {process.env.NEXT_PUBLIC_ACCESO_GOOGLE === "si" ? (
          <form action={entrarConGoogle} className="grid gap-3 border-t-2 border-gris pt-4">
            <input type="hidden" name="volver" value={volver} />
            <Boton type="submit" variante="secundario">
              Entrar con Google
            </Boton>
          </form>
        ) : null}
      </Tarjeta>
    );
  }

  return (
    <>
      {parametros.guardado ? (
        <p role="status" className="rounded-tarjeta bg-azul-claro p-[18px] font-bold">
          Listo, guardamos tus datos.
        </p>
      ) : null}
      <Tarjeta>
        <FormularioPerfil
          nombre={perfil.nombre}
          telefono={perfil.telefono}
          yaAcepto={perfil.acepto_datos_en !== null}
          volver={volver}
        />
      </Tarjeta>
      <PreguntaCorreo siempre />
      <Tarjeta className="grid gap-3">
        <p>
          Entraste con <strong className="break-words">{perfil.correo}</strong>
        </p>
        <BotonEnlace href="/mis-solicitudes" variante="secundario">
          Ver mis solicitudes
        </BotonEnlace>
        {perfil.rol === "directiva" ? (
          <BotonEnlace href="/directiva" variante="secundario">
            Ir al panel de la directiva
          </BotonEnlace>
        ) : null}
        <form action={salir} className="grid">
          <Boton type="submit" variante="secundario">
            Salir de mi cuenta
          </Boton>
        </form>
      </Tarjeta>
    </>
  );
}
