// 랜딩 (PRD S-01). 히어로는 정적 렌더(SSG), 참여 수·TOP3·지난 결과·이어하기는 클라이언트에서 채운다.

import { HeroCta } from "@/components/landing/HeroCta";
import { ParticipantsChip, TopTypes } from "@/components/landing/StatsTeaser";
import { TypeMiniCard } from "@/components/types/TypeMiniCard";
import { getAllTypes } from "@/lib/content";
import { COPY } from "@/lib/copy";
import { emblemSvg } from "@/lib/emblem";

const STEPS = ["12개 질문에 답해요", "16가지 유형 중 내 유형 확인", "이미지로 저장하고 친구와 비교"];

export default function LandingPage() {
  const types = getAllTypes();
  const nicknames = Object.fromEntries(types.map((t) => [t.code, t.nickname]));
  const collage = ["INTJ", "ENFP", "ISFJ", "ESTP"].map((c) => types.find((t) => t.code === c)!);

  return (
    <>
      <section className="container-result page-x flex flex-col items-center pt-8 text-center lg:pt-14">
        <div className="grid h-[200px] w-[240px] grid-cols-[94px_94px] content-center justify-center gap-3" aria-hidden="true">
          {collage.map((t, i) => (
            <div
              key={t.code}
              className="size-[94px]"
              style={{ transform: `rotate(${[-6, 4, 5, -4][i]}deg)` }}
              dangerouslySetInnerHTML={{ __html: emblemSvg(t.code, t.theme).replace("<svg ", '<svg style="width:100%;height:100%" ') }}
            />
          ))}
        </div>
        <h1 className="mt-8 text-h1 font-bold lg:text-h1-lg">
          {COPY.heroTitle[0]}
          <br />
          {COPY.heroTitle[1]}
        </h1>
        <p className="mt-2 text-body text-fg-muted">{COPY.heroSub}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-2">
          <span className="inline-flex h-7 items-center gap-1 rounded-[14px] bg-bg-subtle px-3 text-caption font-semibold">
            <svg viewBox="0 0 16 16" className="size-4 text-primary" aria-hidden="true"><circle cx="8" cy="8.5" r="5.5" fill="none" stroke="currentColor" strokeWidth="1.6" /><path d="M8 5.5v3l2 1.5M6.5 1.5h3" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" fill="none" /></svg>
            {COPY.metaDuration}
          </span>
          <ParticipantsChip />
        </div>
        <HeroCta nicknames={nicknames} />
      </section>

      <section aria-labelledby="steps-title" className="container-result page-x mt-14">
        <h2 id="steps-title" className="text-h2 font-bold lg:text-h2-lg">이렇게 진행돼요</h2>
        <ol className="mt-4 grid gap-3 md:grid-cols-3">
          {STEPS.map((s, i) => (
            <li key={s} className="flex items-center gap-3 rounded-card bg-bg-subtle p-5 md:flex-col md:items-start">
              <span className="grid size-8 shrink-0 place-items-center rounded-full bg-primary text-label font-bold text-white" aria-hidden="true">{i + 1}</span>
              <span className="text-body font-semibold">{s}</span>
            </li>
          ))}
        </ol>
      </section>

      <TopTypes nicknames={nicknames} />

      <section aria-labelledby="types-title" className="container-result page-x mt-14">
        <h2 id="types-title" className="text-h2 font-bold lg:text-h2-lg">16가지 유형 둘러보기</h2>
        <ul className="mt-4 grid grid-cols-4 gap-2">
          {types.map((t) => (
            <li key={t.code}><TypeMiniCard profile={t} size="sm" /></li>
          ))}
        </ul>
      </section>
    </>
  );
}
