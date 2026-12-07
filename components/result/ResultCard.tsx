// 결과 카드 (PRD S-04, S-05, S-09). 그룹 테마 색 배경, 그 자체로 캡처해도 완결된 정보를 담는다.

import type { CSSProperties } from "react";
import type { TypeProfile } from "@core/schemas/content";
import { cn } from "@/components/ui/cn";
import { withBase } from "@/lib/deploy";
import { GROUP_LABELS } from "@/lib/groups";

export function themeVars(profile: TypeProfile): CSSProperties {
  return {
    "--theme-primary": profile.theme.primary,
    "--theme-soft": profile.theme.soft,
    "--theme-on": profile.theme.onPrimary,
  } as CSSProperties;
}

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
      style={themeVars(profile)}
      className="flex flex-col items-center rounded-[24px] bg-[var(--theme-primary)] px-6 py-8 text-center text-[var(--theme-on)]"
      aria-labelledby="result-code"
    >
      {lead && <p className="text-caption opacity-90">{lead}</p>}
      <h1 id="result-code" className={cn("font-extrabold tracking-[0.04em]", compact ? "text-h1 lg:text-h1-lg" : "text-display-sm sm:text-display lg:text-display-lg")}>
        <span className="sr-only">{`${spelled}, ${profile.nickname}`}</span>
        <span aria-hidden="true" className="inline-flex">
          {profile.code.split("").map((ch, i) => (
            <span key={i} className={animate ? "anim-rise" : undefined} style={animate ? { animationDelay: `${i * 80}ms` } : undefined}>
              {ch}
            </span>
          ))}
          {compact && <span className="ml-2 font-bold">· {profile.nickname}</span>}
        </span>
      </h1>
      {!compact && <p aria-hidden="true" className="mt-1 text-h2 font-bold lg:text-h2-lg">{profile.nickname}</p>}
      <img
        src={withBase(profile.illustration.src)}
        alt={profile.illustration.alt}
        width={compact ? 140 : 200}
        height={compact ? 140 : 200}
        className={cn("my-5 rounded-[40px]", compact ? "size-[140px]" : "size-[200px]")}
      />
      <p className="text-body">{profile.tagline}</p>
      <ul className="mt-4 flex flex-wrap justify-center gap-2" aria-label="키워드">
        {profile.keywords.map((k) => (
          <li key={k} className="inline-flex h-7 items-center rounded-[14px] bg-white/20 px-3 text-caption font-semibold">#{k}</li>
        ))}
      </ul>
      {!compact && (
        <p className="mt-4 text-caption font-semibold opacity-95">
          {GROUP_LABELS[profile.group].label}({profile.group})
        </p>
      )}
    </section>
  );
}
