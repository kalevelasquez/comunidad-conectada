import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Comunidad Conectada",
    short_name: "Comunidad",
    description: "Cancha, avisos, eventos y mapa de Parcelación California.",
    lang: "es-SV",
    start_url: "/",
    display: "standalone",
    background_color: "#eff4fe",
    theme_color: "#1546c0",
    icons: [
      { src: "/icono-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icono-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icono-completo-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
