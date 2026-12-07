"use client";
// 16유형 목록 (PRD S-08): 그룹 필터 칩, 모바일 2열 / 태블릿 3열 / 데스크톱 4열, 내 유형 배지

import { useEffect, useState } from "react";
import type { TypeProfile } from "@core/schemas/content";
import { TYPE_GROUPS, type TypeCode, type TypeGroup } from "@core/types";
import { cn } from "@/components/ui/cn";
import { getLastResult } from "@/lib/client-state";
import { GROUP_LABELS } from "@/lib/groups";
import { TypeMiniCard } from "./TypeMiniCard";

export function TypeGrid({ types }: { types: TypeProfile[] }) {
  const [group, setGroup] = useState<TypeGroup | "all">("all");
  const [mine, setMine] = useState<TypeCode | null>(null);
  useEffect(() => setMine(getLastResult()?.typeCode ?? null), []);

  const filters: [TypeGroup | "all", string][] = [["all", "전체"], ...TYPE_GROUPS.map((g) => [g, GROUP_LABELS[g].short] as [TypeGroup, string])];
  const shown = group === "all" ? types : types.filter((t) => t.group === group);

  return (
    <>
      <div role="group" aria-label="그룹 필터" className="mt-8 flex flex-wrap gap-2">
        {filters.map(([g, label]) => (
          <button
            key={g}
            type="button"
            aria-pressed={group === g}
            onClick={() => setGroup(g)}
            className={cn(
              "h-10 rounded-full border-[1.5px] px-5 text-label font-bold transition-colors",
              group === g ? "border-fg bg-fg text-bg" : "border-fg/25 text-fg hover:border-fg",
            )}
          >
            {label}
          </button>
        ))}
      </div>
      <p className="sr-only" aria-live="polite">{shown.length}개 유형</p>
      <ul className="mt-10 grid grid-cols-2 border-l border-t border-line md:grid-cols-3 lg:grid-cols-4">
        {shown.map((t) => (
          <li key={t.code} className="border-b border-r border-line">
            <TypeMiniCard
              profile={t}
              badge={t.code === mine ? <span className="absolute right-3 top-3 rounded-full bg-fg px-2.5 py-0.5 text-caption font-bold text-bg">내 유형</span> : undefined}
            />
          </li>
        ))}
      </ul>
    </>
  );
}
