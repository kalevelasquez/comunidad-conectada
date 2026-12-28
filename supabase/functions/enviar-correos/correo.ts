// Arma y envía cada correo con Resend. No usa nada de Deno, para poder probarlo con Vitest.

export type Correo = {
  id: number; correo: string; nombre: string; titulo: string; texto: string;
  enlace: string; urgente: boolean; tipo: "aviso" | "respuesta" | "revision"; baja_token: string;
};
export type Resultado = { id: number; que: "enviado" | "reintentar" | "fallido" | "devolver"; error?: string };
export type Ajustes = { sitio: string; remitente: string; clave: string; url: string };

const esc = (s: string) => s.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

const motivos: Record<Correo["tipo"], string> = {
  aviso: "Recibes este correo porque aceptaste los avisos de Comunidad Conectada.",
  respuesta: "Recibes este correo porque pediste algo en Comunidad Conectada.",
  revision: "Recibes este correo porque eres parte de la directiva.",
};

export function armar(c: Correo, { sitio, remitente }: Pick<Ajustes, "sitio" | "remitente">) {
  const base = sitio.replace(/\/$/, "");
  const url = base + c.enlace;
  const token = encodeURIComponent(c.baja_token);
  const baja = `${base}/baja?token=${token}`;
  const saludo = c.nombre ? `Hola, ${c.nombre}:` : "Hola:";
  return {
    from: remitente,
    to: [c.correo],
    subject: `${c.urgente ? "URGENTE: " : ""}${c.titulo}`.replace(/\s+/g, " "),
    text: `${saludo}\n\n${c.titulo}\n\n${c.texto}\n\nVer en la página: ${url}\n\n${motivos[c.tipo]}\nNo recibir más correos: ${baja}`,
    html: `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>${esc(c.titulo)}</title></head>
<body style="margin:0;background:#eff4fe;padding:24px 12px;font-family:Verdana,Arial,sans-serif;color:#0d1f47">
<div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden">
<div style="background:${c.urgente ? "#8a1f0a" : "#1546c0"};color:#ffffff;padding:18px 24px;font-size:18px;font-weight:bold">${c.urgente ? "Aviso urgente" : "Comunidad Conectada"}</div>
<div style="padding:24px;font-size:18px;line-height:1.5"><p style="margin:0 0 12px">${esc(saludo)}</p>
<h1 style="font-size:24px;line-height:1.25;margin:0 0 12px">${esc(c.titulo)}</h1>
<p style="margin:0 0 24px">${esc(c.texto).replace(/\n/g, "<br>")}</p>
<a href="${esc(url)}" style="display:inline-block;background:#ffcb2e;color:#0d1f47;font-weight:bold;text-decoration:none;padding:16px 28px;border-radius:16px">Ver en la página</a>
<p style="margin:28px 0 0;font-size:16px;color:#414d67">${motivos[c.tipo]}<br><a href="${esc(baja)}" style="display:inline-block;padding:12px 0;color:#0f3493">No recibir más correos</a></p>
</div></div></body></html>`,
    // Gmail y Outlook muestran con esto su propio botón para darse de baja.
    headers: {
      "List-Unsubscribe": `<${base}/baja/ya?token=${token}>`,
      "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
    },
  };
}

/** Igual para el mismo correo: si se cortó antes de anotarlo, Resend no lo manda dos veces (24 horas). */
export async function claveUnica(id: number, cuerpo: string) {
  const huella = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(cuerpo));
  return `correo-${id}-${[...new Uint8Array(huella)].slice(0, 12).map((b) => b.toString(16).padStart(2, "0")).join("")}`;
}

const esperar = (ms: number) => new Promise((listo) => setTimeout(listo, ms));

/** De a uno: una dirección mala no detiene a las demás. */
export async function enviarLote(lote: Correo[], ajustes: Ajustes, pausa = 150): Promise<Resultado[]> {
  const resultados: Resultado[] = [];
  let detenido: string | null = null;
  for (const c of lote) {
    if (detenido) {
      resultados.push({ id: c.id, que: "devolver", error: detenido });
      continue;
    }
    if (resultados.length > 0) await esperar(pausa); // Resend acepta 10 por segundo.
    const cuerpo = JSON.stringify(armar(c, ajustes));
    try {
      const r = await fetch(ajustes.url, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${ajustes.clave}`,
          "Content-Type": "application/json",
          "Idempotency-Key": await claveUnica(c.id, cuerpo),
        },
        body: cuerpo,
        signal: AbortSignal.timeout(10_000),
      });
      if (r.ok) {
        await r.body?.cancel();
        resultados.push({ id: c.id, que: "enviado" });
        continue;
      }
      const error = `${r.status} ${(await r.text()).slice(0, 250)}`;
      if ([401, 403, 429].includes(r.status)) {
        // Clave, dominio o cupo: a los demás les pasaría lo mismo.
        detenido = error;
        resultados.push({ id: c.id, que: "devolver", error });
      } else {
        // 400 y 422: el correo está mal y repetirlo no lo arregla.
        resultados.push({ id: c.id, que: r.status === 400 || r.status === 422 ? "fallido" : "reintentar", error });
      }
    } catch (e) {
      resultados.push({ id: c.id, que: "reintentar", error: e instanceof Error ? e.message : "Error de red" });
    }
  }
  return resultados;
}
