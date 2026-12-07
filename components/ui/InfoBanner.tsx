import type { ReactNode } from "react";
import { cn } from "./cn";

// 정보 배너 (PRD 5.2): 반경 12px, 배경 info-bg, 아이콘 20px + 텍스트 14px
export function InfoBanner({ children, className, tone = "info" }: { children: ReactNode; className?: string; tone?: "info" | "warn" }) {
  return (
    <div className={cn("flex items-start gap-2 rounded-xl px-4 py-3 text-label font-normal", tone === "info" ? "bg-info-bg text-fg" : "bg-warn-bg text-fg", className)}>
      <svg viewBox="0 0 20 20" className={cn("mt-0.5 size-5 shrink-0", tone === "info" ? "text-info" : "text-warn")} aria-hidden="true">
        <circle cx="10" cy="10" r="8.5" fill="none" stroke="currentColor" strokeWidth="1.5" />
        <path d="M10 9v5M10 6.2v.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      </svg>
      <div>{children}</div>
    </div>
  );
}
