import { NextResponse, type NextRequest } from "next/server";
import { enlaceEntrar, rutaSegura } from "@/lib/acceso";
import { crearClienteServidor } from "@/lib/supabase/servidor";

/** Google devuelve aquí a la persona con un código que se cambia por la sesión. */
export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const volver = rutaSegura(searchParams.get("volver"));
  const codigo = searchParams.get("code");
  const sitio = process.env.NEXT_PUBLIC_SITE_URL ?? request.nextUrl.origin;

  if (codigo) {
    const supabase = await crearClienteServidor();
    const { error } = await supabase.auth.exchangeCodeForSession(codigo);
    if (!error) {
      const { data: completo } = await supabase.rpc("perfil_completo");
      return NextResponse.redirect(new URL(completo ? volver : enlaceEntrar(volver), sitio));
    }
  }
  return NextResponse.redirect(new URL("/entrar?error=google", sitio));
}
