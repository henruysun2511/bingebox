import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  if (!base) return [];
  return ["", "/aboutUs", "/actor", "/blog", "/price", "/showtime/cinema", "/showtime/movie"].map((path) => ({ url: `${base}${path}` }));
}
