import "server-only";
// API 공통 응답. 오류 형식은 항상 { error: { code, message } } (PRD 7.3).

import { NextResponse } from "next/server";
import type { ZodError } from "zod";
import type { ErrorCode } from "@core/schemas/api";

export function apiError(status: number, code: ErrorCode, message: string, extra?: Record<string, unknown>) {
  return NextResponse.json({ error: { code, message, ...extra } }, { status });
}

export function validationError(err: ZodError) {
  const first = err.issues[0];
  return apiError(400, "VALIDATION_ERROR", first ? `${first.path.join(".")}: ${first.message}` : "잘못된 요청입니다.");
}

export async function readJson(req: Request): Promise<unknown> {
  try {
    return await req.json();
  } catch {
    return undefined;
  }
}
