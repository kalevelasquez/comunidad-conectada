import type { Metadata } from "next";
import { ReiniciarAlSalir } from "@/components/reiniciar-al-salir";
import { Tarjeta } from "@/components/tarjeta";
import { accesoDirectiva } from "@/lib/directiva";
import { enElSalvador } from "@/lib/fechas";
import { PaginaPanel } from "../../marco";
import { FormularioEvento } from "../formulario-evento";

export const metadata: Metadata = { title: "Agregar un evento" };

export default function PaginaNuevoEvento() {
  return (
    <PaginaPanel ruta="/directiva/eventos/nuevo" titulo="Agregar un evento" descripcion="Un partido o una actividad." angosto>
      <Contenido />
    </PaginaPanel>
  );
}

async function Contenido() {
  if (!(await accesoDirectiva("/directiva/eventos/nuevo"))) return null;
  return (
    <Tarjeta>
      <ReiniciarAlSalir>
        <FormularioEvento inicial={{ tipo: "", titulo: "", dia: "", hora: "", lugar: "" }} hoy={enElSalvador(new Date()).dia} boton="Agregar el evento" />
      </ReiniciarAlSalir>
    </Tarjeta>
  );
}
