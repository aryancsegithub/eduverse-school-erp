import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "EDUVERSE — School ERP, LMS & Smart Learning Ecosystem",
    short_name: "EDUVERSE",
    description:
      "Unified School ERP, Smart Classroom, Tutor, Kids Studio, and Virtual Science Labs.",
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff",
    theme_color: "#1769E8",
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
