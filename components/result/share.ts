"use client";

import type { ShareChannel } from "@core/api-constants";
import { SITE_URL } from "@/lib/copy";

export function shareUrl(shareId: string, channel: ShareChannel) {
  const origin = typeof window !== "undefined" ? window.location.origin : SITE_URL;
  return `${origin}/result/${shareId}?ref=share&ch=${channel}`;
}

export function postShareEvent(shareId: string, action: "share" | "image_save", channel: string) {
  void fetch("/api/events/share", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ shareId, action, channel }),
    keepalive: true,
  }).catch(() => undefined);
}
