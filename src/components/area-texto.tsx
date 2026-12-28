import { useId, type ComponentProps } from "react";

type Props = Omit<ComponentProps<"textarea">, "id"> & { etiqueta: string; ayuda?: string; error?: string };

export function AreaTexto({ etiqueta, ayuda, error, ...resto }: Props) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="font-bold">
        {etiqueta}
      </label>
      {ayuda ? (
        <p id={`${id}-ayuda`} className="text-nota text-texto-suave">
          {ayuda}
        </p>
      ) : null}
      <textarea
        id={id}
        rows={5}
        aria-invalid={error ? true : undefined}
        aria-describedby={[ayuda && `${id}-ayuda`, error && `${id}-error`].filter(Boolean).join(" ") || undefined}
        className={`mt-2 w-full rounded-boton border-2 bg-blanco px-4 py-3 ${error ? "border-error" : "border-borde"}`}
        {...resto}
      />
      <p id={`${id}-error`} aria-live="polite" className="font-bold text-error">
        {error}
      </p>
    </div>
  );
}
