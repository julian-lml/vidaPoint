import type { MetadataRoute } from "next";
import { origin } from "./site-origin";
export default function robots(): MetadataRoute.Robots {
  return {rules:{userAgent:"*",allow:"/",disallow:"/api/"},sitemap:origin+"/sitemap.xml"};
}
