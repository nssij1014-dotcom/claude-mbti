"use client";
// 테스트 이탈 확인 (PRD S-02): 응답이 1개 이상일 때 Q1에서 나가려 하면 노출, 기본 동작은 "계속하기"

import { useRef } from "react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { COPY } from "@/lib/copy";

export function ExitConfirm({ open, onCancel, onExit }: { open: boolean; onCancel: () => void; onExit: () => void }) {
  const stayRef = useRef<HTMLButtonElement>(null);
  return (
    <Sheet open={open} onOpenChange={(o) => !o && onCancel()} title={COPY.exitConfirmTitle} description={COPY.exitConfirmBody} hideClose role="alertdialog" initialFocusRef={stayRef}>
      <div className="flex flex-col gap-2">
        <Button ref={stayRef} className="lg:w-full" onClick={onCancel}>계속하기</Button>
        <Button variant="text" className="self-center" onClick={onExit}>나가기</Button>
      </div>
    </Sheet>
  );
}
