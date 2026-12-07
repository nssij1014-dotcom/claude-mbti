"use client";
// 지난 방문에서 저장하지 못한 결과(typelog_pending)를 다음 방문 시 다시 보낸다 (PRD 4.5).

import { useEffect } from "react";
import { clearPending, getPending, saveLastResult } from "@/lib/client-state";
import { IS_STATIC_EXPORT, withBase } from "@/lib/deploy";
import { submitResult } from "@/lib/submit";

export function PendingSubmitter() {
  useEffect(() => {
    if (IS_STATIC_EXPORT) return; // 정적 배포에는 저장 API가 없다
    if (window.location.pathname.startsWith(withBase("/test"))) return; // 테스트 화면은 자체 재시도
    const pending = getPending();
    if (!pending || !navigator.onLine) return;
    submitResult(pending, "", 8000).then((out) => {
      if (out.kind === "ok") {
        saveLastResult({ shareId: out.data.shareId, typeCode: out.data.typeCode });
        clearPending();
      } else if (out.kind === "invalid") clearPending();
    });
  }, []);
  return null;
}
