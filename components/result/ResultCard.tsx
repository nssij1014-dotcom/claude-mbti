// 결과 카드 (PRD S-04, S-05, S-09). 그 자체로 캡처해도 완결된 정보를 담는다.
// 에디토리얼 톤: 파스텔 옐로우 지면 위에 4글자 코드를 가장 크게 둔다(화면에서 가장 강한 요소는 이것 하나).

import type { TypeProfile } from "@core/schemas/content";
import { cn } from "@/components/ui/cn";
import { withBase } from "@/lib/deploy";
import { GROUP_LABELS } from "@/lib/groups";

export function ResultCard({
  profile,
  variant,
  animate,
}: {
  profile: TypeProfile;
  /** mine: 나의 유형은 / friend: 축소형 / intro: 유형 소개 */
  variant: "mine" | "friend" | "intro";
  animate?: boolean;
}) {
  const compact = variant === "friend";
  const lead = variant === "intro" ? "유형 소개" : variant === "mine" ? "나의 유형은" : null;
  const spelled = profile.code.split("").join(" ");
  return (
    <section
      className={cn("flex flex-col rounded-card bg-accent text-fg", compact ? "p-6" : "p-6 sm:p-8", animate && "anim-rise")}
      aria-labelledby="result-code"
    >
      <div className="flex items-start justify-between gap-4">
        {lead ? <p className="text-label font-bold">{lead}</p> : <span />}
        <img
          src={withBase(profile.illustration.src)}
          alt={profile.illustration.alt}
          width={compact ? 56 : 72}
          height={compact ? 56 : 72}
          className={compact ? "size-14" : "size-[72px]"}
        />
      </div>
      <h1 id="result-code" className={cn("font-black tracking-[-0.04em]", compact ? "mt-2 text-display" : "mt-4 text-mega lg:text-mega-lg")}>
        <span className="sr-only">{`${spelled}, ${profile.nickname}`}</span>
        <span aria-hidden="true">{profile.code}</span>
      </h1>
      <p aria-hidden="true" className={cn("font-extrabold tracking-[-0.025em]", compact ? "mt-1 text-h2" : "mt-2 text-h1 lg:text-h1")}>
        {profile.nickname}
      </p>
      <p className={cn("text-body", compact ? "mt-4" : "mt-6")}>{profile.tagline}</p>
      <ul className="mt-5 flex flex-wrap gap-x-3 gap-y-1" aria-label="키워드">
        {profile.keywords.map((k) => (
          <li key={k} className="text-label font-bold">#{k}</li>
        ))}
      </ul>
      {!compact && (
        <p className="mt-8 border-t border-fg pt-4 text-label font-bold">
          {GROUP_LABELS[profile.group].label}({profile.group})
        </p>
      )}
    </section>
  );
}
