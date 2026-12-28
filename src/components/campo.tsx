import type { ComponentProps } from "react";

type Props = Omit<ComponentProps<"input">, "id" | "name"> & {
  name: string;
  etiqueta: string;
  ayuda?: string;
  error?: string;
};

/** Campo de texto con su etiqueta siempre visible y el error justo debajo. */
export function Campo({ name, etiqueta, ayuda, error, className = "", ...input }: Props) {
  const descripcion = [ayuda && `${name}-ayuda`, error && `${name}-error`].filter(Boolean).join(" ");
  return (
    <div>
      <label htmlFor={name} className="font-bold">
        {etiqueta}
      </label>
      {ayuda ? (
        <p id={`${name}-ayuda`} className="text-nota text-texto-suave">
          {ayuda}
        </p>
      ) : null}
      <input
        id={name}
        name={name}
        aria-invalid={error ? true : undefined}
        aria-describedby={descripcion || undefined}
        className={`mt-2 min-h-15 w-full rounded-boton border-2 bg-blanco px-4 text-boton ${
          error ? "border-error" : "border-borde"
        } ${className}`}
        {...input}
      />
      <p id={`${name}-error`} aria-live="polite" className="font-bold text-error">
        {error}
      </p>
    </div>
  );
}
