// Toma un lote de la cola y lo envía. La llama una tarea cada minuto (supabase/correos.sql).
// La clave secreta de Supabase la pone la plataforma y vive solo aquí, nunca en la aplicación.
import { enviarLote, type Correo } from "./correo.ts";

const env = (nombre: string) => {
  const valor = Deno.env.get(nombre);
  if (!valor) throw new Error(`Falta configurar ${nombre}`);
  return valor;
};

/** Las claves nuevas van solo en «apikey». Las anteriores son un JWT y van también en «Authorization». */
function credenciales(): Record<string, string> {
  const nuevas = Deno.env.get("SUPABASE_SECRET_KEYS");
  const clave = nuevas ? JSON.parse(nuevas).default : undefined;
  if (clave) return { apikey: clave };
  const anterior = env("SUPABASE_SERVICE_ROLE_KEY");
  return { apikey: anterior, Authorization: `Bearer ${anterior}` };
}

async function rpc<T>(nombre: string, datos: unknown): Promise<T> {
  const r = await fetch(`${env("SUPABASE_URL")}/rest/v1/rpc/${nombre}`, {
    method: "POST",
    headers: { ...credenciales(), "Content-Type": "application/json" },
    body: JSON.stringify(datos),
  });
  const texto = await r.text();
  if (!r.ok) throw new Error(`${nombre}: ${r.status} ${texto}`);
  return (texto ? JSON.parse(texto) : null) as T;
}

const huella = async (s: string) => new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));

/** Compara las huellas completas: el tiempo que tarda no da pistas sobre el secreto. */
async function autorizado(req: Request) {
  const [a, b] = await Promise.all([huella(req.headers.get("x-secreto-cola") ?? ""), huella(env("SECRETO_COLA"))]);
  return a.reduce((diferencia, byte, i) => diferencia | (byte ^ b[i]), 0) === 0;
}

Deno.serve(async (req) => {
  if (!(await autorizado(req))) return new Response("No autorizado", { status: 401 });
  // Antes de tomar nada: si falta un ajuste, los correos se quedan en la cola.
  const ajustes = {
    sitio: env("SITE_URL"),
    remitente: env("CORREO_REMITENTE"),
    clave: env("RESEND_API_KEY"),
    url: Deno.env.get("RESEND_URL") ?? "https://api.resend.com/emails",
  };
  const maximo = Number(Deno.env.get("MAXIMO_DIARIO") ?? "70");
  if (!Number.isInteger(maximo) || maximo < 0) throw new Error("MAXIMO_DIARIO debe ser un número entero.");

  const lote = await rpc<Correo[]>("tomar_correos", { lote: 20, maximo_diario: maximo });
  if (!lote.length) return Response.json({ enviados: 0 });
  const resultados = await enviarLote(lote, ajustes);
  await rpc("cerrar_correos", { resultados });

  const enviados = resultados.filter((r) => r.que === "enviado").length;
  const errores = [...new Set(resultados.flatMap((r) => r.error ?? []))];
  if (errores.length) console.error(errores.join("\n"));
  return Response.json({ enviados, pendientes: lote.length - enviados });
});
