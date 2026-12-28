import Link from "next/link";

type Props = { ruta: string; parametro: string; elegido?: string; opciones: { valor: string; nombre: string }[]; columnas?: 2 | 3; /** En computadora, en fila y no en columna. */ enFila?: boolean };

/** «Todos» y una opción por valor. Son enlaces: el filtro queda en la dirección y se puede compartir. */
export function Filtros({ ruta, parametro, elegido, opciones, columnas = 2, enFila }: Props) {
  const todas = [{ valor: undefined, nombre: "Todos" }, ...opciones];
  return (
    <nav aria-label="Ver solo" className="grid grid-cols-1 gap-3">
      <h2 className={`hidden text-subtitulo ${enFila ? "" : "lg:block"}`}>Ver solo</h2>
      <ul
        className={`gap-2 lg:grid ${enFila ? "lg:grid-cols-3" : "lg:grid-cols-1"} ${
          columnas === 2
            ? "grid grid-cols-[repeat(auto-fit,minmax(min(8rem,100%),1fr))]"
            : "flex flex-wrap"
        }`}
      >
        {todas.map(({ valor, nombre }) => (
          <li key={nombre} className="min-w-0 grow">
            <Link
              href={valor ? `${ruta}?${parametro}=${encodeURIComponent(valor)}` : ruta}
              scroll={false}
              aria-current={valor === elegido ? "true" : undefined}
              className={`flex h-full min-h-14 items-center justify-center rounded-boton text-center border-2 px-3 font-titulo font-semibold ${
                valor === elegido ? "border-azul bg-azul text-blanco" : "border-borde bg-blanco text-azul"
              }`}
            >
              {nombre}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
