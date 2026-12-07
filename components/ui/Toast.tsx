"use client";
// 토스트 (PRD 5.2): 하단 중앙, 성공·정보 2초 / 오류 4초 후 자동 닫힘. 중요한 정보는 화면에도 남긴다.

import { create } from "zustand";

type Tone = "success" | "error" | "info";
type ToastItem = { id: number; message: string; tone: Tone };

const useToasts = create<{ items: ToastItem[]; push: (m: string, t: Tone) => void; remove: (id: number) => void }>((set) => ({
  items: [],
  push: (message, tone) => {
    const id = Date.now() + Math.random();
    set((s) => ({ items: [...s.items.slice(-2), { id, message, tone }] }));
    setTimeout(() => set((s) => ({ items: s.items.filter((i) => i.id !== id) })), tone === "error" ? 4000 : 2000);
  },
  remove: (id) => set((s) => ({ items: s.items.filter((i) => i.id !== id) })),
}));

export const toast = {
  success: (m: string) => useToasts.getState().push(m, "success"),
  error: (m: string) => useToasts.getState().push(m, "error"),
  info: (m: string) => useToasts.getState().push(m, "info"),
};

const ICON: Record<Tone, string> = { success: "text-toast-success", error: "text-toast-error", info: "text-toast-info" };

export function Toaster() {
  const items = useToasts((s) => s.items);
  return (
    <div
      aria-live="polite"
      role="status"
      className="pointer-events-none fixed inset-x-0 z-[60] flex flex-col items-center gap-2 px-5"
      style={{ bottom: "calc(24px + env(safe-area-inset-bottom))" }}
    >
      {items.map((t) => (
        <div
          key={t.id}
          className="anim-fade flex w-full max-w-[360px] items-center gap-3 rounded-card bg-fg px-4 py-3 text-label font-semibold text-bg"
        >
          <span aria-hidden="true" className={ICON[t.tone]}>
            {t.tone === "success" ? "✓" : t.tone === "error" ? "!" : "i"}
          </span>
          {t.message}
        </div>
      ))}
    </div>
  );
}
