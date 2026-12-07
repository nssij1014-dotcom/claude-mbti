// 유형 상세 OG 이미지 1200x630 (PRD F-14 AC1)
import { TYPE_CODES, isTypeCode } from "@core/types";
import { getTypeProfile } from "@/lib/content";
import { renderResultImage } from "@/lib/server/og-render";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "유형 소개 카드";

export function generateStaticParams() {
  return TYPE_CODES.map((code) => ({ code }));
}

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const c = isTypeCode(code) ? code : "INTJ";
  return renderResultImage({ profile: getTypeProfile(c), scores: null, format: "og" });
}
