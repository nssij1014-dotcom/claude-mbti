// GET /api/results/{shareId} — 결과 조회. isOwner는 X-Anon-Id 헤더와 비교한다(anonId 자체는 내보내지 않음).

import { NextResponse } from "next/server";
import { SHARE_ID_RE, type ResultResponse } from "@core/schemas/api";
import { apiError } from "@/lib/server/api";
import { findResult } from "@/lib/server/results";

export const runtime = "nodejs";

export async function GET(req: Request, { params }: { params: Promise<{ shareId: string }> }) {
  const { shareId } = await params;
  if (!SHARE_ID_RE.test(shareId)) return apiError(404, "NOT_FOUND", "결과를 찾을 수 없어요.");
  const found = await findResult(shareId);
  if (!found) return apiError(404, "NOT_FOUND", "결과를 찾을 수 없어요.");

  const body: ResultResponse = {
    shareId: found.shareId,
    typeCode: found.typeCode,
    scores: found.scores,
    createdAt: found.createdAt,
    isOwner: req.headers.get("x-anon-id") === found.anonId,
  };
  return NextResponse.json(body, { headers: { "Cache-Control": "private, no-store" } });
}
