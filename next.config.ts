import type { NextConfig } from "next";

// GitHub Pages용 정적 빌드(scripts/build-static.ts)일 때만 켜진다. 기본 빌드(Vercel)는 영향 없음.
const isStatic = process.env.STATIC_EXPORT === "1";
const basePath = isStatic ? (process.env.PAGES_BASE_PATH ?? "").replace(/\/$/, "") : "";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // PGlite는 WASM 파일을 런타임에 읽으므로 번들링하지 않는다.
  serverExternalPackages: ["@electric-sql/pglite"],
  outputFileTracingIncludes: {
    "/api/og/[shareId]": ["./assets/fonts/**/*"],
  },
  poweredByHeader: false,
  ...(isStatic && {
    output: "export",
    basePath,
    trailingSlash: true,
    images: { unoptimized: true },
    env: { NEXT_PUBLIC_STATIC_EXPORT: "1", NEXT_PUBLIC_BASE_PATH: basePath },
  }),
};

export default nextConfig;
