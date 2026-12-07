import { describe, expect, it } from "vitest";
import { computeTypeRatios } from "@core/stats";
import { decideCounted } from "@core/counting";
import { TYPE_CODES } from "@core/types";

describe("computeTypeRatios (PRD F-12 AC1)", () => {
  it("합계가 정확히 100.00이 되도록 최대 항목에서 보정한다", () => {
    // 3등분처럼 반올림 오차가 나는 분포
    const counts = TYPE_CODES.map((code, i) => ({ code, count: i < 3 ? 1 : 0 }));
    const r = computeTypeRatios(counts);
    const sum = r.reduce((s, x) => s + Math.round(x.ratio * 100), 0);
    expect(sum).toBe(10000);
  });
  it("임의 분포에서도 합계 100.00", () => {
    const counts = TYPE_CODES.map((code, i) => ({ code, count: (i * 7919) % 1013 + 1 }));
    const r = computeTypeRatios(counts);
    expect(r.reduce((s, x) => s + Math.round(x.ratio * 100), 0)).toBe(10000);
  });
  it("순위는 count 내림차순 1~16", () => {
    const counts = TYPE_CODES.map((code, i) => ({ code, count: i }));
    const r = computeTypeRatios(counts);
    expect(r.find((x) => x.code === TYPE_CODES[15])!.rank).toBe(1);
    expect(new Set(r.map((x) => x.rank)).size).toBe(16);
  });
  it("응답이 없으면 모두 0", () => {
    expect(computeTypeRatios([]).every((x) => x.ratio === 0)).toBe(true);
  });
});

describe("decideCounted (PRD F-13)", () => {
  const ok = { durationMs: 60_000, anonCountedWithin24h: false, ipCountedLastHour: 0 };
  it("정상 응답은 반영", () => expect(decideCounted(ok)).toEqual({ counted: true, excludeReason: null }));
  it("6초 미만은 too_fast", () => expect(decideCounted({ ...ok, durationMs: 5999 }).excludeReason).toBe("too_fast"));
  it("같은 anonId 24시간 내 두 번째는 dup_anon", () =>
    expect(decideCounted({ ...ok, anonCountedWithin24h: true }).excludeReason).toBe("dup_anon"));
  it("IP 시간당 20건 이후는 rate_ip", () => {
    expect(decideCounted({ ...ok, ipCountedLastHour: 19 }).counted).toBe(true);
    expect(decideCounted({ ...ok, ipCountedLastHour: 20 }).excludeReason).toBe("rate_ip");
  });
});
