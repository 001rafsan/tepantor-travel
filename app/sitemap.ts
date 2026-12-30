import type { MetadataRoute } from "next";
import { holidays } from "@/lib/holidays";
import { hotels } from "@/lib/hotels";
import { site } from "@/lib/site";
import { visas } from "@/lib/visas";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/flights", "/hotels", "/holidays", "/visa", "/shop", "/gift-card", "/deals", "/medical", "/support", ...hotels.map((h) => "/hotels/" + h.slug), ...holidays.map((h) => "/holidays/" + h.slug), ...visas.map((v) => "/visa/" + v.slug)].map((p) => ({ url: site.url + p }));
}
