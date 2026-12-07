"use client";

import type { ImageFormat, ShareChannel } from "@core/api-constants";
import type { TypeCode } from "@core/types";
import { SITE_URL } from "@/lib/copy";
import { IS_STATIC_EXPORT, withBase } from "@/lib/deploy";

/**
 * 공유·이미지 대상. 서버 배포는 저장된 결과(shareId)를 가리키고,
 * 정적 배포(GitHub Pages)는 저장된 결과가 없으므로 유형 소개 페이지와 빌드 때 만든 유형별 이미지를 가리킨다.
 */
export type ShareTarget = { shareId: string | null; typeCode: TypeCode };

const origin = () => (typeof window !== "undefined" ? window.location.origin : SITE_URL);

/** 공유·이미지 저장이 가능한지. 서버 배포는 결과가 저장되어 shareId가 있어야 한다. */
export function canShare(t: ShareTarget) {
  return IS_STATIC_EXPORT || t.shareId !== null;
}

export function shareUrl(t: ShareTarget, channel: ShareChannel) {
  const path = IS_STATIC_EXPORT ? withBase(`/types/${t.typeCode}/`) : `/result/${t.shareId}`;
  return `${origin()}${path}?ref=share&ch=${channel}`;
}

/** 결과 이미지 주소. 정적 배포 이미지에는 응답 점수(지표 막대)가 없다. */
export function resultImageUrl(t: ShareTarget, format: ImageFormat | "og", absolute = false) {
  const path = IS_STATIC_EXPORT ? withBase(`/og/${t.typeCode}/${format}.png`) : `/api/og/${t.shareId}?format=${format}`;
  return absolute ? `${origin()}${path}` : path;
}

export function postShareEvent(shareId: string | null, action: "share" | "image_save", channel: string) {
  // 정적 배포에는 기록할 서버가 없다.
  if (IS_STATIC_EXPORT || !shareId) return;
  void fetch("/api/events/share", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ shareId, action, channel }),
    keepalive: true,
  }).catch(() => undefined);
}
