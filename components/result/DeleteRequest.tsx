"use client";
// 본인 결과 삭제 요청 (PRD 7.3 Should, S-10)

import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Sheet } from "@/components/ui/Sheet";
import { toast } from "@/components/ui/Toast";
import { getAnonId } from "@/lib/client-state";
import { STORAGE_KEYS } from "@/lib/constants";
import { safeStorage } from "@/lib/storage";

export function DeleteRequest({ shareId }: { shareId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const keepRef = useRef<HTMLButtonElement>(null);

  async function confirm() {
    setBusy(true);
    try {
      const res = await fetch(`/api/results/${shareId}/delete-request`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ anonId: getAnonId() }),
      });
      if (res.status !== 202) throw new Error(String(res.status));
      safeStorage.removeItem(STORAGE_KEYS.lastResult);
      toast.success("결과를 삭제했어요");
      router.replace("/");
    } catch {
      toast.error("삭제하지 못했어요. 잠시 후 다시 시도해 주세요.");
    } finally {
      setBusy(false);
      setOpen(false);
    }
  }

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="h-11 text-caption text-fg-muted underline-offset-2 hover:underline">
        내 결과 삭제하기
      </button>
      <Sheet open={open} onOpenChange={setOpen} title="결과를 삭제할까요?" description="삭제하면 공유한 링크도 더 이상 열리지 않아요." role="alertdialog" initialFocusRef={keepRef}>
        <div className="flex flex-col gap-2">
          <Button ref={keepRef} variant="secondary" className="w-full" onClick={() => setOpen(false)}>취소</Button>
          <Button variant="text" className="self-center text-error" loading={busy} onClick={confirm}>삭제하기</Button>
        </div>
      </Sheet>
    </>
  );
}
