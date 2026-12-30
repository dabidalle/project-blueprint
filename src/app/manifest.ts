import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Blueprint.md — Engineering & UI/UX Specification",
    short_name: "Blueprint.md",
    description:
      "Canonical Next.js App Router engineering standard, design token system, and interactive UI component playground.",
    start_url: "/",
    display: "standalone",
    background_color: "#000000",
    theme_color: "#000000",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
