import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "pretendard/dist/web/variable/pretendardvariable-dynamic-subset.css";
import "./globals.css";
import { Toaster } from "@/components/ui/Toast";
import { PendingSubmitter } from "@/components/PendingSubmitter";
import { COPY, SITE_NAME, SITE_URL } from "@/lib/copy";

// <title> 맨 앞에 "MBTI"를 쓰지 않는다 (PRD 1.8 L-01)
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `${SITE_NAME} — 12문항 16가지 성격 유형 테스트`, template: `%s | ${SITE_NAME}` },
  description: `12개 질문, 3분이면 끝나는 16가지 성격 유형 테스트. 결과를 이미지로 저장하고 친구와 비교해 보세요. ${COPY.ogSuffix}`,
  openGraph: { siteName: SITE_NAME, locale: "ko_KR", type: "website" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#F6F5F0", // --color-bg (메타 태그라 CSS 변수를 쓸 수 없다)
};

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      <body className="antialiased">
        <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-[80] focus:rounded-lg focus:bg-bg focus:px-4 focus:py-2">
          본문으로 건너뛰기
        </a>
        {children}
        <Toaster />
        <PendingSubmitter />
        {GA_ID && (
          <>
            <Script src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} strategy="afterInteractive" />
            <Script id="ga" strategy="afterInteractive">
              {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}window.gtag=gtag;gtag('js',new Date());gtag('config','${GA_ID}');`}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}
