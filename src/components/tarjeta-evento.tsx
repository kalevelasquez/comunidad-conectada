import type { ReactNode } from "react";
import { enElSalvador, nombreDia, textoHora } from "@/lib/fechas";
import type { Database } from "@/lib/supabase/tipos";
import { Tarjeta } from "./tarjeta";

export type Evento = Pick<Database["public"]["Tables"]["eventos"]["Row"], "id" | "tipo" | "titulo" | "inicio" | "lugar">;

export function TarjetaEvento({ evento, hoy, children }: { evento: Evento; hoy: string; children?: ReactNode }) {
  const { dia, hora } = enElSalvador(new Date(evento.inicio));
  const { semana, numero } = nombreDia(dia);
  return (
    <Tarjeta className="grid gap-3">
      <div className="flex flex-wrap items-center gap-3.5">
        <p
          className={`min-w-26 rounded-boton px-2 py-2.5 text-center font-titulo ${
            evento.tipo === "Partido" ? "bg-azul text-blanco" : "bg-azul-claro text-noche"
          }`}
        >
          <span className="block text-nota leading-tight font-semibold">{dia === hoy ? "Hoy" : semana}</span>
          <span className="block text-titulo leading-tight font-bold">{numero}</span>
        </p>
        <div className="min-w-0 grow basis-40">
          <h3 className="text-boton">{evento.titulo}</h3>
          <p className="font-bold">{textoHora(hora)}</p>
          <p className="text-texto-suave">{evento.lugar}</p>
          <p className="sr-only">{evento.tipo}</p>
        </div>
      </div>
      {children}
    </Tarjeta>
  );
}
