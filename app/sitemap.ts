import type { MetadataRoute } from "next";
import { TYPE_CODES } from "@core/types";
import { SITE_URL } from "@/lib/copy";
import { IS_STATIC_EXPORT } from "@/lib/deploy";

// 정적 export(GitHub Pages)에서도 생성되도록 빌드 시점에 고정한다.
export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["", "/types", ...(IS_STATIC_EXPORT ? [] : ["/stats"]), "/about", "/privacy"];
  return [
    ...pages.map((p) => ({ url: `${SITE_URL}${p}`, changeFrequency: "weekly" as const, priority: p === "" ? 1 : 0.6 })),
    ...TYPE_CODES.map((c) => ({ url: `${SITE_URL}/types/${c}`, changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
