"use client";
// 바텀 시트(모바일) / 모달(태블릿 이상) — Radix Dialog로 포커스 트랩, Esc·배경 탭·✕로 닫기 (PRD 5.2, 5.7 2.5.7)

import * as Dialog from "@radix-ui/react-dialog";
import type { ReactNode, RefObject } from "react";
import { cn } from "./cn";

export function Sheet({
  open,
  onOpenChange,
  title,
  description,
  children,
  className,
  hideClose,
  initialFocusRef,
  role,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  hideClose?: boolean;
  /** 열릴 때 포커스를 받을 요소(기본: 첫 포커스 가능 요소) */
  initialFocusRef?: RefObject<HTMLElement | null>;
  role?: "dialog" | "alertdialog";
}) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="anim-fade fixed inset-0 z-50 bg-fg/40" />
        <Dialog.Content
          {...(role ? { role } : {})}
          onOpenAutoFocus={(e) => {
            if (initialFocusRef?.current) {
              e.preventDefault();
              initialFocusRef.current.focus();
            }
          }}
          className={cn(
            "anim-sheet fixed inset-x-0 bottom-0 z-50 max-h-[85vh] overflow-y-auto rounded-t-sheet border-t-2 border-fg bg-bg px-6 pt-3 pb-[calc(28px+env(safe-area-inset-bottom))] outline-none",
            "md:anim-fade md:inset-x-auto md:bottom-auto md:left-1/2 md:top-1/2 md:w-[460px] md:-translate-x-1/2 md:-translate-y-1/2 md:rounded-card md:border-2 md:p-8",
            className,
          )}
        >
          <div aria-hidden="true" className="mx-auto mb-3 h-1 w-9 rounded-full bg-line md:hidden" />
          <div className="flex items-start justify-between gap-4">
            <Dialog.Title className="text-h2 font-extrabold">{title}</Dialog.Title>
            {!hideClose && (
              <Dialog.Close className="-mr-2 -mt-1 grid size-11 place-items-center rounded-full text-fg transition-colors hover:bg-accent" aria-label="닫기">
                <svg viewBox="0 0 24 24" className="size-5" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                </svg>
              </Dialog.Close>
            )}
          </div>
          {description ? (
            <Dialog.Description className="mt-1 text-body text-fg-muted">{description}</Dialog.Description>
          ) : (
            <Dialog.Description className="sr-only">{title}</Dialog.Description>
          )}
          <div className="mt-6">{children}</div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
