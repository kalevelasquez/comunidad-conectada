import { ImageResponse } from "next/og";

export const medidas = { width: 1200, height: 630 };

/** Imagen que se ve al compartir en WhatsApp y Facebook. */
export function imagenPrevia({ arriba, titulo, abajo }: { arriba: string; titulo: string; abajo: string }) {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between",
          padding: 72, color: "#ffffff", background: "#1546c0",
        }}
      >
        <div style={{ display: "flex", fontSize: 40 }}>{arriba}</div>
        <div style={{ display: "flex", fontSize: titulo.length > 40 ? 72 : 96, fontWeight: 700, lineHeight: 1.1 }}>{titulo}</div>
        <div style={{ display: "flex" }}>
          <div style={{ display: "flex", fontSize: 40, padding: "16px 32px", borderRadius: 26, color: "#0d1f47", background: "#ffcb2e" }}>
            {abajo}
          </div>
        </div>
      </div>
    ),
    medidas,
  );
}
