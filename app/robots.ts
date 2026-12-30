import type { MetadataRoute } from "next";
import { site } from "@/lib/site";
// Sample data should not reach search engines: indexing opens when `demo` is turned off in lib/site.ts.
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots { return site.demo ? { rules: { userAgent: "*", disallow: "/" } } : { rules: { userAgent: "*", allow: "/", disallow: ["/book", "/trips"] }, sitemap: site.url + "/sitemap.xml" }; }
