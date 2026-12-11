import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Wonderxchange FC",
    short_name: "WXFC",
    description: "Wonderxchange FC football management",
    start_url: "/sessions",
    display: "standalone",
    background_color: "#7e1534",
    theme_color: "#7e1534",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
