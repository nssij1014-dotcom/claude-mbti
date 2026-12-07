"use client";
// 브라우저에서 판정한 결과를 그릴 때 유형 콘텐츠와 궁합 유형 별칭을 동적으로 불러온다(/test 번들 예산).

import { useEffect, useState } from "react";
import type { TypeProfile } from "@core/schemas/content";
import type { TypeCode } from "@core/types";
import { loadTypeProfile } from "@/lib/content-client";
import type { MatchInfo } from "./TypeSections";

export function useTypeProfile(typeCode: TypeCode) {
  const [profile, setProfile] = useState<TypeProfile | null>(null);
  const [matches, setMatches] = useState<MatchInfo[]>([]);

  useEffect(() => {
    loadTypeProfile(typeCode).then(async (p) => {
      setProfile(p);
      const others = await Promise.all(p.goodMatches.map((m) => loadTypeProfile(m.code)));
      setMatches(p.goodMatches.map((m, i) => ({ code: m.code, nickname: others[i]!.nickname, reason: m.reason })));
    });
  }, [typeCode]);

  return { profile, matches };
}
