"use client";
// 문항 데이터(청크) 로드 실패 (PRD S-02 오류 상태)

import { Button } from "@/components/ui/Button";
import { COPY } from "@/lib/copy";

export default function TestError({ reset }: { error: Error; reset: () => void }) {
  return (
    <div className="container-test page-x flex min-h-dvh flex-col items-center justify-center gap-4 text-center">
      <h1 className="text-h2 font-bold">{COPY.chunkError}</h1>
      <Button onClick={() => (typeof reset === "function" ? reset() : window.location.reload())}>다시 시도</Button>
    </div>
  );
}
