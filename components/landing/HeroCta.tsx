"use client";
// 랜딩 CTA (PRD F-01, F-04, F-16, S-01): 이어하기 모달, 지난 결과 칩, 모바일 하단 고정 CTA

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { ResumeDialog } from "@/components/test/ResumeDialog";
import { StickyBar } from "@/components/result/StickyBar";
import { trackOnce } from "@/lib/analytics";
import { getLastResult, type LastResult } from "@/lib/client-state";
import { EVENTS } from "@/lib/constants";
import { COPY } from "@/lib/copy";
import { IS_STATIC_EXPORT } from "@/lib/deploy";
import { answeredCount, clearProgress, firstUnanswered, hydrateProgress, isResumable, useTestStore } from "@/stores/test-store";

export function HeroCta({ nicknames }: { nicknames: Record<string, string> }) {
  const router = useRouter();
  const ctaRef = useRef<HTMLButtonElement>(null);
  const [resume, setResume] = useState<{ next: number; answered: number } | null>(null);
  const [last, setLast] = useState<LastResult | null>(null);

  useEffect(() => {
    trackOnce("landing_view", EVENTS.landingView);
    if (!IS_STATIC_EXPORT) setLast(getLastResult()); // 정적 배포에는 결과 페이지가 없다
    void hydrateProgress();
  }, []);

  async function start() {
    await hydrateProgress();
    const s = useTestStore.getState();
    if (isResumable(s)) {
      setResume({ next: Math.min(firstUnanswered(s.answers), 11) + 1, answered: answeredCount(s.answers) });
      return;
    }
    router.push("/test");
  }

  return (
    <>
      <Button ref={ctaRef} onClick={start} className="mt-8 lg:w-auto">{COPY.startCta}</Button>
      <p className="mt-2 text-caption text-fg-muted">{COPY.landingDisclaimer}</p>
      {last && (
        <Link
          href={`/result/${last.shareId}`}
          className="mt-4 inline-flex min-h-11 items-center gap-1 rounded-full bg-primary-soft px-4 text-label font-semibold text-primary"
        >
          지난 결과: {last.typeCode}
          {nicknames[last.typeCode] ? ` · ${nicknames[last.typeCode]}` : ""} &gt;
        </Link>
      )}
      <ResumeDialog
        open={resume !== null}
        nextQuestion={resume?.next ?? 1}
        answered={resume?.answered ?? 0}
        onOpenChange={(o) => !o && setResume(null)}
        onResume={() => router.push(`/test?q=${resume?.next ?? 1}`)}
        onRestart={() => {
          clearProgress();
          setResume(null);
          router.push("/test");
        }}
      />
      <StickyBar anchorRef={ctaRef}>
        <Button onClick={start} className="w-full">{COPY.startCta}</Button>
      </StickyBar>
    </>
  );
}
