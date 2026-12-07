"use client";
// 정적 배포(GitHub Pages)의 결과 화면. 저장 API가 없으므로 로컬 판정 결과를 보여 준다.
// 이미지 저장은 빌드 때 만든 유형별 이미지, 공유는 유형 소개 페이지 링크로 한다. 통계는 노출하지 않는다.

import type { Scores } from "@core/judge";
import type { TypeCode } from "@core/types";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ResultView } from "@/components/result/ResultView";
import { useTypeProfile } from "@/components/result/use-type-profile";

export function StaticResult({ typeCode, scores, onRetake }: { typeCode: TypeCode; scores: Scores; onRetake: () => void }) {
  const { profile, matches } = useTypeProfile(typeCode);

  return (
    <>
      <SiteHeader />
      <main id="main">
        {profile ? (
          <ResultView profile={profile} scores={scores} shareId={null} matches={matches} mode="owner" animate onRetake={onRetake} />
        ) : (
          <div className="mx-auto w-full max-w-[760px] page-x pt-8 lg:max-w-[1120px] lg:pt-16" aria-hidden="true">
            <div className="skeleton h-[520px] rounded-card lg:w-[380px]" />
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
