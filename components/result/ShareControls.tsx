"use client";
// 결과 공유 (PRD F-09, S-06). Web Share API 지원 시 OS 공유 시트, 아니면 카카오톡·X·링크 복사 시트.

import { useEffect, useRef, useState } from "react";
import type { ShareChannel } from "@core/api-constants";
import type { TypeProfile } from "@core/schemas/content";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { toast } from "@/components/ui/Toast";
import { track } from "@/lib/analytics";
import { EVENTS } from "@/lib/constants";
import { COPY } from "@/lib/copy";
import { kakaoConfigured, loadKakao } from "@/lib/kakao";
import { canShare, postShareEvent, resultImageUrl, shareUrl, type ShareTarget } from "./share";

export function useShare(shareId: string | null, profile: TypeProfile) {
  const [sheetOpen, setSheetOpen] = useState(false);
  const text = COPY.shareText(profile.code, profile.nickname);
  const target: ShareTarget = { shareId, typeCode: profile.code };
  const enabled = canShare(target);

  async function share() {
    if (!enabled) return;
    if (typeof navigator.share === "function") {
      track(EVENTS.shareClick, { channel: "webshare" });
      postShareEvent(shareId, "share", "webshare");
      try {
        await navigator.share({ title: "타입로그", text, url: shareUrl(target, "webshare") });
        return;
      } catch (e) {
        if ((e as Error).name === "AbortError") return;
      }
    }
    setSheetOpen(true);
  }

  const sheet = enabled ? <ShareSheet open={sheetOpen} onOpenChange={setSheetOpen} target={target} profile={profile} text={text} /> : null;
  return { share, sheet, enabled };
}

function ShareSheet({ open, onOpenChange, target, profile, text }: { open: boolean; onOpenChange: (o: boolean) => void; target: ShareTarget; profile: TypeProfile; text: string }) {
  const [kakaoReady, setKakaoReady] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { shareId } = target;
  const linkUrl = shareUrl(target, "link");

  useEffect(() => {
    if (!open || !kakaoConfigured) return;
    loadKakao().then((k) => setKakaoReady(Boolean(k)));
  }, [open]);

  const log = (channel: ShareChannel) => {
    track(EVENTS.shareClick, { channel });
    postShareEvent(shareId, "share", channel);
  };

  async function copy() {
    log("link");
    try {
      await navigator.clipboard.writeText(linkUrl);
      toast.success(COPY.linkCopied);
    } catch {
      toast.error(COPY.linkCopyFailed);
      inputRef.current?.focus();
      inputRef.current?.select();
    }
  }

  async function kakao() {
    const k = await loadKakao();
    if (!k) return;
    log("kakao");
    const url = shareUrl(target, "kakao");
    k.Share.sendDefault({
      objectType: "feed",
      content: {
        title: `나는 ${profile.code} · ${profile.nickname}`,
        description: `${profile.tagline} ${COPY.ogSuffix}`,
        imageUrl: resultImageUrl(target, "og", true),
        imageWidth: 1200,
        imageHeight: 630,
        link: { mobileWebUrl: url, webUrl: url },
      },
      buttons: [{ title: "나도 테스트하기", link: { mobileWebUrl: url, webUrl: url } }],
    });
  }

  function x() {
    log("x");
    const intent = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl(target, "x"))}`;
    window.open(intent, "_blank", "noopener,noreferrer");
  }

  const iconBtn = "flex flex-col items-center gap-2 text-label font-semibold";
  const icon = "grid size-16 place-items-center rounded-full";

  return (
    <Sheet open={open} onOpenChange={onOpenChange} title="결과 공유하기">
      <div className="flex justify-center gap-6">
        {kakaoReady && (
          <button type="button" className={iconBtn} onClick={kakao}>
            <span className={`${icon} bg-[#FEE500] text-[#191919]`} aria-hidden="true">
              <svg viewBox="0 0 24 24" className="size-7"><path fill="currentColor" d="M12 4C7 4 3 7.1 3 11c0 2.5 1.7 4.7 4.2 5.9l-.9 3.3c-.1.3.3.5.5.3l3.9-2.6c.4 0 .9.1 1.3.1 5 0 9-3.1 9-7S17 4 12 4z" /></svg>
            </span>
            카카오톡
          </button>
        )}
        <button type="button" className={iconBtn} onClick={x}>
          <span className={`${icon} bg-fg text-white`} aria-hidden="true">
            <svg viewBox="0 0 24 24" className="size-6"><path fill="currentColor" d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L2 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" /></svg>
          </span>
          X
        </button>
        <button type="button" className={iconBtn} onClick={copy}>
          <span className={`${icon} bg-bg-subtle text-fg`} aria-hidden="true">
            <svg viewBox="0 0 24 24" className="size-6"><path fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" /></svg>
          </span>
          링크 복사
        </button>
      </div>
      <div className="mt-5 flex gap-2">
        <label htmlFor="share-url" className="sr-only">공유 링크</label>
        <input
          id="share-url"
          ref={inputRef}
          readOnly
          value={linkUrl}
          onFocus={(e) => e.currentTarget.select()}
          className="h-12 min-w-0 flex-1 rounded-btn border-[1.5px] border-fg/30 bg-transparent px-4 text-body focus:border-fg"
        />
        <Button variant="secondary" onClick={copy}>복사</Button>
      </div>
    </Sheet>
  );
}
