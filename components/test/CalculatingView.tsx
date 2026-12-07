"use client";
// 결과 계산 중 (PRD S-03): 4개 지표가 300ms 간격으로 순차 체크. 회전 스피너 없이 지표 목록이 차례로 채워진다.

import { useEffect, useState } from "react";
import { AXES } from "@core/types";
import { cn } from "@/components/ui/cn";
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
      <div className="flex flex-1 flex-col justify-center pb-24">
        <h1 className="text-h1 font-extrabold lg:text-h1-lg">{COPY.calculating}</h1>
        <p className="sr-only" aria-live="polite">결과를 계산하고 있어요</p>
        <ul className="mt-10 flex flex-col border-t border-fg" aria-hidden="true">
          {AXES.map((axis, i) => (
            <li key={axis} className="flex h-14 items-center gap-4 border-b border-line text-body">
              <span className={cn("grid size-6 place-items-center rounded-full text-caption font-black transition-colors duration-200", i < done ? "bg-fg text-accent" : "border-[1.5px] border-fg/30 text-transparent")}>✓</span>
              <span className={cn("flex-1 font-bold transition-colors duration-200", i >= done && "text-fg-muted")}>{AXIS_NAMES[axis]!.name}</span>
              <span className="text-label text-fg-muted">{axis[0]} / {axis[1]}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
