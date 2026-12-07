// POST /api/events/share — 공유·저장 이벤트 기록 (PRD 7.3)

import { NextResponse } from "next/server";
import { ShareEventRequestSchema } from "@core/schemas/api";
import { apiError, readJson, validationError } from "@/lib/server/api";
import { recordShareEvent } from "@/lib/server/results";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const parsed = ShareEventRequestSchema.safeParse(await readJson(req));
  if (!parsed.success) return validationError(parsed.error);
  const ok = await recordShareEvent(parsed.data.shareId, parsed.data.action, parsed.data.channel);
  if (!ok) return apiError(400, "VALIDATION_ERROR", "존재하지 않는 결과입니다.");
  return new NextResponse(null, { status: 204 });
}
