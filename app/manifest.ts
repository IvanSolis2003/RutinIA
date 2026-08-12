import type { MetadataRoute } from "next";
import { AZUL_ELECTRICO, GRIS_CLARO } from "@/lib/colores";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "RutinIA",
    short_name: "RutinIA",
    description:
      "Rutinas de entrenamiento personalizadas segun tus objetivos y el equipamiento que tengas a mano.",
    lang: "es",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: GRIS_CLARO,
    theme_color: AZUL_ELECTRICO,
    icons: [
      {
        src: "/icono.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
      {
        src: "/icono-maskable.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "maskable",
      },
    ],
  };
}
