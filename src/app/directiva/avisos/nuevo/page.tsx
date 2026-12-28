import type { Metadata } from "next";
import { FormularioAviso } from "@/components/formulario-aviso";
import { ReiniciarAlSalir } from "@/components/reiniciar-al-salir";
import { Tarjeta } from "@/components/tarjeta";
import { DIAS_MAXIMOS } from "@/lib/avisos";
import { accesoDirectiva } from "@/lib/directiva";
import { enElSalvador, sumarDias } from "@/lib/fechas";
import { PaginaPanel } from "../../marco";
import { guardarAviso } from "../acciones";

export const metadata: Metadata = { title: "Publicar un aviso" };

export default function PaginaNuevoAviso() {
  return (
    <PaginaPanel ruta="/directiva/avisos/nuevo" titulo="Publicar un aviso" descripcion="Se publica de una vez." angosto>
      <Contenido />
    </PaginaPanel>
  );
}

async function Contenido() {
  if (!(await accesoDirectiva("/directiva/avisos/nuevo"))) return null;
  const hoy = enElSalvador(new Date()).dia;
  return (
    <Tarjeta>
      <ReiniciarAlSalir>
        <FormularioAviso
          inicial={{ categoria: "", titulo: "", texto: "", fecha: "", vence_el: sumarDias(hoy, 14), destacado: false, urgente: false, enviar_correo: true }}
          hoy={hoy}
          ultimoDia={sumarDias(hoy, DIAS_MAXIMOS)}
          accion={guardarAviso}
          boton="Publicar"
          destino="/directiva/avisos?guardado=si"
          conDestacado
        />
      </ReiniciarAlSalir>
    </Tarjeta>
  );
}
