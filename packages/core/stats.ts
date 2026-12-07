// 통계 계산 순수 함수 (PRD F-12, 7.3).

import { TYPE_CODES, type TypeCode } from "./types";

/** 전체 1,000건, 최근 7일 300건 미만이면 분포를 공개하지 않는다 (PRD 5.3 S-07). */
export const MIN_SAMPLE = { all: 1000, "7d": 300 } as const;

export type TypeCount = { code: TypeCode; count: number };
export type TypeRatio = { code: TypeCode; count: number; ratio: number; rank: number };

/**
 * 16유형 비율(소수 둘째 자리)과 순위를 계산한다.
 * 반올림 후 합계가 100.00이 아니면 차이를 최대 비율 항목에 가감한다.
 */
export function computeTypeRatios(counts: readonly TypeCount[]): TypeRatio[] {
  const byCode = new Map(counts.map((c) => [c.code, c.count]));
  const rows = TYPE_CODES.map((code) => ({ code, count: byCode.get(code) ?? 0 }));
  const total = rows.reduce((s, r) => s + r.count, 0);

  const withRatio = rows.map((r) => ({
    ...r,
    ratio: total === 0 ? 0 : Math.round((r.count / total) * 10000) / 100,
  }));

  if (total > 0) {
    const sumCents = withRatio.reduce((s, r) => s + Math.round(r.ratio * 100), 0);
    const diffCents = 10000 - sumCents;
    if (diffCents !== 0) {
      const max = withRatio.reduce((m, r) => (r.ratio > m.ratio ? r : m));
      max.ratio = (Math.round(max.ratio * 100) + diffCents) / 100;
    }
  }

  const sorted = [...withRatio].sort((a, b) => b.count - a.count || a.code.localeCompare(b.code));
  const rankOf = new Map(sorted.map((r, i) => [r.code, i + 1]));
  return withRatio.map((r) => ({ ...r, rank: rankOf.get(r.code) ?? 16 }));
}

/** 표시용: 소수점 첫째 자리 (PRD F-11 AC1). */
export function formatRatio(ratio: number) {
  return `${ratio.toFixed(1)}%`;
}
