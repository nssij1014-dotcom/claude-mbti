// 통계 반영 여부 판정 (PRD F-13). 결과 생성은 항상 성공하고 counted만 결정한다.

export const MIN_DURATION_MS = 6000;
export const IP_HOURLY_LIMIT = 20;

export type ExcludeReason = "dup_anon" | "rate_ip" | "too_fast";

export function decideCounted(input: {
  durationMs: number;
  /** 같은 anonId로 최근 24시간 내 counted=true 결과가 있는가 */
  anonCountedWithin24h: boolean;
  /** 같은 IP 해시로 최근 1시간 내 counted=true 결과 수 */
  ipCountedLastHour: number;
}): { counted: true; excludeReason: null } | { counted: false; excludeReason: ExcludeReason } {
  if (input.durationMs < MIN_DURATION_MS) return { counted: false, excludeReason: "too_fast" };
  if (input.anonCountedWithin24h) return { counted: false, excludeReason: "dup_anon" };
  if (input.ipCountedLastHour >= IP_HOURLY_LIMIT) return { counted: false, excludeReason: "rate_ip" };
  return { counted: true, excludeReason: null };
}
