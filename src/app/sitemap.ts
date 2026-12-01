import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: site.url, changeFrequency: "monthly", priority: 1 },
    { url: `${site.url}/contact`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${site.url}/comment-ce-site-est-construit`, changeFrequency: "monthly", priority: 0.5 },
  ];
}
