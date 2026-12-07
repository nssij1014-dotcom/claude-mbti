"use client";
// 결과 저장 API 실패 시 로컬 판정 결과를 보여 주고 2·4·8초 간격으로 재시도 (PRD 4.5)

import { useCallback, useEffect, useRef, useState } from "react";
import type { Scores } from "@core/judge";
import type { SubmitResultRequest } from "@core/schemas/api";
import type { TypeProfile } from "@core/schemas/content";
import type { TypeCode } from "@core/types";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { ResultView, type PendingState } from "@/components/result/ResultView";
import type { MatchInfo } from "@/components/result/TypeSections";
import { RETRY_DELAYS_MS } from "@/lib/constants";
import { loadTypeProfile } from "@/lib/content-client";
import { submitResult } from "@/lib/submit";

export function PendingResult({
  typeCode,
  scores,
  request,
  onSaved,
}: {
  typeCode: TypeCode;
  scores: Scores;
  request: SubmitResultRequest;
  onSaved: (shareId: string, typeCode: TypeCode) => void;
}) {
  const [profile, setProfile] = useState<TypeProfile | null>(null);
  const [matches, setMatches] = useState<MatchInfo[]>([]);
  const [status, setStatus] = useState<"retrying" | "failed">("retrying");
  const runId = useRef(0);

  useEffect(() => {
    loadTypeProfile(typeCode).then(async (p) => {
      setProfile(p);
      const others = await Promise.all(p.goodMatches.map((m) => loadTypeProfile(m.code)));
      setMatches(p.goodMatches.map((m, i) => ({ code: m.code, nickname: others[i]!.nickname, reason: m.reason })));
    });
  }, [typeCode]);

  const run = useCallback(async () => {
    const id = ++runId.current;
    setStatus("retrying");
    for (const delay of RETRY_DELAYS_MS) {
      await new Promise((r) => setTimeout(r, delay));
      if (id !== runId.current) return;
      const out = await submitResult(request, typeCode, 5000);
      if (out.kind === "ok") return onSaved(out.data.shareId, out.data.typeCode);
      if (out.kind === "invalid") break;
    }
    if (id === runId.current) setStatus("failed");
  }, [request, typeCode, onSaved]);

  useEffect(() => {
    void run();
    const ids = runId;
    return () => {
      ids.current++;
    };
  }, [run]);

  const pending: PendingState = status === "retrying" ? { status } : { status, retry: () => void run() };

  return (
    <>
      <SiteHeader />
      <main id="main">
        {profile ? (
          <ResultView profile={profile} scores={scores} shareId={null} matches={matches} mode="owner" pending={pending} animate />
        ) : (
          <div className="container-result page-x pt-5" aria-hidden="true">
            <div className="skeleton h-[480px] rounded-[24px]" />
          </div>
        )}
      </main>
      <SiteFooter />
    </>
  );
}
