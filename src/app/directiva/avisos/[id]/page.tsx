import type { Metadata } from "next";
import { z } from "zod";
import { FormularioAviso } from "@/components/formulario-aviso";
import { ReiniciarAlSalir } from "@/components/reiniciar-al-salir";
import { Tarjeta } from "@/components/tarjeta";
import { DIAS_MAXIMOS } from "@/lib/avisos";
import { accesoDirectiva } from "@/lib/directiva";
import { enElSalvador, sumarDias } from "@/lib/fechas";
import { avisoPorId, datosDeAviso } from "@/lib/publicaciones";
import { PaginaPanel } from "../../marco";
import { guardarAviso } from "../acciones";

export const metadata: Metadata = { title: "Cambiar un aviso" };

export default function PaginaCambiarAviso({ params }: PageProps<"/directiva/avisos/[id]">) {
  return (
    <PaginaPanel ruta="/directiva/avisos" titulo="Cambiar un aviso" descripcion="Los cambios se ven de inmediato." angosto>
      <Contenido params={params} />
    </PaginaPanel>
  );
}

async function Contenido({ params }: Pick<PageProps<"/directiva/avisos/[id]">, "params">) {
  if (!(await accesoDirectiva("/directiva/avisos"))) return null;
  const id = z.uuid().safeParse((await params).id);
  const aviso = id.success ? await avisoPorId(id.data) : null;
  if (!aviso) return <Tarjeta>No encontramos ese aviso.</Tarjeta>;
  const hoy = enElSalvador(new Date()).dia;
  return (
    <Tarjeta>
      <ReiniciarAlSalir>
        <FormularioAviso
          key={aviso.id}
          id={aviso.id}
          inicial={datosDeAviso(aviso)}
          hoy={hoy}
          ultimoDia={sumarDias(hoy, DIAS_MAXIMOS)}
          accion={guardarAviso}
          boton="Guardar los cambios"
          destino="/directiva/avisos?guardado=si"
          conDestacado
        />
      </ReiniciarAlSalir>
    </Tarjeta>
  );
}
