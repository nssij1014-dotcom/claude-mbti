// Vercel Cron(5분) → type_stats, axis_stats 갱신 + 24시간 지난 IP 해시 삭제

import { NextResponse } from "next/server";
import { apiError } from "@/lib/server/api";
import { aggregateStats } from "@/lib/server/stats";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const secret = process.env.CRON_SECRET;
  if (secret && req.headers.get("authorization") !== `Bearer ${secret}`) {
    return apiError(403, "FORBIDDEN", "권한이 없습니다.");
  }
  await aggregateStats();
  return NextResponse.json({ ok: true });
}
