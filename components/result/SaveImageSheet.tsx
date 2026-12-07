"use client";
// 결과 이미지 저장 (PRD F-08, 4.4, S-06).
// 일반 브라우저: <a download> / iOS Safari: Web Share(files) / 인앱·미지원: 미리보기 + 길게 눌러 저장 안내
// 이미지 주소는 share.ts의 resultImageUrl: 서버 배포는 /api/og/{shareId}, GitHub Pages는 빌드 때 만든 유형별 PNG.

import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState } from "react";
import type { ImageFormat } from "@core/api-constants";
import type { TypeCode } from "@core/types";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { cn } from "@/components/ui/cn";
import { toast } from "@/components/ui/Toast";
import { track } from "@/lib/analytics";
import { EVENTS } from "@/lib/constants";
import { COPY } from "@/lib/copy";
import { detectInApp, isIOS } from "@/lib/ua";
import { postShareEvent, resultImageUrl } from "./share";

const FORMATS: { id: ImageFormat; label: string; ratio: string; aspect: string }[] = [
  { id: "feed", label: "피드", ratio: "4:5", aspect: "aspect-[4/5]" },
  { id: "story", label: "스토리", ratio: "9:16", aspect: "aspect-[9/16]" },
];

async function fetchImage(url: string, timeoutMs = 8000): Promise<Blob> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: ctrl.signal });
    if (!res.ok) throw new Error(`image ${res.status}`);
    return await res.blob();
  } finally {
    clearTimeout(t);
  }
}

export function SaveImageSheet({
  open,
  onOpenChange,
  shareId,
  typeCode,
}: {
  open: boolean;
  onOpenChange: (o: boolean) => void;
  /** 정적 배포처럼 저장된 결과가 없으면 null */
  shareId: string | null;
  typeCode: TypeCode;
}) {
  const [format, setFormat] = useState<ImageFormat>("feed");
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [inApp, setInApp] = useState<string>("none");
  const [loaded, setLoaded] = useState<Record<string, boolean>>({});

  useEffect(() => setInApp(detectInApp(navigator.userAgent)), []);
  useEffect(() => () => {
    if (preview) URL.revokeObjectURL(preview);
  }, [preview]);

  const src = (f: ImageFormat) => resultImageUrl({ shareId, typeCode }, f);
  const fileName = `typelog-${typeCode}-${format}.png`;

  async function save() {
    setBusy(true);
    setFailed(false);
    try {
      const blob = await fetchImage(src(format));
      const ua = navigator.userAgent;
      let method: "download" | "webshare" | "preview";

      if (detectInApp(ua) !== "none") {
        method = "preview";
        setPreview(URL.createObjectURL(blob));
      } else {
        const file = new File([blob], fileName, { type: "image/png" });
        if (isIOS(ua) && navigator.canShare?.({ files: [file] })) {
          method = "webshare";
          try {
            await navigator.share({ files: [file] });
          } catch (e) {
            if ((e as Error).name === "AbortError") return;
            throw e;
          }
          onOpenChange(false);
        } else {
          method = "download";
          const url = URL.createObjectURL(blob);
          const a = document.createElement("a");
          a.href = url;
          a.download = fileName;
          document.body.appendChild(a);
          a.click();
          a.remove();
          setTimeout(() => URL.revokeObjectURL(url), 2000);
          toast.success(COPY.imageSaved);
          onOpenChange(false);
        }
      }
      track(EVENTS.imageSave, { format, method });
      postShareEvent(shareId, "image_save", format);
    } catch {
      setFailed(true);
      toast.error(COPY.imageFailed);
    } finally {
      setBusy(false);
    }
  }

  const externalUrl = typeof window !== "undefined" ? (window.location.href.split("?")[0] ?? "") : "";

  return (
    <>
      <Sheet open={open} onOpenChange={onOpenChange} title="결과 이미지 저장">
        <div role="radiogroup" aria-label="이미지 규격" className="grid grid-cols-2 gap-3">
          {FORMATS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="radio"
              aria-checked={format === f.id}
              onClick={() => setFormat(f.id)}
              className={cn(
                "flex flex-col items-center gap-2 rounded-card p-3",
                format === f.id ? "border-2 border-fg bg-accent p-[11px]" : "border-[1.5px] border-fg/30 hover:border-fg",
              )}
            >
              <div className={cn("relative flex w-full max-h-[220px] items-center justify-center overflow-hidden rounded-sm", f.aspect)}>
                {!loaded[f.id] && <div className="skeleton absolute inset-0" aria-hidden="true" />}
                {open && (
                  <img
                    src={src(f.id)}
                    alt=""
                    className="h-full w-full object-contain"
                    onLoad={() => setLoaded((l) => ({ ...l, [f.id]: true }))}
                  />
                )}
              </div>
              <span className="text-label font-semibold">{f.ratio} {f.label}</span>
            </button>
          ))}
        </div>
        <Button className="mt-5 lg:w-full" loading={busy} onClick={save} aria-label={`${typeCode} 결과 이미지 ${format === "feed" ? "피드용" : "스토리용"} 저장`}>
          {busy ? COPY.imageMaking : failed ? "다시 시도" : "이미지 저장하기"}
        </Button>
        {inApp !== "none" && (
          <p className="mt-3 text-caption text-fg-muted">
            {COPY.inAppSaveHint}{" "}
            {inApp === "kakao" ? (
              <a className="ink-link font-bold" href={`kakaotalk://web/openExternal?url=${encodeURIComponent(externalUrl)}`}>
                브라우저로 열기
              </a>
            ) : (
              <span>메뉴에서 &lsquo;다른 브라우저로 열기&rsquo;를 눌러 주세요.</span>
            )}
          </p>
        )}
      </Sheet>

      <Dialog.Root open={preview !== null} onOpenChange={(o) => !o && setPreview(null)}>
        <Dialog.Portal>
          <Dialog.Content className="fixed inset-0 z-[70] flex flex-col bg-black text-white outline-none">
            <div className="flex items-center justify-between gap-3 px-5 py-3">
              <Dialog.Title className="text-label font-semibold">{COPY.longPressSave}</Dialog.Title>
              <Dialog.Close className="h-11 px-3 text-label font-semibold">닫기</Dialog.Close>
            </div>
            <Dialog.Description className="sr-only">결과 이미지를 길게 눌러 기기에 저장할 수 있어요.</Dialog.Description>
            <div className="flex flex-1 items-center justify-center overflow-auto p-4">
              {preview && <img src={preview} alt={`${typeCode} 결과 이미지`} className="max-h-full max-w-full" />}
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
