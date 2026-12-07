// 랜딩 (PRD S-01). 히어로는 정적 렌더(SSG), 참여 수·TOP3·지난 결과·이어하기는 클라이언트에서 채운다.

import { HeroCta } from "@/components/landing/HeroCta";
import { ParticipantsChip, TopTypes } from "@/components/landing/StatsTeaser";
import { TypeMiniCard } from "@/components/types/TypeMiniCard";
import { getAllTypes } from "@/lib/content";
import { COPY } from "@/lib/copy";
import { emblemMarkSvg } from "@/lib/emblem";

const STEPS = ["12개 질문에 답해요", "16가지 유형 중 내 유형 확인", "이미지로 저장하고 친구와 비교"];

export default function LandingPage() {
  const types = getAllTypes();
  const nicknames = Object.fromEntries(types.map((t) => [t.code, t.nickname]));
  const collage = ["INTJ", "ENFP", "ISFJ", "ESTP"].map((c) => types.find((t) => t.code === c)!);

  return (
    <>
      <section className="container-wide page-x grid gap-10 pt-12 md:pt-20 lg:grid-cols-[minmax(0,1fr)_340px] lg:items-end lg:gap-12 lg:pt-28">
        <div className="anim-rise">
          <h1 className="text-display-sm font-black sm:text-display lg:text-display-lg">
            {COPY.heroTitle[0]}
            <br />
            {COPY.heroTitle[1]}
          </h1>
          <p className="mt-6 max-w-[30ch] text-h3 text-fg-muted lg:text-h3-lg">{COPY.heroSub}</p>
          <div className="mt-6 flex flex-wrap items-center gap-2">
            <span className="inline-flex h-7 items-center rounded-full border border-fg/25 px-3 text-caption font-bold">{COPY.metaDuration}</span>
            <ParticipantsChip />
          </div>
          <HeroCta nicknames={nicknames} />
        </div>
        {/* 4개 지표를 도형으로 나타낸 엠블럼 — 옐로우 지면 위 잉크 */}
        <div className="anim-rise grid aspect-square w-full max-w-[340px] grid-cols-2 gap-6 rounded-card bg-accent p-8 text-fg [animation-delay:120ms] max-lg:max-w-[280px] max-lg:gap-4 max-lg:p-6" aria-hidden="true">
          {collage.map((t) => (
            <div key={t.code} className="flex flex-col items-start justify-between">
              <div className="w-full" dangerouslySetInnerHTML={{ __html: emblemMarkSvg(t.code, "currentColor").replace("<svg ", '<svg style="width:100%;height:auto;display:block" ') }} />
              <span className="mt-2 text-label font-black tracking-[0.02em]">{t.code}</span>
            </div>
          ))}
        </div>
      </section>

      <section aria-labelledby="steps-title" className="container-wide page-x mt-28 lg:mt-40">
        <h2 id="steps-title" className="text-h2 font-extrabold lg:text-h2-lg">이렇게 진행돼요</h2>
        <ol className="mt-8 grid gap-0 md:grid-cols-3 md:gap-10">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-baseline gap-5 border-t border-fg py-6 md:flex-col md:gap-4">
              <span className="text-display-sm font-black leading-none lg:text-display" aria-hidden="true">{i + 1}</span>
              <span className="text-h3 font-bold lg:text-h3-lg">{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <TopTypes nicknames={nicknames} />

      <section aria-labelledby="types-title" className="container-wide page-x mt-28 lg:mt-40">
        <h2 id="types-title" className="text-h2 font-extrabold lg:text-h2-lg">16가지 유형 둘러보기</h2>
        <ul className="mt-8 grid grid-cols-4 border-l border-t border-line md:grid-cols-8">
          {types.map((t) => (
            <li key={t.code} className="border-b border-r border-line"><TypeMiniCard profile={t} size="sm" /></li>
          ))}
        </ul>
      </section>
    </>
  );
}
