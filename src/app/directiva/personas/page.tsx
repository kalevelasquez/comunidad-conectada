import type { Metadata } from "next";
import Form from "next/form";
import { Boton } from "@/components/boton";
import { Campo } from "@/components/campo";
import { Tarjeta } from "@/components/tarjeta";
import { ordenarTelefono } from "@/lib/acceso";
import { accesoDirectiva } from "@/lib/directiva";
import { crearClienteServidor } from "@/lib/supabase/servidor";
import { Listo, PaginaPanel } from "../marco";
import { CambiarRol } from "./cambiar-rol";

export const metadata: Metadata = { title: "Personas de la directiva" };

export default function PaginaPersonas({ searchParams }: PageProps<"/directiva/personas">) {
  return (
    <PaginaPanel ruta="/directiva/personas" titulo="Personas de la directiva" descripcion="Quiénes pueden entrar a este panel." angosto>
      <Contenido searchParams={searchParams} />
    </PaginaPanel>
  );
}

async function Contenido({ searchParams }: Pick<PageProps<"/directiva/personas">, "searchParams">) {
  const yo = await accesoDirectiva("/directiva/personas");
  if (!yo) return null;
  const { buscar, guardado } = await searchParams;
  const texto = typeof buscar === "string" ? buscar.trim().slice(0, 80) : "";
  const supabase = await crearClienteServidor();

  const directiva = await supabase.from("perfiles").select("id, nombre, telefono").eq("rol", "directiva").order("nombre");
  if (directiva.error) throw new Error(`No se pudo leer la directiva: ${directiva.error.message}`);

  let vecinos: typeof directiva.data = [];
  if (texto.length >= 2) {
    const esTelefono = /^[\d\s-]+$/.test(texto);
    const valor = (esTelefono ? ordenarTelefono(texto) : texto).replace(/[\\%_]/g, "\\$&");
    const { data, error } = await supabase
      .from("perfiles")
      .select("id, nombre, telefono")
      .eq("rol", "vecino")
      .ilike(esTelefono ? "telefono" : "nombre", `%${valor}%`)
      .order("nombre")
      .limit(20);
    if (error) throw new Error(`No se pudo buscar: ${error.message}`);
    vecinos = data;
  }

  return (
    <>
      {guardado ? <Listo>Listo, el cambio quedó guardado.</Listo> : null}
      <h2 className="text-subtitulo">Quiénes tienen acceso</h2>
      {directiva.data.map((p) => (
        <Tarjeta key={p.id} className="grid gap-3">
          <Persona {...p} />
          {p.id === yo.id ? <p className="text-texto-suave">Eres tú. Otra persona debe hacer este cambio.</p> : <CambiarRol id={p.id} nombre={p.nombre || "Esta persona"} rol="directiva" />}
        </Tarjeta>
      ))}
      <Tarjeta>
        <Form action="/directiva/personas" scroll={false} className="grid grid-cols-1 gap-3">
          <h2 className="text-subtitulo">Agregar a alguien</h2>
          <p>Primero la persona debe entrar una vez en «Mi cuenta» y guardar sus datos.</p>
          <Campo name="buscar" etiqueta="Nombre o teléfono" autoComplete="off" maxLength={80} defaultValue={texto} />
          <Boton type="submit" variante="secundario">
            Buscar
          </Boton>
        </Form>
      </Tarjeta>
      {vecinos.map((p) => (
        <Tarjeta key={p.id} className="grid gap-3">
          <Persona {...p} />
          <CambiarRol id={p.id} nombre={p.nombre || "Esta persona"} rol="vecino" />
        </Tarjeta>
      ))}
      {texto && vecinos.length === 0 ? (
        <Tarjeta>
          <p role="status">
            {texto.length < 2 ? "Escribe al menos 2 letras." : `No encontramos a «${texto}» entre los vecinos con cuenta.`}
          </p>
        </Tarjeta>
      ) : null}
    </>
  );
}

function Persona({ nombre, telefono }: { nombre: string; telefono: string }) {
  return (
    <div>
      <h3 className="text-subtitulo wrap-break-word">{nombre || "Sin nombre"}</h3>
      {telefono ? <p>Teléfono {telefono}</p> : null}
    </div>
  );
}
