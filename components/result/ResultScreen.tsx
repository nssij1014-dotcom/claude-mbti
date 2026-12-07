"use client";
// /result/{shareId} 클라이언트 진입점: 방문자가 결과 생성자인지 판별해 본인/친구 모드를 고른다 (PRD F-10).
// 서버 렌더 시점에는 알 수 없으므로 친구 모드로 그리고(공유 링크 유입이 대부분), 브라우저에서 확인 후 전환한다.

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import type { Scores } from "@core/judge";
import { SHARE_CHANNELS, type ShareChannel } from "@core/api-constants";
import type { TypeProfile } from "@core/schemas/content";
import { trackOnce } from "@/lib/analytics";
import { getMyShareIds, saveReferral } from "@/lib/client-state";
import { EVENTS, STORAGE_KEYS } from "@/lib/constants";
import { safeStorage } from "@/lib/storage";
import { ResultView } from "./ResultView";
import type { MatchInfo } from "./TypeSections";

type Mode = "unknown" | "owner" | "friend";

export function ResultScreen({ profile, scores, shareId, matches }: { profile: TypeProfile; scores: Scores; shareId: string; matches: MatchInfo[] }) {
  const params = useSearchParams();
  const [mode, setMode] = useState<Mode>("unknown");
  const [animate, setAnimate] = useState(false);

  useEffect(() => {
    let alive = true;
    const decide = (m: "owner" | "friend") => {
      if (!alive) return;
      setMode(m);
      trackOnce(`result_view:${shareId}`, EVENTS.resultView, { mode: m, ref: params.get("ref") ?? undefined, ch: params.get("ch") ?? undefined });
      if (m === "owner") {
        // 결과 코드 등장 모션은 테스트 직후 첫 진입에만
        const key = `typelog_seen_${shareId}`;
        if (!sessionStorage.getItem(key)) {
          setAnimate(true);
          sessionStorage.setItem(key, "1");
        }
      } else {
        const raw = params.get("ch");
        const channel: ShareChannel = (SHARE_CHANNELS as readonly string[]).includes(raw ?? "") ? (raw as ShareChannel) : "link";
        saveReferral({ shareId, channel, typeCode: profile.code });
      }
    };

    if (getMyShareIds().includes(shareId)) return decide("owner");
    const anonId = safeStorage.getItem(STORAGE_KEYS.anonId);
    if (!anonId) return decide("friend");
    fetch(`/api/results/${shareId}`, { headers: { "X-Anon-Id": anonId } })
      .then(async (r) => (r.ok ? ((await r.json()) as { isOwner?: unknown }) : {}))
      .then((r) => decide(r.isOwner === true ? "owner" : "friend"))
      .catch(() => decide("friend"));
    return () => {
      alive = false;
    };
  }, [shareId, params, profile.code]);

  return (
    <ResultView
      profile={profile}
      scores={scores}
      shareId={shareId}
      matches={matches}
      mode={mode === "owner" ? "owner" : "friend"}
      animate={animate}
    />
  );
}
