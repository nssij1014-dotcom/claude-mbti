"use client";
// 선택지 카드 2개 (PRD F-02, S-02, 5.7).
// radiogroup 패턴: 화살표·Tab은 포커스만 이동하고 Space/Enter로 선택한다(선택 즉시 다음 문항으로 넘어가므로
// 화살표로 선택까지 하는 Radix RadioGroup 동작은 쓰지 않는다).

import { useRef, type KeyboardEvent } from "react";
import type { Answer } from "@core/types";
import type { Question } from "@core/schemas/content";
import { cn } from "@/components/ui/cn";

export function ChoiceGroup({
  question,
  selected,
  onSelect,
  labelledBy,
}: {
  question: Question;
  selected: Answer | null;
  onSelect: (choice: Answer) => void;
  labelledBy: string;
}) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const focusIndex = selected === "B" ? 1 : 0;

  function onKeyDown(e: KeyboardEvent<HTMLButtonElement>, i: number) {
    if (["ArrowDown", "ArrowRight", "ArrowUp", "ArrowLeft"].includes(e.key)) {
      e.preventDefault();
      refs.current[i === 0 ? 1 : 0]?.focus();
    }
  }

  return (
    <div role="radiogroup" aria-labelledby={labelledBy} className="flex flex-col gap-3">
      {question.options.map((opt, i) => {
        const isSelected = selected === opt.key;
        return (
          <button
            key={opt.key}
            ref={(el) => {
              refs.current[i] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            tabIndex={i === focusIndex ? 0 : -1}
            onClick={() => onSelect(opt.key)}
            onKeyDown={(e) => onKeyDown(e, i)}
            className={cn(
              "flex min-h-[80px] w-full items-center gap-4 rounded-card p-5 text-left text-choice font-semibold transition-colors duration-150",
              // 선택 상태는 색 + 체크 아이콘 + 굵은 테두리로 함께 표시한다 (PRD 5.7)
              isSelected
                ? "border-2 border-fg bg-accent p-[19px]"
                : "border-[1.5px] border-fg/30 bg-bg hover:border-fg hover:bg-bg-subtle",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "grid size-8 shrink-0 place-items-center rounded-full text-label font-black",
                isSelected ? "bg-fg text-accent" : "border-[1.5px] border-fg/30 text-fg",
              )}
            >
              {opt.key}
            </span>
            <span className="flex-1">{opt.label}</span>
            {isSelected && (
              <svg viewBox="0 0 20 20" className="size-6 shrink-0 text-fg" aria-hidden="true">
                <path d="M4.5 10.5l3.8 3.8L15.5 6.5" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        );
      })}
    </div>
  );
}
