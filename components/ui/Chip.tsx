import type { ReactNode } from "react";
import { cn } from "./cn";

// 칩/배지 (PRD 5.2): 높이 28px, 13px. 에디토리얼 톤: 중립 = 잉크 선, 강조 = 옐로우 면
export function Chip({ children, className, tone = "neutral" }: { children: ReactNode; className?: string; tone?: "neutral" | "primary" }) {
  const tones = {
    neutral: "border border-fg/25 text-fg",
    primary: "bg-accent text-fg",
  };
  return <span className={cn("inline-flex h-7 items-center gap-1 rounded-full px-3 text-caption font-bold", tones[tone], className)}>{children}</span>;
}
