// GET /api/stats?period=all|7d — 유형·지표 분포 (PRD F-12)

import { NextResponse } from "next/server";
import { STATS_PERIODS, type StatsPeriod } from "@core/schemas/api";
import { apiError } from "@/lib/server/api";
import { getStats } from "@/lib/server/stats";
import { reportServerError } from "@/lib/server/monitoring";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const raw = new URL(req.url).searchParams.get("period") ?? "all";
  const period: StatsPeriod = (STATS_PERIODS as readonly string[]).includes(raw) ? (raw as StatsPeriod) : "all";
  try {
    const stats = await getStats(period);
    return NextResponse.json(stats, { headers: { "Cache-Control": "public, s-maxage=300, stale-while-revalidate=60" } });
  } catch (e) {
    reportServerError("stats.get", e);
    return apiError(500, "INTERNAL", "통계를 불러오지 못했어요.");
  }
}
