"use client";
// localStorage 래퍼. 사용 불가(사파리 개인정보 보호 등)면 메모리로 대체한다 (PRD 4.5).

const memory = new Map<string, string>();
let available: boolean | undefined;

function canUse(): boolean {
  if (available !== undefined) return available;
  try {
    const k = "__typelog_probe";
    window.localStorage.setItem(k, "1");
    window.localStorage.removeItem(k);
    available = true;
  } catch {
    available = false;
  }
  return available;
}

export const safeStorage = {
  /** localStorage가 실제로 동작하는가(이어하기·지난 결과 기능 활성 여부) */
  get persistent() {
    return typeof window !== "undefined" && canUse();
  },
  getItem(key: string): string | null {
    if (typeof window === "undefined") return null;
    return canUse() ? window.localStorage.getItem(key) : (memory.get(key) ?? null);
  },
  setItem(key: string, value: string) {
    if (typeof window === "undefined") return;
    if (canUse()) {
      try {
        window.localStorage.setItem(key, value);
        return;
      } catch {
        /* 용량 초과 등 → 메모리 */
      }
    }
    memory.set(key, value);
  },
  removeItem(key: string) {
    if (typeof window === "undefined") return;
    if (canUse()) window.localStorage.removeItem(key);
    memory.delete(key);
  },
};

export function readJsonItem<T>(key: string, parse: (v: unknown) => T | null): T | null {
  const raw = safeStorage.getItem(key);
  if (!raw) return null;
  try {
    return parse(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeJsonItem(key: string, value: unknown) {
  safeStorage.setItem(key, JSON.stringify(value));
}
