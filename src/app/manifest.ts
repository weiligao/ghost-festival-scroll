import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "The Ghost Festival Scroll",
    short_name: "Ghost Festival",
    start_url: "/",
    display: "fullscreen",
    orientation: "any",
    background_color: "#1d1511",
    theme_color: "#1d1511",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
