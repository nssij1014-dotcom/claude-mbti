import "server-only";
// 제출 빈도 제한: IP 해시당 분당 30회 초과 시 429 (PRD 5.6).
// Upstash 환경 변수가 있으면 Redis, 없으면 프로세스 메모리(로컬 개발용)를 쓴다.

import { Ratelimit } from "@upstash/ratelimit";
import { Redis } from "@upstash/redis";

const LIMIT = 30;
const WINDOW_MS = 60_000;

let upstash: Ratelimit | null | undefined;
function getUpstash() {
  if (upstash !== undefined) return upstash;
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  upstash = url && token
    ? new Ratelimit({ redis: new Redis({ url, token }), limiter: Ratelimit.slidingWindow(LIMIT, "1 m"), prefix: "typelog:submit" })
    : null;
  return upstash;
}

const memory = new Map<string, number[]>();

export async function checkSubmitRate(key: string): Promise<{ ok: boolean }> {
  const rl = getUpstash();
  if (rl) {
    const { success } = await rl.limit(key);
    return { ok: success };
  }
  const now = Date.now();
  const hits = (memory.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  hits.push(now);
  memory.set(key, hits);
  return { ok: hits.length <= LIMIT };
}
