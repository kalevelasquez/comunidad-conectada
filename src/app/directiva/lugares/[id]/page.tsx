import type { Metadata } from "next";
import { z } from "zod";
import { FormularioLugar } from "@/components/formulario-lugar";
import { ReiniciarAlSalir } from "@/components/reiniciar-al-salir";
import { Tarjeta } from "@/components/tarjeta";
import { accesoDirectiva } from "@/lib/directiva";
import { datosDeLugar, lugarPorId } from "@/lib/leer-lugares";
import { PaginaPanel } from "../../marco";
import { guardarLugar } from "../acciones";

export const metadata: Metadata = { title: "Cambiar un lugar" };

export default function PaginaCambiarLugar({ params }: PageProps<"/directiva/lugares/[id]">) {
  return (
    <PaginaPanel ruta="/directiva/lugares" titulo="Cambiar un lugar" descripcion="Los cambios se ven de inmediato." angosto>
      <Contenido params={params} />
    </PaginaPanel>
  );
}

async function Contenido({ params }: Pick<PageProps<"/directiva/lugares/[id]">, "params">) {
  if (!(await accesoDirectiva("/directiva/lugares"))) return null;
  const id = z.uuid().safeParse((await params).id);
  const lugar = id.success ? await lugarPorId(id.data) : null;
  if (!lugar) return <Tarjeta>No encontramos ese lugar.</Tarjeta>;
  return (
    <Tarjeta>
      <ReiniciarAlSalir>
        <FormularioLugar key={lugar.id} id={lugar.id} inicial={datosDeLugar(lugar)} centro={null} accion={guardarLugar} boton="Guardar los cambios" destino="/directiva/lugares?guardado=si" />
      </ReiniciarAlSalir>
    </Tarjeta>
  );
}
