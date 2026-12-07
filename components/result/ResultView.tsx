"use client";
// 결과 화면 (PRD F-06, F-07, F-10, S-04, S-05). 본인 모드와 친구 결과 모드를 같은 URL에서 보여 준다.

import * as Accordion from "@radix-ui/react-accordion";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Scores } from "@core/judge";
import type { TypeProfile } from "@core/schemas/content";
import { Button, ButtonLink } from "@/components/ui/Button";
import { InfoBanner } from "@/components/ui/InfoBanner";
import { cn } from "@/components/ui/cn";
import { track } from "@/lib/analytics";
import { clearReferral, getLastResult, getReferral, type LastResult, type Referral } from "@/lib/client-state";
import { EVENTS } from "@/lib/constants";
import { COPY } from "@/lib/copy";
import { IS_STATIC_EXPORT } from "@/lib/deploy";
import { clearProgress } from "@/stores/test-store";
import { AxisBreakdown } from "./AxisBreakdown";
import { DeleteRequest } from "./DeleteRequest";
import { RatioCard } from "./RatioCard";
import { ResultCard } from "./ResultCard";
import { SaveImageSheet } from "./SaveImageSheet";
import { useShare } from "./ShareControls";
import { StickyBar } from "./StickyBar";
import { CareersSection, MatchesSection, SummarySection, StrengthsSection, TipsSection, TraitsSection, type MatchInfo } from "./TypeSections";

export type PendingState = { status: "retrying" } | { status: "failed"; retry: () => void };

type Props = {
  profile: TypeProfile;
  scores: Scores;
  shareId: string | null;
  matches: MatchInfo[];
  mode: "owner" | "friend";
  pending?: PendingState;
  animate?: boolean;
  /** 결과가 /test 화면 안에서 그려질 때(정적 배포) 테스트 상태를 직접 초기화한다. 같은 경로로 push 하면 화면이 바뀌지 않는다. */
  onRetake?: () => void;
};

export function ResultView(props: Props) {
  return props.mode === "friend" ? <FriendView {...props} /> : <OwnerView {...props} />;
}

function OwnerView({ profile, scores, shareId, matches, pending, animate, onRetake }: Props) {
  const router = useRouter();
  const actionsRef = useRef<HTMLDivElement>(null);
  const [saveOpen, setSaveOpen] = useState(false);
  const { share, sheet } = useShare(shareId, profile);
  const [friendRef, setFriendRef] = useState<Referral | null>(null);
  const disabled = !shareId;

  useEffect(() => {
    const ref = getReferral();
    if (ref && ref.shareId !== shareId) setFriendRef(ref);
  }, [shareId]);

  const retake = () => {
    track(EVENTS.retake);
    clearProgress();
    clearReferral();
    if (onRetake) onRetake();
    else router.push("/test");
  };

  // 정적 배포에는 공유 링크·이미지 API가 없으므로 저장·공유 버튼을 두지 않는다.
  const actions = IS_STATIC_EXPORT ? null : (
    <>
      <Button className="max-lg:flex-1 lg:w-full" disabled={disabled} onClick={() => setSaveOpen(true)}>이미지 저장</Button>
      <Button variant="secondary" className="h-14 max-lg:flex-1 lg:h-[52px] lg:w-full" disabled={disabled} onClick={share}>공유하기</Button>
    </>
  );

  return (
    <div className="mx-auto w-full max-w-[720px] page-x pt-5 lg:grid lg:max-w-[960px] lg:grid-cols-[360px_minmax(0,560px)] lg:gap-10 lg:pt-10">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <ResultCard profile={profile} variant="mine" animate={animate} />
        <InfoBanner className="mt-3">{COPY.resultDisclaimer}</InfoBanner>
        {pending && (
          <InfoBanner className="mt-2" tone="warn">
            {pending.status === "retrying" ? (
              COPY.pendingLink
            ) : (
              <span>
                {COPY.pendingFailed}{" "}
                <button type="button" onClick={pending.retry} className="font-semibold text-primary underline">다시 시도</button>
              </span>
            )}
          </InfoBanner>
        )}
        {actions && <div ref={actionsRef} className="mt-4 flex gap-3 max-[359px]:flex-col lg:flex-col">{actions}</div>}
        {friendRef && (
          <Link href={`/result/${friendRef.shareId}`} className="mt-3 inline-flex h-11 items-center text-label font-semibold text-primary hover:underline">
            {friendRef.typeCode ? `친구(${friendRef.typeCode})의 결과 보기 >` : "친구의 결과 보기 >"}
          </Link>
        )}
      </aside>

      <div className="mt-10 flex flex-col gap-10 lg:mt-0 lg:gap-14">
        <AxisBreakdown scores={scores} />
        <TraitsSection profile={profile} />
        <StrengthsSection profile={profile} />
        <CareersSection profile={profile} />
        <MatchesSection matches={matches} />
        <TipsSection profile={profile} />
        <RatioCard code={profile.code} />
        <div className="flex flex-col items-center gap-2">
          <Button variant="secondary" className="w-full" onClick={retake}>{COPY.retake}</Button>
          {shareId && <DeleteRequest shareId={shareId} />}
        </div>
      </div>

      {actions && <StickyBar anchorRef={actionsRef}>{actions}</StickyBar>}
      {shareId && <SaveImageSheet open={saveOpen} onOpenChange={setSaveOpen} shareId={shareId} typeCode={profile.code} />}
      {sheet}
    </div>
  );
}

