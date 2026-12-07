import { COPY } from "@/lib/copy";

/** 모든 공개 페이지 푸터에 노출하는 비공식·상표 고지 (PRD 1.8) */
export function FooterDisclaimer() {
  return <p className="text-caption text-fg-muted">{COPY.footerDisclaimer}</p>;
}
