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
    <div className="mx-auto w-full max-w-[720px] page-x pt-5 lg:grid lg:max-w-[960px] lg:grid-cols-[360px_minmax(0,560px)] lg:gap-10 lg:pt-10">
      <aside className="lg:sticky lg:top-24 lg:self-start">
        <ResultCard profile={profile} variant="intro" />
        <ButtonLink href="/test" className="mt-4 lg:w-full">내 유형도 알아보기</ButtonLink>
      </aside>
      <div className="mt-10 flex flex-col gap-10 lg:mt-0 lg:gap-14">
        <SummarySection profile={profile} />
        <TraitsSection profile={profile} />
        <StrengthsSection profile={profile} />
        <CareersSection profile={profile} />
        <MatchesSection matches={matches} />
        <TipsSection profile={profile} />
        <nav aria-label="다른 유형" className="flex justify-between border-t border-line pt-6">
          <Link href={`/types/${prev.code}`} className="inline-flex h-11 items-center text-label font-semibold hover:underline">
            &lt; {prev.code} {prev.nickname}
          </Link>
          <Link href={`/types/${next.code}`} className="inline-flex h-11 items-center text-label font-semibold hover:underline">
            {next.code} {next.nickname} &gt;
          </Link>
        </nav>
      </div>
    </div>
  );
}
