import type { MetadataRoute } from "next";
import { defaultDescription, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: "RAHZAR",
    description: defaultDescription,
    start_url: "/",
    display: "standalone",
    background_color: "#fff8f0",
    theme_color: "#1a1410",
    lang: "en-PK",
    categories: ["shopping", "lifestyle"],
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any",
      },
    ],
  };
}