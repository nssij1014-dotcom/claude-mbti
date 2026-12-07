"use client";
// 랜딩 참여 수 칩과 TOP 3 (PRD S-01). 통계 조회 실패 시 해당 영역만 숨기고 오류 문구는 노출하지 않는다.

import Link from "next/link";
import { useEffect, useState } from "react";
import { formatRatio } from "@core/stats";
import { COPY } from "@/lib/copy";
import { IS_STATIC_EXPORT } from "@/lib/deploy";
import { useStats } from "@/lib/use-stats";

function useCountUp(target: number) {
  const [n, setN] = useState(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return setN(target);
    const start = performance.now();
    let raf = 0;
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / 600);
      setN(Math.round(target * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target]);
  return n;
}

// 정적 배포에는 통계 API가 없으므로 참여 수·TOP3를 그리지 않는다.
export function ParticipantsChip() {
  return IS_STATIC_EXPORT ? null : <ParticipantsChipInner />;
}

function ParticipantsChipInner() {
  const state = useStats("all");
  if (state.status === "loading") return <span className="skeleton inline-block h-7 w-32 rounded-[14px]" aria-hidden="true" />;
  if (state.status === "error" || !state.data.minSampleMet) return null;
  return <Count total={state.data.total} />;
}

function Count({ total }: { total: number }) {
  const n = useCountUp(total);
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-[14px] bg-bg-subtle px-3 text-caption font-semibold">
      <svg viewBox="0 0 16 16" className="size-4 text-primary" aria-hidden="true"><circle cx="6" cy="5" r="2.5" fill="currentColor" /><circle cx="11" cy="6" r="2" fill="currentColor" opacity=".6" /><path d="M1.5 13c.5-2.5 2.3-4 4.5-4s4 1.5 4.5 4z" fill="currentColor" /></svg>
      <span aria-hidden="true">{n.toLocaleString("ko-KR")}명 참여</span>
      <span className="sr-only">{total.toLocaleString("ko-KR")}명 참여</span>
    </span>
  );
}

export function TopTypes(props: { nicknames: Record<string, string> }) {
  return IS_STATIC_EXPORT ? null : <TopTypesInner {...props} />;
}

function TopTypesInner({ nicknames }: { nicknames: Record<string, string> }) {
  const state = useStats("all");
  if (state.status === "error") return null;
  return (
    <section aria-labelledby="top3-title" className="container-result page-x mt-14">
      {state.status === "ok" && !state.data.minSampleMet ? (
        <p className="rounded-card bg-bg-subtle p-6 text-center text-body font-semibold">{COPY.emptyStats}</p>
      ) : (
        <>
          <h2 id="top3-title" className="text-h2 font-bold lg:text-h2-lg">지금 가장 많은 유형 TOP 3</h2>
          <ol className="mt-4 flex flex-col gap-2">
            {state.status === "loading"
              ? [0, 1, 2].map((i) => <li key={i} className="skeleton h-12 rounded-xl" aria-hidden="true" />)
              : state.data.types.slice(0, 3).map((t, i) => (
                  <li key={t.code}>
                    <Link href={`/types/${t.code}`} className="grid h-12 grid-cols-[20px_minmax(0,1fr)_72px_48px] items-center gap-3 rounded-xl px-3 hover:bg-bg-subtle">
                      <span className="text-label font-bold text-fg-muted">{i + 1}</span>
                      <span className="truncate text-label font-bold">
                        {t.code} <span className="font-normal text-fg-muted">{nicknames[t.code]}</span>
                      </span>
                      <span className="h-3 overflow-hidden rounded-full bg-track" aria-hidden="true">
                        <span className="block h-full rounded-full bg-primary" style={{ width: `${(t.ratio / state.data.types[0]!.ratio) * 100}%` }} />
                      </span>
                      <span className="text-right text-label">{formatRatio(t.ratio)}</span>
                    </Link>
                  </li>
                ))}
          </ol>
          <Link href="/stats" className="mt-2 inline-flex h-11 items-center text-label font-semibold text-primary hover:underline">전체 통계 보기 &gt;</Link>
        </>
      )}
    </section>
  );
}
