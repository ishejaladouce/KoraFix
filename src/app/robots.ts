import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/contact";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/account", "/admin", "/api", "/dashboard", "/fundi$", "/orders", "/shop", "/welcome", "/application", "/no-access"],
    },
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
