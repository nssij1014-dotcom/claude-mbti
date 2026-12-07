// 유형 콘텐츠 섹션 (PRD F-06 / S-09): 특징, 강점·약점, 추천 직업, 잘 맞는 유형, 성장 팁

import Link from "next/link";
import type { TypeProfile } from "@core/schemas/content";
import { COPY } from "@/lib/copy";
import { List } from "./List";
import { StrengthTabs } from "./StrengthTabs";

export type MatchInfo = { code: string; nickname: string; reason: string };

const H2 = "text-h2 font-bold lg:text-h2-lg";

export function TraitsSection({ profile }: { profile: TypeProfile }) {
  return (
    <section aria-labelledby="traits-title">
      <h2 id="traits-title" className={H2}>이런 특징이 있어요</h2>
      <ul className="mt-4 flex flex-col gap-3">
        {profile.traits.map((t) => (
          <li key={t.title} className="rounded-card bg-bg-subtle p-5 lg:p-6">
            <h3 className="text-h3 font-semibold lg:text-h3-lg">{t.title}</h3>
            <p className="mt-1 text-body text-fg">{t.body}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function StrengthsSection({ profile }: { profile: TypeProfile }) {
  return (
    <section aria-labelledby="sw-title">
      <h2 id="sw-title" className={H2}>강점과 약점</h2>
      <div className="mt-4 md:hidden">
        <StrengthTabs strengths={profile.strengths} weaknesses={profile.weaknesses} />
      </div>
      <div className="mt-4 hidden gap-3 md:grid md:grid-cols-2">
        <List title="강점" items={profile.strengths} />
        <List title="약점" items={profile.weaknesses} />
      </div>
    </section>
  );
}

export function CareersSection({ profile }: { profile: TypeProfile }) {
  return (
    <section aria-labelledby="careers-title">
      <h2 id="careers-title" className={H2}>이런 일에서 빛나요</h2>
      <ul className="mt-4 grid grid-cols-2 gap-3">
        {profile.careers.map((c) => (
          <li key={c.name} className="rounded-card border border-line p-4">
            <p className="text-h3 font-semibold">{c.name}</p>
            <p className="mt-1 text-caption text-fg-muted">{c.reason}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-caption text-fg-muted">{COPY.careerNote}</p>
    </section>
  );
}

export function MatchesSection({ matches }: { matches: MatchInfo[] }) {
  return (
    <section aria-labelledby="matches-title">
      <h2 id="matches-title" className={H2}>잘 맞는 유형</h2>
      <ul className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {matches.map((m) => (
          <li key={m.code}>
            <Link href={`/types/${m.code}`} className="block h-full rounded-card border border-line p-4 hover:bg-bg-subtle">
              <p className="text-h3 font-bold">
                {m.code} <span className="text-label font-semibold text-fg-muted">{m.nickname}</span>
              </p>
              <p className="mt-1 text-caption text-fg-muted">{m.reason}</p>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function TipsSection({ profile }: { profile: TypeProfile }) {
  return (
    <section aria-labelledby="tips-title">
      <h2 id="tips-title" className={H2}>성장 팁</h2>
      <ol className="mt-4 flex flex-col gap-3">
        {profile.growthTips.map((t, i) => (
          <li key={t} className="flex gap-3 rounded-card bg-bg-subtle p-4 text-body">
            <span className="grid size-7 shrink-0 place-items-center rounded-full bg-primary text-label font-bold text-white" aria-hidden="true">{i + 1}</span>
            {t}
          </li>
        ))}
      </ol>
    </section>
  );
}

export function SummarySection({ profile, title }: { profile: TypeProfile; title?: string }) {
  return (
    <section aria-labelledby="summary-title">
      <h2 id="summary-title" className={H2}>{title ?? `${profile.code}는 이런 사람이에요`}</h2>
      <p className="mt-3 text-body">{profile.summary}</p>
    </section>
  );
}
