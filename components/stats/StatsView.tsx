"use client";
// 유형 분포 통계 (PRD F-12, S-07): 전체/최근 7일 탭, 비율순·유형순 정렬, 지표별 분포, 표 대체 콘텐츠

import * as Tabs from "@radix-ui/react-tabs";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { StatsPeriod } from "@core/api-constants";
import type { StatsResponse } from "@core/schemas/api";
import { MIN_SAMPLE, formatRatio } from "@core/stats";
import { AXIS_POLES, type TypeCode, type TypeGroup } from "@core/types";
import { Button, ButtonLink } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { trackOnce } from "@/lib/analytics";
import { getLastResult } from "@/lib/client-state";
import { EVENTS } from "@/lib/constants";
import { COPY } from "@/lib/copy";
import { useStats } from "@/lib/use-stats";

type TypeMeta = Record<string, { nickname: string; group: TypeGroup; primary: string; soft: string }>;

function formatUpdated(iso: string | null) {
  if (!iso) return "";
  const d = new Date(iso);
  const kst = (o: Intl.DateTimeFormatOptions, x: Date = d) => new Intl.DateTimeFormat("ko-KR", { timeZone: "Asia/Seoul", ...o }).format(x);
  const dayOpts: Intl.DateTimeFormatOptions = { year: "numeric", month: "2-digit", day: "2-digit" };
  const today = kst(dayOpts) === kst(dayOpts, new Date());
  const time = kst({ hour: "2-digit", minute: "2-digit", hour12: false });
  return `${today ? "오늘" : kst({ month: "long", day: "numeric" })} ${time} 기준`;
}

export function StatsView({ meta }: { meta: TypeMeta }) {
  const [period, setPeriod] = useState<StatsPeriod>("all");
  const [sort, setSort] = useState<"ratio" | "code">("ratio");
  const [reload, setReload] = useState(0);
  const [myType, setMyType] = useState<TypeCode | null>(null);
  const state = useStats(period, reload);

  useEffect(() => {
    trackOnce("stats_view", EVENTS.statsView);
    setMyType(getLastResult()?.typeCode ?? null);
  }, []);

  return (
    <div className="container-wide page-x pt-8 lg:pt-12">
      <h1 className="text-h1 font-bold lg:text-h1-lg">유형 분포 통계</h1>
      {state.status === "ok" && state.data.minSampleMet && (
        <>
          <p className="mt-2 text-body">
            지금까지 <strong className="text-primary">{state.data.total.toLocaleString("ko-KR")}명</strong>이 참여했어요
            {period === "7d" && " (최근 7일)"}
          </p>
          <p className="text-caption text-fg-muted">업데이트: {formatUpdated(state.data.updatedAt)}</p>
        </>
      )}

      <Tabs.Root value={period} onValueChange={(v) => setPeriod(v as StatsPeriod)} className="mt-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Tabs.List aria-label="집계 기간" className="inline-grid grid-cols-2 rounded-btn bg-bg-subtle p-1">
            {([["all", "전체 누적"], ["7d", "최근 7일"]] as const).map(([v, l]) => (
              <Tabs.Trigger key={v} value={v} className="h-10 rounded-[10px] px-4 text-label font-semibold text-fg-muted data-[state=active]:bg-bg data-[state=active]:text-fg data-[state=active]:shadow-sm">
                {l}
              </Tabs.Trigger>
            ))}
          </Tabs.List>
          <label className="flex items-center gap-2 text-label">
            정렬
            <select value={sort} onChange={(e) => setSort(e.target.value as "ratio" | "code")} className="h-10 rounded-[10px] border-[1.5px] border-line-strong bg-bg px-3 text-label">
              <option value="ratio">비율순</option>
              <option value="code">유형순</option>
            </select>
          </label>
        </div>
        {(["all", "7d"] as const).map((p) => (
          <Tabs.Content key={p} value={p} className="mt-6 outline-none">
            {p === period && <Body state={state} period={p} sort={sort} meta={meta} myType={myType} onRetry={() => setReload((n) => n + 1)} />}
          </Tabs.Content>
        ))}
      </Tabs.Root>

      <p className="mt-8 text-caption text-fg-muted">※ 이 서비스 참여자 기준 통계이며 실제 인구 분포를 대표하지 않아요.</p>
      {!myType && <ButtonLink href="/test" className="mt-6">나도 테스트하기</ButtonLink>}
    </div>
  );
}

