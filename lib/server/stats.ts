import "server-only";
// 통계 집계·조회 (PRD F-12, 7.3). 요청마다 COUNT 하지 않고 5분 주기 스냅샷을 읽는다.
// Cron이 없는 로컬 환경을 위해 스냅샷이 5분보다 오래되면 조회 시 한 번 갱신한다.

import { and, eq, gte, isNull, lt, isNotNull, sql } from "drizzle-orm";
import { MIN_SAMPLE, computeTypeRatios } from "@core/stats";
import type { StatsPeriod, StatsResponse } from "@core/schemas/api";
import { AXES, AXIS_POLES, TYPE_CODES, type Axis, type TypeCode } from "@core/types";
import { axisStats, testResults, typeStats } from "@/db/schema";
import { getDb } from "./db";

const STALE_MS = 5 * 60_000;
const PERIODS: StatsPeriod[] = ["all", "7d"];
let inflight: Promise<void> | null = null;

export async function aggregateStats(now = new Date()): Promise<void> {
  const db = await getDb();
  for (const period of PERIODS) {
    const conds = [eq(testResults.counted, true), isNull(testResults.deletedAt)];
    if (period === "7d") conds.push(gte(testResults.createdAt, new Date(now.getTime() - 7 * 86400_000)));
    const rows = await db
      .select({ code: testResults.typeCode, n: sql<number>`count(*)::int` })
      .from(testResults)
      .where(and(...conds))
      .groupBy(testResults.typeCode);

    const counts = rows.filter((r) => (TYPE_CODES as readonly string[]).includes(r.code)).map((r) => ({ code: r.code as TypeCode, count: r.n }));
    const ratios = computeTypeRatios(counts);

    await db.transaction(async (tx) => {
      await tx.delete(typeStats).where(eq(typeStats.period, period));
      await tx.insert(typeStats).values(ratios.map((r) => ({ period, typeCode: r.code, count: r.count, ratio: r.ratio, rank: r.rank, updatedAt: now })));
      await tx.delete(axisStats).where(eq(axisStats.period, period));
      await tx.insert(axisStats).values(
        AXES.map((axis) => {
          const first = AXIS_POLES[axis][0];
          const idx = AXES.indexOf(axis);
          const firstCount = ratios.filter((r) => r.code[idx] === first).reduce((s, r) => s + r.count, 0);
          const total = ratios.reduce((s, r) => s + r.count, 0);
          return { period, axis, firstPoleCount: firstCount, secondPoleCount: total - firstCount, updatedAt: now };
        }),
      );
    });
  }

  // 해시 IP는 24시간만 보관 (PRD A-10)
  await db
    .update(testResults)
    .set({ ipHash: null })
    .where(and(isNotNull(testResults.ipHash), lt(testResults.createdAt, new Date(now.getTime() - 24 * 3600_000))));
}

async function ensureFresh() {
  const db = await getDb();
  const [row] = await db.select({ updatedAt: typeStats.updatedAt }).from(typeStats).where(eq(typeStats.period, "all")).limit(1);
  if (row && Date.now() - row.updatedAt.getTime() < STALE_MS) return;
  inflight ??= aggregateStats().finally(() => {
    inflight = null;
  });
  await inflight;
}

export async function getStats(period: StatsPeriod): Promise<StatsResponse> {
  await ensureFresh();
  const db = await getDb();
  const types = await db.select().from(typeStats).where(eq(typeStats.period, period));
  const axes = await db.select().from(axisStats).where(eq(axisStats.period, period));
  const total = types.reduce((s, t) => s + t.count, 0);
  const minSampleMet = total >= MIN_SAMPLE[period];
  const updatedAt = types[0]?.updatedAt.toISOString() ?? null;

  return {
    period,
    total,
    updatedAt,
    minSampleMet,
    // 최소 표본 미달이면 분포를 공개하지 않는다
    types: minSampleMet
      ? types
          .map((t) => ({ code: t.typeCode as TypeCode, count: t.count, ratio: Number(t.ratio), rank: t.rank }))
          .sort((a, b) => a.rank - b.rank)
      : [],
    axes: minSampleMet
      ? AXES.map((axis: Axis) => {
          const a = axes.find((x) => x.axis === axis);
          return { axis, first: a?.firstPoleCount ?? 0, second: a?.secondPoleCount ?? 0 };
        })
      : [],
  };
}
