"use client";
// 결과 제출 클라이언트 (PRD 4.5). 실패해도 결과 화면은 로컬 판정으로 먼저 보여 준다.

import type { SubmitResultRequest, SubmitResultResponse } from "@core/schemas/api";
import { isObj, isShareId, isTypeCodeValue } from "./guards";

export type SubmitOutcome =
  | { kind: "ok"; data: SubmitResultResponse }
  | { kind: "invalid"; firstMissingIndex: number }
  | { kind: "failed"; reason: "network" | "timeout" | "server" | "rate_limited" };

export async function submitResult(req: SubmitResultRequest, clientTypeCode: string, timeoutMs: number): Promise<SubmitOutcome> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch("/api/results", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Client-Type-Code": clientTypeCode },
      body: JSON.stringify(req),
      signal: ctrl.signal,
    });
    if (res.status === 201) {
      const body: unknown = await res.json();
      return isObj(body) && isShareId(body.shareId) && isTypeCodeValue(body.typeCode)
        ? { kind: "ok", data: body as SubmitResultResponse }
        : { kind: "failed", reason: "server" };
    }
    if (res.status === 422) {
      const body = (await res.json().catch(() => ({}))) as { error?: { firstMissingIndex?: number } };
      return { kind: "invalid", firstMissingIndex: body.error?.firstMissingIndex ?? 0 };
    }
    if (res.status === 429) return { kind: "failed", reason: "rate_limited" };
    return { kind: "failed", reason: "server" };
  } catch (e) {
    return { kind: "failed", reason: (e as Error)?.name === "AbortError" ? "timeout" : "network" };
  } finally {
    clearTimeout(timer);
  }
}
