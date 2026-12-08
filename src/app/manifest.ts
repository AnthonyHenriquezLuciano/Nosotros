import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "nosotros. — Finanzas para la vida",
    short_name: "nosotros.",
    description: "Crece por ti. Construyan juntos.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7EF",
    theme_color: "#0A5A3C",
    lang: "es",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
