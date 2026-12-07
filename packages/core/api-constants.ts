// API 상수 — zod에 의존하지 않으므로 클라이언트 번들에서 안전하게 import 할 수 있다.

export const SHARE_ID_RE = /^[A-Za-z0-9]{8}$/;
export const SHARE_CHANNELS = ["kakao", "x", "link", "webshare"] as const;
export type ShareChannel = (typeof SHARE_CHANNELS)[number];
export const IMAGE_FORMATS = ["feed", "story"] as const;
export type ImageFormat = (typeof IMAGE_FORMATS)[number];
export const STATS_PERIODS = ["all", "7d"] as const;
export type StatsPeriod = (typeof STATS_PERIODS)[number];
