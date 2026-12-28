import "server-only";

const POR_VEZ = 1000;

/** La base entrega 1000 filas como máximo: se piden por partes hasta terminar. */
export async function todas<T>(
  pedir: (desde: number, hasta: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>,
) {
  const filas: T[] = [];
  for (;;) {
    const { data, error } = await pedir(filas.length, filas.length + POR_VEZ - 1);
    if (error || !data) throw new Error(`No se pudieron leer todos los datos: ${error?.message}`);
    filas.push(...data);
    if (data.length < POR_VEZ) return filas;
  }
}
