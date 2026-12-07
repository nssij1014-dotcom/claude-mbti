// 결과 페이지 (PRD F-06, F-10, S-04, S-05). SSR로 결과 카드를 즉시 그리고 공유 미리보기 OG 메타를 동적으로 만든다.

import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SHARE_ID_RE } from "@core/schemas/api";
import { ResultScreen } from "@/components/result/ResultScreen";
import { getTypeProfile } from "@/lib/content";
import { COPY } from "@/lib/copy";
import { findResult } from "@/lib/server/results";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ shareId: string }> };

async function load(shareId: string) {
  if (!SHARE_ID_RE.test(shareId)) return null;
  return findResult(shareId);
}

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { shareId } = await params;
  const result = await load(shareId);
  if (!result) return { title: COPY.notFound };
  const profile = getTypeProfile(result.typeCode);
  const title = `나는 ${profile.code} · ${profile.nickname}`;
  const description = `${profile.tagline} ${COPY.ogSuffix}`;
  const image = { url: `/api/og/${shareId}?format=og`, width: 1200, height: 630, alt: `${profile.code} ${profile.nickname} 결과 카드` };
  return {
    title,
    description,
    robots: { index: false, follow: true },
    openGraph: { title, description, images: [image], url: `/result/${shareId}` },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
  };
}

export default async function ResultPage({ params }: Params) {
  const { shareId } = await params;
  const result = await load(shareId);
  if (!result) notFound();

  const profile = getTypeProfile(result.typeCode);
  const matches = profile.goodMatches.map((m) => ({ code: m.code, nickname: getTypeProfile(m.code).nickname, reason: m.reason }));

  return (
    <Suspense>
      <ResultScreen profile={profile} scores={result.scores} shareId={result.shareId} matches={matches} />
    </Suspense>
  );
}
