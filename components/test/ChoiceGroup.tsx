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
              "flex min-h-[72px] w-full items-center gap-3 rounded-card p-5 text-left text-choice font-medium transition-colors duration-50",
              isSelected
                ? "border-2 border-primary bg-primary-soft p-[19px]"
                : "border-[1.5px] border-line-strong bg-bg hover:bg-bg-subtle",
            )}
          >
            <span
              aria-hidden="true"
              className={cn(
                "grid size-7 shrink-0 place-items-center rounded-full text-label font-bold",
                isSelected ? "bg-primary text-white" : "bg-bg-subtle text-fg-muted",
              )}
            >
              {opt.key}
            </span>
            <span className="flex-1">{opt.label}</span>
            {isSelected && (
              <svg viewBox="0 0 20 20" className="size-5 shrink-0 text-primary" aria-hidden="true">
                <circle cx="10" cy="10" r="10" fill="currentColor" />
                <path d="M6 10.2l2.6 2.6L14 7.4" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
        );
      })}
    </div>
  );
}
