import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/contact";
import { getServices } from "@/lib/queries/services";

const pages = ["", "/services", "/quote", "/materials", "/fundis", "/signup", "/join", "/partners", "/demo", "/help", "/contact", "/privacy", "/terms"];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const services = await getServices();
  return [...pages, ...services.map((service) => `/services/${service.slug}`)].map((path) => ({
    url: `${SITE_URL}${path}`,
  }));
}
