import type { Metadata } from "next";
import { Boton } from "@/components/boton";
import { Tarjeta } from "@/components/tarjeta";
import { accesoDirectiva } from "@/lib/directiva";
import { enElSalvador } from "@/lib/fechas";
import { ultimosMeses } from "@/lib/reporte";
import { PaginaPanel } from "../marco";

export const metadata: Metadata = { title: "Reporte del mes" };

export default function PaginaReporte() {
  return (
    <PaginaPanel ruta="/directiva/reporte" titulo="Reporte del mes" descripcion="Cuántas reservas, avisos y eventos hubo." angosto>
      <Contenido />
    </PaginaPanel>
  );
}

async function Contenido() {
  if (!(await accesoDirectiva("/directiva/reporte"))) return null;
  return (
    <Tarjeta>
      {/* Es un formulario común: el navegador descarga el archivo sin salir de la página. */}
      <form action="/directiva/reporte/descargar" className="grid grid-cols-1 gap-4">
        <div className="min-w-0">
          <label htmlFor="mes" className="font-bold">
            Mes
          </label>
          <select id="mes" name="mes" className="mt-2 min-h-15 w-full rounded-boton border-2 border-borde bg-blanco px-4 text-boton">
            {ultimosMeses(enElSalvador(new Date()).dia).map(({ valor, nombre }) => (
              <option key={valor} value={valor}>
                {nombre}
              </option>
            ))}
          </select>
        </div>
        <p>El archivo se abre con Excel o con Hojas de cálculo de Google. Solo lleva cantidades, sin nombres ni teléfonos.</p>
        <Boton type="submit">Descargar reporte del mes</Boton>
      </form>
    </Tarjeta>
  );
}
