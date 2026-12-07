import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/copy";

// 정적 export(GitHub Pages)에서도 생성되도록 빌드 시점에 고정한다.
export const dynamic = "force-static";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/test", "/result/"] }],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
