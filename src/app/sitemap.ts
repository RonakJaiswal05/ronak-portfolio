import type { MetadataRoute } from "next";
import { portfolio } from "@/content/portfolio";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = portfolio.profile.siteUrl;
  return [
    { url: base, changeFrequency: "monthly", priority: 1 },
    { url: `${base}/?view=classic`, changeFrequency: "monthly", priority: 0.8 },
    { url: `${base}/resume.html`, changeFrequency: "yearly", priority: 0.5 },
  ];
}
