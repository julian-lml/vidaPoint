import type { MetadataRoute } from "next";
import { origin } from "./site-origin";
export default function sitemap(): MetadataRoute.Sitemap {
  return ["/", "/request"].map(path=>({url: origin+path}));
}
