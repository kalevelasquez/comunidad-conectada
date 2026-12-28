import { readFileSync } from "node:fs";
import { expect, test as limpiar } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import type { Database } from "../src/lib/supabase/tipos";
import { claveLocal, sesionDirectiva, supabaseLocal } from "./apoyo";

/** Nombres que solo usan las pruebas: «Ana Prueba» o una palabra con 8 letras al azar. */
const dePrueba = "^((Ana|Beto|Vecino) Prueba|[[:alpha:]]+ [0-9a-f]{8})$";

/** La sesión de la directiva que guardó preparar.setup.ts, leída de sus cookies. */
function clienteDirectiva() {
  const { cookies } = JSON.parse(readFileSync(sesionDirectiva, "utf8")) as { cookies: { name: string; value: string }[] };
  const texto = cookies
    .filter((c) => /-auth-token(\.\d+)?$/.test(c.name))
    .sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true }))
    .map((c) => c.value)
    .join("");
  const { access_token } = JSON.parse(Buffer.from(texto.replace(/^base64-/, ""), "base64url").toString());
  return createClient<Database>(supabaseLocal, claveLocal, {
    auth: { persistSession: false },
    global: { headers: { Authorization: `Bearer ${access_token}` } },
  });
}

limpiar("borra de la base local lo que crearon las pruebas", async () => {
  const cliente = clienteDirectiva();
  // Primero se buscan por el nombre de quien los creó y después se borran por su número.
  const buscadas = await Promise.all([
    cliente.from("reservas").select("id, autor:perfiles!reservas_usuario_id_fkey!inner(nombre)").filter("autor.nombre", "match", dePrueba),
    cliente.from("avisos").select("id, autor:perfiles!inner(nombre)").filter("autor.nombre", "match", dePrueba),
    cliente.from("lugares").select("id, autor:perfiles!inner(nombre)").filter("autor.nombre", "match", dePrueba),
  ]);
  for (const { error } of buscadas) expect(error).toBeNull();
  const [reservas, avisos, lugares] = buscadas.map(({ data }) => (data ?? []).map((fila) => fila.id));
  for (let i = 0; i < Math.max(reservas.length, avisos.length, lugares.length); i += 100) {
    const borradas = await Promise.all([
      cliente.from("reservas").delete().in("id", reservas.slice(i, i + 100)),
      cliente.from("avisos").delete().in("id", avisos.slice(i, i + 100)),
      cliente.from("lugares").delete().in("id", lugares.slice(i, i + 100)),
    ]);
    for (const { error } of borradas) expect(error).toBeNull();
  }
  // Lo que publicó la directiva lleva el nombre de prueba en el título o en el contacto.
  const deLaDirectiva = await Promise.all([
    cliente.from("reservas").delete().filter("contacto_nombre", "match", dePrueba),
    cliente.from("avisos").delete().filter("titulo", "match", "^Importante [0-9a-f]{8}$"),
    cliente.from("eventos").delete().filter("titulo", "match", "^Torneo [0-9a-f]{8}$"),
    cliente.from("lugares").delete().filter("nombre", "match", "^Iglesia [0-9a-f]{8}$"),
  ]);
  for (const { error } of deLaDirectiva) expect(error).toBeNull();
});
