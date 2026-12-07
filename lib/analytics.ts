"use client";
// 분석 이벤트 (PRD F-17). GA4 측정 ID가 있으면 gtag로 보내고, 없으면 개발 콘솔에만 남긴다.
// anonId·IP·응답 원문 같은 식별 가능 정보는 보내지 않는다.

import { EVENTS } from "./constants";

type EventName = (typeof EVENTS)[keyof typeof EVENTS];
type Params = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
    dataLayer?: unknown[];
  }
}

const once = new Set<string>();

export function track(name: EventName, params: Params = {}) {
  if (typeof window === "undefined") return;
  if (window.gtag) window.gtag("event", name, params);
  else if (process.env.NODE_ENV === "development") console.debug("[track]", name, params);
}

/** 페이지 단위로 한 번만 보내야 하는 이벤트(StrictMode 이중 실행 방지) */
export function trackOnce(key: string, name: EventName, params: Params = {}) {
  if (once.has(key)) return;
  once.add(key);
  track(name, params);
}

export function reportClientError(tag: string, error: unknown) {
  // Sentry 연동 시 이 함수 내부만 교체한다.
  console.error(`[typelog:${tag}]`, error instanceof Error ? error.message : error);
}
