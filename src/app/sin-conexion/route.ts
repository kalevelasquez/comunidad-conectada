import { telefonoAyuda } from "@/lib/configuracion";

/**
 * Página que el teléfono guarda para cuando no hay internet (public/sw.js).
 * Lleva todo adentro: sin conexión no se puede pedir ningún otro archivo.
 */
export function GET() {
  const ayuda = telefonoAyuda
    ? `<p>Si es urgente, llama a la directiva: <a href="tel:+503${telefonoAyuda.replace(/\D/g, "")}">${telefonoAyuda}</a></p>`
    : "";
  const html = `<!DOCTYPE html>
<html lang="es-SV">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Sin internet | Comunidad Conectada</title>
<style>
  body { margin: 0; background: #eff4fe; color: #0d1f47; font: 1.125rem/1.5 system-ui, sans-serif; }
  header { background: #1546c0; color: #fff; padding: 2rem 1.4rem; border-radius: 0 0 32px 32px; }
  h1 { margin: 0; font-size: 2rem; line-height: 1.2; }
  main { max-width: 40rem; margin: 0 auto; padding: 1.25rem; }
  .boton { display: flex; min-height: 60px; align-items: center; justify-content: center; margin-top: .75rem; padding: 0 1rem;
    border-radius: 22px; background: #dde7ff; color: #0f3493; font-weight: 700; text-align: center; text-decoration: none; }
  .principal { background: #ffcb2e; color: #0d1f47; box-shadow: inset 0 -4px 0 #dfa400; }
  :focus-visible { outline: 3px solid #0d1f47; outline-offset: 3px; }
</style>
</head>
<body>
<header><h1>No tienes internet</h1></header>
<main>
<p>Esta página necesita internet. Revisa tus datos o tu wifi y prueba otra vez.</p>
${ayuda}
<a class="boton principal" href="">Probar otra vez</a>
<p>Si ya las habías abierto, estas páginas se pueden ver sin internet:</p>
<a class="boton" href="/avisos">Avisos</a>
<a class="boton" href="/eventos">Eventos</a>
<a class="boton" href="/mapa">Lista de lugares</a>
</main>
</body>
</html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8" } });
}
