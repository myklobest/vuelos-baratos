import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "Cazador de Vuelos Baratos",
    short_name: "Vuelos",
    description:
      "Rastreo automático de vuelos baratos con fechas flexibles y paradas en Hub.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#060a13",
    theme_color: "#060a13",
    lang: "es",
    categories: ["travel", "utilities"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      {
        src: "/icons/maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Nueva búsqueda", short_name: "Nueva", url: "/searches/new" },
    ],
  };
}
