import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Ayuda } from "@/components/ayuda";
import { BotonEnlace } from "@/components/boton";
import { Encabezado } from "@/components/encabezado";
import { Tarjeta } from "@/components/tarjeta";
import { privacidadAprobadaEl } from "@/lib/configuracion";
import { textoDia } from "@/lib/fechas";

export const metadata: Metadata = { title: "Tus datos", description: "Qué datos guarda Comunidad Conectada y quién los ve." };

export default function PaginaPrivacidad() {
  return (
    <>
      <Encabezado titulo="Cómo cuidamos tus datos" descripcion="Aviso de privacidad de Comunidad Conectada." />
      <div className="grid grid-cols-1 gap-4 px-[20px] pt-5 lg:mx-auto lg:max-w-3xl lg:px-0 lg:pt-7.5">
        {privacidadAprobadaEl ? null : (
          <p className="rounded-tarjeta bg-aviso p-[18px] font-bold">Este texto es un borrador. Falta que la directiva lo apruebe.</p>
        )}
        <Parte titulo="Qué guardamos">
          <p>Para ver la cancha, los avisos, los eventos y el mapa no necesitas cuenta ni te pedimos datos.</p>
          <p>Si creas una cuenta, guardamos tu correo, tu nombre, tu teléfono y lo que solicitas o propones.</p>
          <p>Si pides la cancha en persona, la directiva anota tu nombre y tu teléfono.</p>
        </Parte>
        <Parte titulo="Para qué los usamos">
          <p>Solo para responder tus solicitudes y organizar la cancha, los avisos y el mapa. No los vendemos ni los usamos para publicidad.</p>
          <p>Tu correo sirve para enviarte el código para entrar y la respuesta a lo que pides. Los avisos para todos solo te llegan si aceptas recibirlos. Cada correo trae un enlace para no recibir más.</p>
        </Parte>
        <Parte titulo="Quién los ve">
          <p>Tú y las personas de la directiva. Los demás vecinos solo ven si una hora está ocupada, sin tu nombre ni tu teléfono.</p>
          <p>Lo que escribes en un aviso o en un lugar del mapa sí lo ven todos cuando se publica. No pongas ahí datos que no quieras compartir.</p>
          <p>Los datos se guardan con las empresas Supabase y Vercel, que hacen funcionar la aplicación. La empresa Resend envía los correos: recibe tu correo, tu nombre y el texto del mensaje.</p>
        </Parte>
        <Parte titulo="El mapa y tu ubicación">
          <p>El mapa viene de OpenStreetMap, que recibe la dirección de internet de tu teléfono, como cualquier página que visitas.</p>
          <p>Tu ubicación solo se usa si tocas «Estoy en el lugar ahora», para marcar el lugar que propones. No te seguimos.</p>
          <p>Si tocas «Cómo llegar», se abre Google Maps con sus propias reglas.</p>
        </Parte>
        <Parte titulo="Lo que queda en tu teléfono">
          <p>Lo necesario para que no tengas que entrar cada vez, y una copia de los avisos, los eventos y la lista de lugares para verlos sin internet. Si no tienes cuenta, también hasta dónde leíste las notificaciones.</p>
        </Parte>
        <Parte titulo="Tus derechos">
          <p>Puedes corregir tu nombre y tu teléfono en «Mi cuenta». También puedes pedirle a la directiva que te diga qué datos tuyos tiene o que borre tu cuenta.</p>
        </Parte>
        {privacidadAprobadaEl ? <p>Aprobado por la directiva: {textoDia(privacidadAprobadaEl).toLowerCase()} de {privacidadAprobadaEl.slice(0, 4)}.</p> : null}
        <BotonEnlace href="/entrar" variante="secundario">
          Mi cuenta
        </BotonEnlace>
        <Ayuda />
      </div>
    </>
  );
}

function Parte({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Tarjeta className="grid gap-2">
      <h2 className="text-subtitulo">{titulo}</h2>
      {children}
    </Tarjeta>
  );
}
