"use client";
// 이어하기 모달 (PRD S-01 공통 컴포넌트): "이어서 하기"가 초기 포커스

import { useRef } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { Button } from "@/components/ui/Button";
import { COPY } from "@/lib/copy";

export function ResumeDialog({
  open,
  nextQuestion,
  answered,
  onResume,
  onRestart,
  onOpenChange,
}: {
  open: boolean;
  nextQuestion: number;
  answered: number;
  onResume: () => void;
  onRestart: () => void;
  onOpenChange: (open: boolean) => void;
}) {
  const resumeRef = useRef<HTMLButtonElement>(null);
  return (
    <Sheet open={open} onOpenChange={onOpenChange} title={COPY.resumeTitle} hideClose initialFocusRef={resumeRef}>
      <div className="flex flex-col">
        <p className="text-body">지난번에 Q{nextQuestion}까지 답했어요.</p>
        <p className="text-caption text-fg-muted">(12문항 중 {answered}개 완료)</p>
        <Button ref={resumeRef} className="mt-5 lg:w-full" onClick={onResume}>
          {COPY.resumeCta}
        </Button>
        <Button variant="text" className="mt-2 self-center" onClick={onRestart}>
          {COPY.restartCta}
        </Button>
      </div>
    </Sheet>
  );
}
