import type { ReactNode } from "react";
import { cn } from "./cn";

// 칩/배지 (PRD 5.2): 높이 28px, 패딩 0 12px, 반경 14px, 13px
export function Chip({ children, className, tone = "neutral" }: { children: ReactNode; className?: string; tone?: "neutral" | "primary" | "onTheme" }) {
  const tones = {
    neutral: "bg-bg-subtle text-fg",
    primary: "bg-primary text-white",
    onTheme: "bg-white/20 text-[var(--theme-on)]",
  };
  return <span className={cn("inline-flex h-7 items-center gap-1 rounded-[14px] px-3 text-caption font-semibold", tones[tone], className)}>{children}</span>;
}
