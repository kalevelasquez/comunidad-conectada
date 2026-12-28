import type { Metadata } from "next";
import { FormularioLugar } from "@/components/formulario-lugar";
import { ReiniciarAlSalir } from "@/components/reiniciar-al-salir";
import { Tarjeta } from "@/components/tarjeta";
import { accesoDirectiva } from "@/lib/directiva";
import { centroParaMarcar } from "@/lib/leer-lugares";
import { lugarVacio } from "@/lib/lugares";
import { PaginaPanel } from "../../marco";
import { guardarLugar } from "../acciones";

export const metadata: Metadata = { title: "Agregar un lugar" };

export default function PaginaNuevoLugar() {
  return (
    <PaginaPanel ruta="/directiva/lugares/nuevo" titulo="Agregar un lugar" descripcion="Se publica de una vez." angosto>
      <Contenido />
    </PaginaPanel>
  );
}

async function Contenido() {
  if (!(await accesoDirectiva("/directiva/lugares/nuevo"))) return null;
  return (
    <Tarjeta>
      <ReiniciarAlSalir>
        <FormularioLugar inicial={lugarVacio} centro={await centroParaMarcar()} accion={guardarLugar} boton="Publicar" destino="/directiva/lugares?guardado=si" />
      </ReiniciarAlSalir>
    </Tarjeta>
  );
}
