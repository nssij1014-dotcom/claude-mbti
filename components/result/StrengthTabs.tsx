"use client";
// 모바일 강점|약점 탭 (PRD S-04): role="tablist", 스와이프 없이 탭 클릭만

import * as Tabs from "@radix-ui/react-tabs";
import { List } from "./List";

export function StrengthTabs({ strengths, weaknesses }: { strengths: readonly string[]; weaknesses: readonly string[] }) {
  return (
    <Tabs.Root defaultValue="s">
      <Tabs.List aria-label="강점과 약점" className="grid grid-cols-2 border-b border-line">
        {[["s", "강점"], ["w", "약점"]].map(([v, l]) => (
          <Tabs.Trigger
            key={v}
            value={v!}
            className="-mb-px h-12 border-b-2 border-transparent text-body font-bold text-fg-muted transition-colors hover:text-fg data-[state=active]:border-fg data-[state=active]:text-fg"
          >
            {l}
          </Tabs.Trigger>
        ))}
      </Tabs.List>
      <Tabs.Content value="s" className="mt-5"><List items={strengths} /></Tabs.Content>
      <Tabs.Content value="w" className="mt-5"><List items={weaknesses} /></Tabs.Content>
    </Tabs.Root>
  );
}
