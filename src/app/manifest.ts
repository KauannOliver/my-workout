import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "My Workout", short_name: "My Workout", description: "Programa local-first de musculação e cardio em 12 semanas.",
    start_url: "/", scope: "/", display: "standalone", orientation: "portrait", background_color: "#101113", theme_color: "#101113", lang: "pt-BR", categories: ["health", "fitness", "lifestyle"],
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/icon-maskable-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Iniciar treino", short_name: "Treinar", url: "/treinar", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
      { name: "Registrar peso", short_name: "Peso", url: "/evolucao", icons: [{ src: "/icons/icon-192.png", sizes: "192x192" }] },
    ],
  };
}
