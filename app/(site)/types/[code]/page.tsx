// 유형 상세 (PRD F-14, S-09): 결과 화면 콘텐츠의 정적 버전(판정 근거·저장 버튼 없음), SSG

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { TYPE_CODES, isTypeCode } from "@core/types";
import { ResultCard } from "@/components/result/ResultCard";
import { CareersSection, MatchesSection, StrengthsSection, SummarySection, TipsSection, TraitsSection } from "@/components/result/TypeSections";
import { ButtonLink } from "@/components/ui/Button";
import { getAllTypes, getTypeProfile } from "@/lib/content";

type Params = { params: Promise<{ code: string }> };

export const dynamicParams = false;
export function generateStaticParams() {
  return TYPE_CODES.map((code) => ({ code }));
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { code } = await params;
  if (!isTypeCode(code)) return {};
  const p = getTypeProfile(code);
  return {
    title: { absolute: p.seo.title },
    description: p.seo.description,
    openGraph: { title: p.seo.title, description: p.seo.description, url: `/types/${code}` },
    alternates: { canonical: `/types/${code}` },
  };
}

export default async function TypeDetailPage({ params }: Params) {
  const { code } = await params;
  if (!isTypeCode(code)) notFound();
  const profile = getTypeProfile(code);
  const all = getAllTypes();
  const i = all.findIndex((t) => t.code === code);
  const prev = all[(i + all.length - 1) % all.length]!;
  const next = all[(i + 1) % all.length]!;
  const matches = profile.goodMatches.map((m) => ({ code: m.code, nickname: getTypeProfile(m.code).nickname, reason: m.reason }));

  return (
    <div className="mx-auto w-full max-w-[760px] page-x pt-8 lg:grid lg:max-w-[1120px] lg:grid-cols-[380px_minmax(0,600px)] lg:justify-between lg:gap-16 lg:pt-16">
      <aside className="lg:sticky lg:top-28 lg:self-start">
        <ResultCard profile={profile} variant="intro" />
        <ButtonLink href="/test" className="mt-6 lg:w-full">내 유형도 알아보기</ButtonLink>
      </aside>
      <div className="mt-16 flex flex-col gap-16 lg:mt-0 lg:gap-20">
        <SummarySection profile={profile} />
        <TraitsSection profile={profile} />
        <StrengthsSection profile={profile} />
        <CareersSection profile={profile} />
        <MatchesSection matches={matches} />
        <TipsSection profile={profile} />
        <nav aria-label="다른 유형" className="grid grid-cols-2 border-t border-fg">
          <Link href={`/types/${prev.code}`} className="flex flex-col gap-1 py-6 pr-4 transition-colors hover:bg-accent">
            <span className="text-caption font-bold text-fg-muted">이전 유형</span>
            <span className="text-h3 font-extrabold lg:text-h3-lg">&lt; {prev.code} {prev.nickname}</span>
          </Link>
          <Link href={`/types/${next.code}`} className="flex flex-col items-end gap-1 border-l border-line py-6 pl-4 text-right transition-colors hover:bg-accent">
            <span className="text-caption font-bold text-fg-muted">다음 유형</span>
            <span className="text-h3 font-extrabold lg:text-h3-lg">{next.code} {next.nickname} &gt;</span>
          </Link>
        </nav>
      </div>
    </div>
  );
}
