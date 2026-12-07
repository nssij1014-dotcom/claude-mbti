// 유형 콘텐츠 섹션 (PRD F-06 / S-09): 특징, 강점·약점, 추천 직업, 잘 맞는 유형, 성장 팁

import Link from "next/link";
import type { TypeProfile } from "@core/schemas/content";
import { COPY } from "@/lib/copy";
import { List } from "./List";
import { StrengthTabs } from "./StrengthTabs";

export type MatchInfo = { code: string; nickname: string; reason: string };

// 섹션은 지면의 꼭지처럼 잉크 선으로 시작하고, 굵은 제목으로 위계를 만든다.
const SECTION = "border-t border-fg pt-6";
const H2 = "text-h2 font-extrabold lg:text-h2-lg";

export function TraitsSection({ profile }: { profile: TypeProfile }) {
  return (
    <section aria-labelledby="traits-title" className={SECTION}>
      <h2 id="traits-title" className={H2}>이런 특징이 있어요</h2>
      <ul className="mt-6 flex flex-col gap-7">
        {profile.traits.map((t) => (
          <li key={t.title}>
            <h3 className="text-h3 font-extrabold lg:text-h3-lg">{t.title}</h3>
            <p className="mt-1.5 text-body text-fg-muted">{t.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function StrengthsSection({ profile }: { profile: TypeProfile }) {
  return (
    <section aria-labelledby="sw-title" className={SECTION}>
      <h2 id="sw-title" className={H2}>강점과 약점</h2>
      <div className="mt-6 md:hidden">
        <StrengthTabs strengths={profile.strengths} weaknesses={profile.weaknesses} />
      </div>
      <div className="mt-6 hidden gap-8 md:grid md:grid-cols-2">
        <List title="강점" items={profile.strengths} />
        <List title="약점" items={profile.weaknesses} />
      </div>
    </section>
  );
}

export function CareersSection({ profile }: { profile: TypeProfile }) {
  return (
    <section aria-labelledby="careers-title" className={SECTION}>
      <h2 id="careers-title" className={H2}>이런 일에서 빛나요</h2>
      <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-6">
        {profile.careers.map((c) => (
          <li key={c.name} className="border-t border-line pt-3">
            <p className="text-h3 font-extrabold">{c.name}</p>
            <p className="mt-1 text-label text-fg-muted">{c.reason}</p>
          </li>
        ))}
      </ul>
      <p className="mt-5 text-caption text-fg-muted">{COPY.careerNote}</p>
    </section>
  );
}

export function MatchesSection({ matches }: { matches: MatchInfo[] }) {
  return (
    <section aria-labelledby="matches-title" className={SECTION}>
      <h2 id="matches-title" className={H2}>잘 맞는 유형</h2>
      <ul className="mt-6 flex flex-col border-t border-line">
        {matches.map((m) => (
          <li key={m.code} className="border-b border-line">
            <Link href={`/types/${m.code}`} className="group flex items-start justify-between gap-4 py-5 transition-colors hover:bg-accent sm:px-3">
              <span>
                <span className="block text-h2 font-black tracking-[-0.02em]">
                  {m.code} <span className="text-label font-bold text-fg-muted group-hover:text-fg">{m.nickname}</span>
                </span>
                <span className="mt-1 block text-label text-fg-muted group-hover:text-fg">{m.reason}</span>
              </span>
              <span aria-hidden="true" className="mt-1 text-h3 font-bold">&gt;</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TipsSection({ profile }: { profile: TypeProfile }) {
  return (
    <section aria-labelledby="tips-title" className={SECTION}>
      <h2 id="tips-title" className={H2}>성장 팁</h2>
      <ol className="mt-6 flex flex-col gap-5">
        {profile.growthTips.map((t, i) => (
          <li key={t} className="flex gap-4 text-body">
            <span className="w-6 shrink-0 text-h3 font-black" aria-hidden="true">{i + 1}</span>
            {t}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function SummarySection({ profile, title }: { profile: TypeProfile; title?: string }) {
  return (
    <section aria-labelledby="summary-title" className={SECTION}>
      <h2 id="summary-title" className={H2}>{title ?? `${profile.code}는 이런 사람이에요`}</h2>
      <p className="mt-5 text-h3 font-medium lg:text-h3-lg">{profile.summary}</p>
    </section>
  );
}
