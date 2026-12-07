import type { Metadata } from "next";

// 테스트 화면은 몰입을 위해 글로벌 헤더·푸터를 숨긴다 (PRD 5.1). 하단에 축약 고지를 둔다.
export const metadata: Metadata = { title: "테스트", robots: { index: false } };

export default function TestLayout({ children }: { children: React.ReactNode }) {
  return <div id="main">{children}</div>;
}
