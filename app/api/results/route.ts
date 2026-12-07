// POST /api/results — 응답 제출 → 서버 판정·저장 (PRD F-05, F-13, 7.3)

import { NextResponse } from "next/server";
import { InvalidAnswersError } from "@core/judge";
import { SubmitResultRequestSchema, type SubmitResultResponse } from "@core/schemas/api";
import { detectDeviceClass, detectInApp } from "@/lib/ua";
import { apiError, readJson, validationError } from "@/lib/server/api";
import { clientIp, hashIp } from "@/lib/server/ip-hash";
import { checkSubmitRate } from "@/lib/server/ratelimit";
import { createResult, UnsupportedVersionError } from "@/lib/server/results";
import { reportServerError } from "@/lib/server/monitoring";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const parsed = SubmitResultRequestSchema.safeParse(await readJson(req));
  if (!parsed.success) return validationError(parsed.error);

  const ipHash = hashIp(clientIp(req.headers));
  const rate = await checkSubmitRate(ipHash ?? parsed.data.anonId);
  if (!rate.ok) return apiError(429, "RATE_LIMITED", "잠시 후 다시 시도해 주세요.");

  const ua = req.headers.get("user-agent") ?? "";
  try {
    const { shareId, judged, counted, mismatch } = await createResult(parsed.data, {
      ipHash,
      deviceClass: detectDeviceClass(ua),
      inApp: detectInApp(ua),
      clientTypeCode: req.headers.get("x-client-type-code") ?? undefined,
    });
    if (mismatch) reportServerError("judge-mismatch", "클라이언트·서버 판정 불일치", { server: judged.typeCode });
    const body: SubmitResultResponse = { shareId, typeCode: judged.typeCode, scores: judged.scores, counted };
    return NextResponse.json(body, { status: 201 });
  } catch (e) {
    if (e instanceof InvalidAnswersError) {
      return apiError(422, "INVALID_ANSWERS", "응답 중 빠진 문항이 있어요.", { firstMissingIndex: e.firstMissingIndex });
    }
    if (e instanceof UnsupportedVersionError) {
      return apiError(400, "VALIDATION_ERROR", "지원하지 않는 문항 세트 버전입니다.");
    }
    reportServerError("results.create", e);
    return apiError(500, "INTERNAL", "일시적인 문제가 생겼어요.");
  }
}
