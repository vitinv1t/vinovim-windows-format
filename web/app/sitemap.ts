import type { MetadataRoute } from "next";

const BASE = "https://vinovimwindows.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const agora = new Date();
  return [
    { url: BASE, lastModified: agora, changeFrequency: "weekly", priority: 1 },
    { url: `${BASE}/ajuda`, lastModified: agora, changeFrequency: "monthly", priority: 0.7 },
  ];
}
