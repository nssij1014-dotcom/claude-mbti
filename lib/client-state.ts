"use client";
// 브라우저에만 저장되는 익명 상태: 익명 ID, 지난 결과, 내 결과 목록, 공유 유입 정보, 보류된 제출.

import type { ShareChannel } from "@core/api-constants";
import type { SubmitResultRequest } from "@core/schemas/api";
import type { TypeCode } from "@core/types";
import { isAnswers, isChannel, isObj, isShareId, isTypeCodeValue, isUuidV4 } from "./guards";
import { LAST_RESULT_TTL_MS, STORAGE_KEYS } from "./constants";
import { readJsonItem, safeStorage, writeJsonItem } from "./storage";

export function getAnonId(): string {
  const existing = safeStorage.getItem(STORAGE_KEYS.anonId);
  if (isUuidV4(existing)) return existing;
  const id = crypto.randomUUID();
  safeStorage.setItem(STORAGE_KEYS.anonId, id);
  return id;
}

export type LastResult = { shareId: string; typeCode: TypeCode; createdAt: number };
const asLastResult = (v: unknown): LastResult | null =>
  isObj(v) && isShareId(v.shareId) && isTypeCodeValue(v.typeCode) && typeof v.createdAt === "number"
    ? { shareId: v.shareId, typeCode: v.typeCode, createdAt: v.createdAt }
    : null;

export function getLastResult(): LastResult | null {
  const r = readJsonItem(STORAGE_KEYS.lastResult, asLastResult);
  if (!r) return null;
  if (Date.now() - r.createdAt > LAST_RESULT_TTL_MS) {
    safeStorage.removeItem(STORAGE_KEYS.lastResult);
    return null;
  }
  return r;
}

export function saveLastResult(r: Omit<LastResult, "createdAt">) {
  writeJsonItem(STORAGE_KEYS.lastResult, { ...r, createdAt: Date.now() });
  const mine = getMyShareIds();
  if (!mine.includes(r.shareId)) writeJsonItem(STORAGE_KEYS.myResults, [r.shareId, ...mine].slice(0, 20));
}

export function getMyShareIds(): string[] {
  return readJsonItem(STORAGE_KEYS.myResults, (v) => (Array.isArray(v) ? v.filter(isShareId) : null)) ?? [];
}

export type Referral = { shareId: string; channel: ShareChannel; typeCode?: TypeCode };
const asReferral = (v: unknown): Referral | null =>
  isObj(v) && isShareId(v.shareId) && isChannel(v.channel)
    ? { shareId: v.shareId, channel: v.channel, ...(isTypeCodeValue(v.typeCode) ? { typeCode: v.typeCode } : {}) }
    : null;

export function saveReferral(r: Referral) {
  writeJsonItem(STORAGE_KEYS.referral, r);
}
export function getReferral(): Referral | null {
  return readJsonItem(STORAGE_KEYS.referral, asReferral);
}
export function clearReferral() {
  safeStorage.removeItem(STORAGE_KEYS.referral);
}

export function savePending(req: SubmitResultRequest) {
  writeJsonItem(STORAGE_KEYS.pending, req);
}
export function getPending(): SubmitResultRequest | null {
  return readJsonItem(STORAGE_KEYS.pending, (v) =>
    isObj(v) && typeof v.questionSetVersion === "string" && isAnswers(v.answers) && isUuidV4(v.anonId) && typeof v.durationMs === "number"
      ? (v as SubmitResultRequest)
      : null,
  );
}
export function clearPending() {
  safeStorage.removeItem(STORAGE_KEYS.pending);
}
