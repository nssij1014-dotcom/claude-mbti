"use client";
// 결과 내 유형 비율 (PRD F-11): 집계 API 실패 시 섹션만 숨긴다.

import Link from "next/link";
import type { TypeCode } from "@core/types";
import { formatRatio } from "@core/stats";
import { COPY } from "@/lib/copy";
import { IS_STATIC_EXPORT } from "@/lib/deploy";
import { useStats } from "@/lib/use-stats";

// 정적 배포에는 통계 API가 없다.
export function RatioCard(props: { code: TypeCode }) {
  return IS_STATIC_EXPORT ? null : <RatioCardInner {...props} />;
}

function RatioCardInner({ code }: { code: TypeCode }) {
  const state = useStats("all");
  if (state.status === "error") return null;

  return (
    <section aria-labelledby="ratio-title" className="border-y border-fg py-6">
      <h2 id="ratio-title" className="sr-only">내 유형 비율</h2>
      {state.status === "loading" ? (
        <div aria-hidden="true" className="flex flex-col gap-2">
          <div className="skeleton h-7 w-3/4" />
          <div className="skeleton h-4 w-1/3" />
        </div>
      ) : !state.data.minSampleMet ? (
        <p className="text-body">
          {COPY.statsCollecting} 참여자가 1,000명을 넘으면 비율을 보여 드릴게요.
        </p>
      ) : (
        (() => {
          const mine = state.data.types.find((t) => t.code === code);
          if (!mine) return null;
          return (
            <>
              <p className="text-h2 font-extrabold lg:text-h2-lg">
                전체 참여자 중 <span className="bg-accent px-1">{formatRatio(mine.ratio)}</span>가 {code}예요
              </p>
              <p className="mt-1 text-caption text-fg-muted">16개 유형 중 {mine.rank}위</p>
            </>
          );
        })()
      )}
      <Link href="/stats" className="ink-link mt-3 inline-flex h-11 items-center text-label font-bold">
        전체 유형 분포 보기 &gt;
      </Link>
    </section>
  );
}
