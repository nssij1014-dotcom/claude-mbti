"use client";
// 결과 계산 중 (PRD S-03): 4개 지표가 300ms 간격으로 순차 체크

import { useEffect, useState } from "react";
import { AXES } from "@core/types";
import { AXIS_NAMES, COPY } from "@/lib/copy";
import { ProgressBar } from "./ProgressBar";

export function CalculatingView() {
  const [done, setDone] = useState(0);
  useEffect(() => {
    const timers = AXES.map((_, i) => setTimeout(() => setDone(i + 1), 300 * (i + 1)));
    return () => timers.forEach(clearTimeout);
  }, []);

  return (
    <div className="container-test page-x flex min-h-dvh flex-col pt-4">
      <ProgressBar answered={12} />
      <div className="flex flex-1 flex-col items-center justify-center gap-6 pb-24">
        <svg viewBox="0 0 120 120" className="size-[120px]" aria-hidden="true">
          <circle cx="60" cy="60" r="48" fill="none" className="stroke-primary-soft" strokeWidth="10" />
          <circle cx="60" cy="60" r="48" fill="none" className="stroke-primary origin-center animate-spin" strokeWidth="10" strokeDasharray="80 222" strokeLinecap="round" style={{ animationDuration: "1.2s" }} />
        </svg>
        <h1 className="text-h2 font-bold lg:text-h2-lg">{COPY.calculating}</h1>
        <p className="sr-only" aria-live="polite">결과를 계산하고 있어요</p>
        <ul className="flex flex-col gap-3" aria-hidden="true">
          {AXES.map((axis, i) => (
            <li key={axis} className="flex items-center gap-3 text-body">
              <span className={i < done ? "text-primary" : "text-line-strong"}>{i < done ? "✓" : "○"}</span>
              <span className="w-24">{AXIS_NAMES[axis]!.name}</span>
              <span className="text-fg-muted">({axis[0]} / {axis[1]})</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