function Body({ state, period, sort, meta, myType, onRetry }: {
  state: ReturnType<typeof useStats>; period: StatsPeriod; sort: "ratio" | "code"; meta: TypeMeta; myType: TypeCode | null; onRetry: () => void;
}) {
  if (state.status === "loading") {
    return (
      <div aria-hidden="true" className="flex flex-col gap-6">
        {Array.from({ length: 16 }, (_, i) => <div key={i} className="skeleton h-4 rounded" style={{ width: `${90 - i * 4}%` }} />)}
      </div>
    );
  }
  if (state.status === "error") {
    return (
      <div className="flex flex-col items-center gap-4 rounded-card bg-bg-subtle p-8 text-center">
        <p className="text-body">{COPY.statsError}</p>
        <Button variant="secondary" onClick={onRetry}>다시 시도</Button>
      </div>
    );
  }
  const data = state.data;
  if (!data.minSampleMet) {
    const min = MIN_SAMPLE[period];
    return (
      <div className="flex flex-col items-center gap-3 rounded-card bg-bg-subtle p-8 text-center">
        <svg viewBox="0 0 64 64" className="size-16 text-primary" aria-hidden="true"><rect x="8" y="34" width="10" height="22" rx="3" fill="currentColor" opacity=".35" /><rect x="27" y="22" width="10" height="34" rx="3" fill="currentColor" opacity=".6" /><rect x="46" y="10" width="10" height="46" rx="3" fill="currentColor" /></svg>
        <p className="text-body font-semibold">{COPY.statsCollecting}</p>
        <p className="text-body text-fg-muted">
          참여자가 {min.toLocaleString("ko-KR")}명이 되면 분포를 공개할게요. (현재 {data.total.toLocaleString("ko-KR")}명)
        </p>
        <ButtonLink href="/test" variant="secondary" className="mt-2">테스트 하러 가기</ButtonLink>
      </div>
    );
  }
  return <Distribution data={data} sort={sort} meta={meta} myType={myType} />;
}

function Distribution({ data, sort, meta, myType }: { data: StatsResponse; sort: "ratio" | "code"; meta: TypeMeta; myType: TypeCode | null }) {
  const [showTable, setShowTable] = useState(false);
  const rows = [...data.types].sort((a, b) => (sort === "ratio" ? a.rank - b.rank : a.code.localeCompare(b.code)));
  const max = Math.max(...data.types.map((t) => t.ratio), 1);
  const axisTotal = (a: { first: number; second: number }) => Math.max(1, a.first + a.second);

  return (
    <div className="lg:grid lg:grid-cols-[minmax(0,600px)_320px] lg:gap-10">
      <section aria-labelledby="dist-title">
        <h2 id="dist-title" className="sr-only">16유형 분포</h2>
        {/* 시각용 차트. 같은 데이터를 아래 표로 제공한다(스크린리더는 표를 읽는다). */}
        <ul aria-hidden="true" className="flex flex-col">
          {rows.map((t) => {
            const m = meta[t.code]!;
            const mine = t.code === myType;
            return (
              <li key={t.code}>
                <Link
                  href={`/types/${t.code}`}
                  tabIndex={-1}
                  title={`${t.code} · ${t.count.toLocaleString("ko-KR")}명 · ${formatRatio(t.ratio)}`}
                  className={cn("grid h-10 grid-cols-[48px_1fr_56px_72px] items-center gap-3 rounded-lg px-2 hover:bg-bg-subtle", mine && "bg-primary-soft")}
                >
                  <span className="text-label font-bold">{t.code}</span>
                  <span className="h-4 overflow-hidden rounded-full bg-track">
                    <span className="block h-full rounded-full" style={{ width: `${(t.ratio / max) * 100}%`, background: m.primary }} />
                  </span>
                  <span className="text-right text-label">{formatRatio(t.ratio)}</span>
                  <span>{mine && <span className="inline-flex h-6 items-center rounded-xl bg-primary px-2 text-caption font-semibold text-white">내 유형</span>}</span>
                </Link>
              </li>
            );
          })}
        </ul>
        <nav aria-label="유형별 상세" className="sr-only">
          {rows.map((t) => <Link key={t.code} href={`/types/${t.code}`}>{t.code} 상세 보기</Link>)}
        </nav>

        <button
          type="button"
          aria-expanded={showTable}
          aria-controls="stats-table"
          onClick={() => setShowTable((v) => !v)}
          className="mt-4 inline-flex h-11 items-center gap-1 text-label font-semibold text-primary"
        >
          표로 보기 <span aria-hidden="true">{showTable ? "▲" : "▼"}</span>
        </button>
        <div id="stats-table" className={showTable ? "mt-2 overflow-x-auto" : "sr-only"}>
          <table className="w-full text-left text-label">
            <caption className="sr-only">유형별 참여자 수와 비율</caption>
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="py-2">순위</th>
                <th scope="col">유형</th>
                <th scope="col" className="text-right">참여자</th>
                <th scope="col" className="text-right">비율</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((t) => (
                <tr key={t.code} className="border-b border-line/60">
                  <td className="py-2">{t.rank}</td>
                  <th scope="row" className="font-semibold">
                    {t.code} {meta[t.code]!.nickname}
                    {t.code === myType && " (내 유형)"}
                  </th>
                  <td className="text-right">{t.count.toLocaleString("ko-KR")}명</td>
                  <td className="text-right">{formatRatio(t.ratio)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="axis-dist-title" className="mt-10 lg:mt-0">
        <h2 id="axis-dist-title" className="text-h2 font-bold lg:text-h2-lg">지표별 분포</h2>
        <ul className="mt-4 flex flex-col gap-5">
          {data.axes.map((a) => {
            const [p1, p2] = AXIS_POLES[a.axis];
            const r1 = (a.first / axisTotal(a)) * 100;
            return (
              <li key={a.axis}>
                <p className="flex justify-between text-label">
                  <span><strong>{p1}</strong> {r1.toFixed(1)}%</span>
                  <span>{(100 - r1).toFixed(1)}% <strong>{p2}</strong></span>
                </p>
                <div className="mt-1 flex h-3 overflow-hidden rounded-full bg-track" aria-hidden="true">
                  <span className="h-full bg-primary" style={{ width: `${r1}%` }} />
                  <span className="h-full flex-1 bg-primary-muted" />
                </div>
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
