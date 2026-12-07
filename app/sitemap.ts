import type { MetadataRoute } from "next";
import { TYPE_CODES } from "@core/types";
import { SITE_URL } from "@/lib/copy";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/types", "/stats", "/about", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...TYPE_CODES.map((c) => ({ url: `${SITE_URL}/types/${c}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
