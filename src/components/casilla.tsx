import type { ComponentProps } from "react";

export function Casilla({ children, ...input }: Omit<ComponentProps<"input">, "type" | "className" | "value">) {
  return (
    <label className="flex min-h-15 cursor-pointer items-center gap-3.5 rounded-boton border-2 border-borde px-4 py-3">
      <input type="checkbox" value="si" className="size-7 shrink-0 accent-azul" {...input} />
      <span className="min-w-0">{children}</span>
    </label>
  );
}