function FriendView({ profile, scores, shareId }: Props) {
  const ctaRef = useRef<HTMLAnchorElement>(null);
  const [mine, setMine] = useState<LastResult | null>(null);
  const { share, sheet } = useShare(shareId, profile);
  useEffect(() => setMine(getLastResult()), []);

  const cta = (
    <ButtonLink ref={ctaRef} href="/test?ref=share" className="lg:w-full" onClick={() => track(EVENTS.testStart, { ref: "share", from: "friend_result" })}>
      {COPY.friendCta} <span className="font-normal opacity-90">(약 2분)</span>
    </ButtonLink>
  );

  return (
    <div className="container-result page-x pt-5 lg:pt-10">
      <p className="mb-3 inline-flex h-7 items-center gap-1 rounded-[14px] bg-primary-soft px-3 text-caption font-semibold text-primary">
        {COPY.friendLabel}
        <svg viewBox="0 0 16 16" className="size-4" aria-hidden="true"><circle cx="5" cy="8" r="2.5" fill="currentColor" /><circle cx="11" cy="8" r="2.5" fill="currentColor" /></svg>
      </p>
      <ResultCard profile={profile} variant="friend" />
      <div className="mt-4 flex flex-col items-center gap-1">
        {cta}
        {mine && mine.shareId !== shareId && (
          <Link href={`/result/${mine.shareId}`} className="inline-flex h-11 items-center text-label font-semibold text-primary hover:underline">
            내 결과 보기 ({mine.typeCode})
          </Link>
        )}
      </div>

      <div className="mt-10 flex flex-col gap-10">
        <SummarySection profile={profile} />
        <AxisBreakdown scores={scores} compact />
        <Accordion.Root type="single" collapsible>
          <Accordion.Item value="more" className="rounded-card border border-line">
            <Accordion.Header>
              <Accordion.Trigger className="group flex h-14 w-full items-center justify-between px-5 text-label font-semibold">
                특징·강점·약점 더 보기
                <svg viewBox="0 0 20 20" className="size-5 transition-transform group-data-[state=open]:rotate-180" aria-hidden="true">
                  <path d="M5 7.5l5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </Accordion.Trigger>
            </Accordion.Header>
            <Accordion.Content className="flex flex-col gap-8 px-5 pb-6 pt-2">
              <TraitsSection profile={profile} />
              <StrengthsSection profile={profile} />
            </Accordion.Content>
          </Accordion.Item>
        </Accordion.Root>
        <div className="flex flex-col items-center gap-2">
          <Button variant="text" onClick={share}>이 결과 공유하기</Button>
          <Link href={`/types/${profile.code}`} className="inline-flex h-11 items-center text-label font-semibold text-fg-muted hover:underline">
            {profile.code} 유형 자세히 보기
          </Link>
        </div>
      </div>

      <StickyBar anchorRef={ctaRef}>
        <ButtonLink href="/test?ref=share" className={cn("w-full")}>{COPY.friendCta}</ButtonLink>
      </StickyBar>
      {sheet}
    </div>
  );
}
