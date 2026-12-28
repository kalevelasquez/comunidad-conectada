/*
  Permite abrir la aplicación sin internet.

  Solo guarda páginas públicas que son iguales para todos. NUNCA agregues aquí
  /cancha, /mis-solicitudes, /entrar ni /directiva: quedarían datos personales o
  horarios viejos guardados en el teléfono. Tampoco los mosaicos del mapa:
  OpenStreetMap prohíbe guardarlos para usarlos sin conexión.

  Si cambias este archivo, sube el número de versión.
*/
const VERSION = "v1";
const PAGINAS = `paginas-${VERSION}`;
const ARCHIVOS = `archivos-${VERSION}`;
const SIN_CONEXION = "/sin-conexion";
const PUBLICAS = ["/avisos", "/eventos", "/mapa"];
const MAXIMO_ARCHIVOS = 150;

self.addEventListener("install", (evento) => {
  evento.waitUntil(caches.open(PAGINAS).then((c) => c.add(SIN_CONEXION)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nombres) => Promise.all(nombres.filter((n) => n !== PAGINAS && n !== ARCHIVOS).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  const { request } = evento;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin) return;
  if (request.mode === "navigate") evento.respondWith(pagina(evento, url));
  else if (url.pathname.startsWith("/_next/static/")) evento.respondWith(archivo(evento));
});

/** Primero internet. Si no hay, lo último que se guardó o la página de aviso. */
async function pagina(evento, url) {
  // Con filtros en la dirección no se guarda: basta con la lista completa.
  const guardable = PUBLICAS.includes(url.pathname) && url.search === "";
  try {
    const respuesta = await fetch(evento.request);
    if (guardable && respuesta.ok && !respuesta.redirected) {
      const copia = respuesta.clone();
      evento.waitUntil(caches.open(PAGINAS).then((c) => c.put(url.pathname, copia)));
    }
    return respuesta;
  } catch {
    const c = await caches.open(PAGINAS);
    const guardada = PUBLICAS.includes(url.pathname) ? await c.match(url.pathname) : undefined;
    return guardada ?? (await c.match(SIN_CONEXION)) ?? Response.error();
  }
}

/** Letras, estilos y código: su nombre cambia con cada versión, así que lo guardado siempre sirve. */
async function archivo(evento) {
  const c = await caches.open(ARCHIVOS);
  const guardado = await c.match(evento.request);
  if (guardado) return guardado;
  const respuesta = await fetch(evento.request);
  if (respuesta.ok) {
    const copia = respuesta.clone();
    evento.waitUntil(
      c.put(evento.request, copia).then(async () => {
        const claves = await c.keys();
        await Promise.all(claves.slice(0, Math.max(0, claves.length - MAXIMO_ARCHIVOS)).map((k) => c.delete(k)));
      }),
    );
  }
  return respuesta;
}
