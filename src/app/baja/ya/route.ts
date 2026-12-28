import { NextResponse, type NextRequest } from "next/server";
import { darDeBaja } from "@/lib/baja";

/** Botón de baja de Gmail y Outlook (RFC 8058): llega como POST y espera una respuesta vacía. */
export async function POST(request: NextRequest) {
  const resultado = await darDeBaja(request.nextUrl.searchParams.get("token"));
  return new Response(null, { status: resultado === "listo" ? 200 : resultado === "invalido" ? 400 : 503 });
}

/** Abrirla no da de baja: algunos correos visitan los enlaces solos. Lleva a la página con el botón. */
export function GET(request: NextRequest) {
  const sitio = process.env.NEXT_PUBLIC_SITE_URL ?? request.nextUrl.origin;
  const destino = new URL("/baja", sitio);
  destino.searchParams.set("token", request.nextUrl.searchParams.get("token") ?? "");
  return NextResponse.redirect(destino);
}
