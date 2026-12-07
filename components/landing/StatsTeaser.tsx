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
  if (state.status === "loading") return <span className="skeleton inline-block h-7 w-32 rounded-full" aria-hidden="true" />;
  if (state.status === "error" || !state.data.minSampleMet) return null;
  return <Count total={state.data.total} />;
}

function Count({ total }: { total: number }) {
  const n = useCountUp(total);
  return (
    <span className="inline-flex h-7 items-center gap-1 rounded-full bg-accent px-3 text-caption font-bold">
      <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><circle cx="6" cy="5" r="2.5" fill="currentColor" /><circle cx="11" cy="6" r="2" fill="currentColor" opacity=".6" /><path d="M1.5 13c.5-2.5 2.3-4 4.5-4s4 1.5 4.5 4z" fill="currentColor" /></svg>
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
    <section aria-labelledby="top3-title" className="container-wide page-x mt-28 lg:mt-40">
      {state.status === "ok" && !state.data.minSampleMet ? (
        <p className="border-y border-fg py-10 text-h2 font-extrabold lg:text-h2-lg">{COPY.emptyStats}</p>
      ) : (
        <>
          <h2 id="top3-title" className="text-h2 font-extrabold lg:text-h2-lg">지금 가장 많은 유형 TOP 3</h2>
          <ol className="mt-8 flex flex-col border-t border-fg">
            {state.status === "loading"
              ? [0, 1, 2].map((i) => <li key={i} className="skeleton my-2 h-14" aria-hidden="true" />)
              : state.data.types.slice(0, 3).map((t, i) => (
                  <li key={t.code} className="border-b border-line">
                    <Link href={`/types/${t.code}`} className="grid min-h-[72px] grid-cols-[24px_minmax(0,1.6fr)_minmax(0,1fr)_52px] items-center gap-3 md:grid-cols-[40px_minmax(0,1fr)_minmax(0,1fr)_64px] md:gap-4 transition-colors hover:bg-accent">
                      <span className="text-h2 font-black">{i + 1}</span>
                      <span className="truncate text-h3 font-extrabold lg:text-h3-lg">
                        {t.code} <span className="font-normal text-fg-muted">{nicknames[t.code]}</span>
                      </span>
                      <span className="h-2 bg-track" aria-hidden="true">
                        <span className="block h-full bg-fg" style={{ width: `${(t.ratio / state.data.types[0]!.ratio) * 100}%` }} />
                      </span>
                      <span className="text-right text-label font-bold">{formatRatio(t.ratio)}</span>
                    </Link>
                  </li>
                ))}
          </ol>
          <Link href="/stats" className="ink-link mt-4 inline-flex h-11 items-center text-label font-bold">전체 통계 보기 &gt;</Link>
        </>
      )}
    </section>
  );
}
