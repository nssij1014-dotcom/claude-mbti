import "server-only";
// IP는 원문을 저장·로그하지 않고, 일 단위 솔트로 해시한 값만 쓴다 (PRD A-10).

import { createHash, createHmac } from "node:crypto";

function dailySalt(now = new Date()) {
  const secret = process.env.IP_HASH_SECRET ?? "typelog-dev-only-secret";
  const day = now.toISOString().slice(0, 10);
  return createHmac("sha256", secret).update(day).digest("hex");
}

export function hashIp(ip: string | null, now = new Date()): string | null {
  if (!ip) return null;
  return createHash("sha256").update(ip + dailySalt(now)).digest("hex");
}

export function clientIp(headers: Headers): string | null {
  const fwd = headers.get("x-forwarded-for");
  if (fwd) return fwd.split(",")[0]!.trim() || null;
  return headers.get("x-real-ip");
}
