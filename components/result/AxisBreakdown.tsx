"use client";
// 지표별 판정 근거 (PRD F-06, 3.1): 막대 + 응답 수 + 강도. 뷰포트 진입 시 0 → 값으로 500ms(1회).

import { useEffect, useRef, useState } from "react";
import { axesFromScores, type Scores } from "@core/judge";
import { AXIS_NAMES, COPY } from "@/lib/copy";
import { cn } from "@/components/ui/cn";

export function AxisBreakdown({ scores, compact }: { scores: Scores; compact?: boolean }) {
  const axes = axesFromScores(scores);
  const ref = useRef<HTMLDivElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(([e]) => {
      if (e?.isIntersecting) {
        setShown(true);
        io.disconnect();
      }
    }, { threshold: 0.3 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section aria-labelledby="axis-title" className="border-t border-fg pt-6">
      <h2 id="axis-title" className={cn("font-extrabold", compact ? "text-h3" : "text-h2 lg:text-h2-lg")}>이렇게 판정됐어요</h2>
      <div ref={ref} className="mt-6 flex flex-col gap-6">
        {axes.map((a) => {
          const names = AXIS_NAMES[a.axis]!;
          const winScore = Math.max(a.firstScore, a.secondScore);
          const firstWins = a.winner === a.first;
          const pct = Math.round((winScore / 3) * 100);
          const label = a.strength === "clear" ? "뚜렷함" : "약간";
          return (
            <div key={a.axis} className="grid grid-cols-[56px_1fr_56px] items-center gap-x-3 gap-y-1.5">
              <span className={cn("text-label", firstWins ? "font-black" : "text-fg-muted")} aria-hidden="true">
                {names.first} {a.first}
              </span>
              <div className={cn("flex h-2 overflow-hidden bg-track", !firstWins && "justify-end")} aria-hidden="true">
                <div className="h-full bg-fg transition-[width] duration-700 ease-out" style={{ width: shown ? `${pct}%` : "0%" }} />
              </div>
              <span className={cn("text-right text-label", !firstWins ? "font-black" : "text-fg-muted")} aria-hidden="true">
                {a.second} {names.second}
              </span>
              <p className="col-span-3 text-caption text-fg-muted">
                <span className="sr-only">{names.name}: </span>
                <strong className="font-bold text-fg">{a.winner} {winScore}/3</strong> {label}
                <span aria-hidden="true"> · {a.first} {a.firstScore} : {a.second} {a.secondScore}</span>
                <span className="sr-only">, {a.winner} 쪽 {winScore}/3, {label}</span>
              </p>
            </div>
          );
        })}
      </div>
      {axes.some((a) => a.strength === "slight") && <p className="mt-5 text-caption text-fg-muted">{COPY.slightNote}</p>}
    </section>
  );
}
