// 프로그레스 바 (PRD F-03): 진행률 = 응답 완료 수 / 12 (소수점 버림), 이전으로 가도 줄지 않는다.

import { QUESTIONS_PER_SET } from "@core/types";

export function ProgressBar({ answered }: { answered: number }) {
  const pct = Math.floor((answered / QUESTIONS_PER_SET) * 100);
  return (
    <div
      role="progressbar"
      aria-label="테스트 진행률"
      aria-valuemin={0}
      aria-valuemax={QUESTIONS_PER_SET}
      aria-valuenow={answered}
      aria-valuetext={`${QUESTIONS_PER_SET}문항 중 ${answered}문항 완료`}
      className="h-1.5 w-full overflow-hidden rounded-[3px] bg-track"
    >
      <div className="h-full rounded-[3px] bg-primary transition-[width] duration-250 ease-out" style={{ width: `${pct}%` }} />
      <span className="sr-only">{pct}%</span>
    </div>
  );
}
