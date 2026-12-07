"use client";
// 정적 배포(GitHub Pages)의 결과 화면. 저장 API가 없으므로 로컬 판정 결과만 보여 주고
// 공유 링크·이미지 저장·통계는 노출하지 않는다.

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
          <div className="container-result page-x pt-5" aria-hidden="true">
            <div className="skeleton h-[480px] rounded-[24px]" />
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
