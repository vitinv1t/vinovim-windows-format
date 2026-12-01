import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/manutencao", "/admin", "/entrar-admin"] }],
    sitemap: "https://vinovimwindows.vercel.app/sitemap.xml",
  };
}
