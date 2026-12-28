import type { Metadata } from "next";
import { z } from "zod";
import { ReiniciarAlSalir } from "@/components/reiniciar-al-salir";
import { Tarjeta } from "@/components/tarjeta";
import { accesoDirectiva } from "@/lib/directiva";
import { enElSalvador } from "@/lib/fechas";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { PaginaPanel } from "../../marco";
import { FormularioEvento } from "../formulario-evento";

export const metadata: Metadata = { title: "Cambiar un evento" };

export default function PaginaCambiarEvento({ params }: PageProps<"/directiva/eventos/[id]">) {
  return (
    <PaginaPanel ruta="/directiva/eventos" titulo="Cambiar un evento" descripcion="Los cambios se ven de inmediato." angosto>
      <Contenido params={params} />
    </PaginaPanel>
  );
}

async function Contenido({ params }: Pick<PageProps<"/directiva/eventos/[id]">, "params">) {
  if (!(await accesoDirectiva("/directiva/eventos"))) return null;
  const id = z.uuid().safeParse((await params).id);
  const supabase = await crearClienteServidor();
  const { data: evento } = id.success
    ? await supabase.from("eventos").select("id, tipo, titulo, inicio, lugar").eq("id", id.data).maybeSingle()
    : { data: null };
  if (!evento) return <Tarjeta>No encontramos ese evento.</Tarjeta>;
  const { tipo, titulo, lugar } = evento;
  return (
    <Tarjeta>
      <ReiniciarAlSalir>
        <FormularioEvento
          key={evento.id}
          id={evento.id}
          inicial={{ tipo, titulo, lugar, ...enElSalvador(new Date(evento.inicio)) }}
          hoy={enElSalvador(new Date()).dia}
          boton="Guardar los cambios"
        />
      </ReiniciarAlSalir>
    </Tarjeta>
  );
}
