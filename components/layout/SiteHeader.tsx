"use client";
// 글로벌 헤더 (PRD 5.1): 모바일 56px + 햄버거 슬라이드 패널, 태블릿 이상 64px + 텍스트 메뉴

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { IS_STATIC_EXPORT } from "@/lib/deploy";
import { AuthButton } from "./AuthButton";

// 정적 배포에는 통계 페이지가 없다.
const withoutStats = (items: { href: string; label: string }[]) => (IS_STATIC_EXPORT ? items.filter((m) => m.href !== "/stats") : items);

const MENU = withoutStats([
  { href: "/types", label: "유형 소개" },
  { href: "/stats", label: "통계" },
  { href: "/about", label: "이용 안내" },
]);

const PANEL = withoutStats([
  { href: "/test", label: "테스트 시작" },
  { href: "/types", label: "16유형 소개" },
  { href: "/stats", label: "유형 분포 통계" },
  { href: "/about", label: "이용 안내" },
  { href: "/privacy", label: "개인정보 처리 안내" },
]);

export function Logo() {
  return (
    <Link href="/" className="flex items-center gap-2.5 text-[20px] font-black tracking-[-0.04em]" aria-label="TypeLog 홈">
      <svg viewBox="0 0 28 28" className="size-7" aria-hidden="true">
        <rect width="28" height="28" rx="4" className="fill-accent" />
        <circle cx="10" cy="10" r="3.5" className="fill-fg" />
        <rect x="15.5" y="6.5" width="7" height="7" rx="1" className="fill-fg" />
        <path d="M10 15.5l4 6.5H6z" className="fill-fg" />
        <path d="M19 22c-3-2-4.5-3.5-4.5-5a2 2 0 0 1 4.5-.8 2 2 0 0 1 4.5.8c0 1.5-1.5 3-4.5 5z" className="fill-fg" />
      </svg>
      TypeLog
    </Link>
  );
}

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-fg bg-bg">
      <div className="container-wide page-x flex h-16 items-center justify-between md:h-[72px]">
        <Logo />
        <nav aria-label="주 메뉴" className="hidden items-center gap-8 md:flex">
          {MENU.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              aria-current={pathname.startsWith(m.href) ? "page" : undefined}
              className={cn(
                "text-label font-bold underline-offset-[6px] hover:underline",
                pathname.startsWith(m.href) && "underline decoration-2",
              )}
            >
              {m.label}
            </Link>
          ))}
          <AuthButton />
          <Link href="/test" className={buttonClass("secondary", "h-10 px-5")}>테스트 시작</Link>
        </nav>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="-mr-3 grid size-12 place-items-center md:hidden" aria-label="메뉴 열기">
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="anim-fade fixed inset-0 z-50 bg-fg/40" />
            <Dialog.Content className="anim-panel fixed inset-y-0 right-0 z-50 flex w-[85%] max-w-[360px] flex-col border-l-2 border-fg bg-bg px-6 pb-6 pt-3 outline-none">
              <div className="flex items-center justify-between">
                <Dialog.Title className="sr-only">메뉴</Dialog.Title>
                <Logo />
                <Dialog.Close className="-mr-3 grid size-12 place-items-center" aria-label="메뉴 닫기">
                  <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </Dialog.Close>
              </div>
              <Dialog.Description className="sr-only">사이트 메뉴</Dialog.Description>
              <nav aria-label="모바일 메뉴" className="mt-10 flex flex-col">
                {PANEL.map((m) => (
                  <Link key={m.href} href={m.href} className="flex min-h-14 items-center border-b border-line text-h2 font-extrabold tracking-[-0.025em]">
                    {m.label}
                  </Link>
                ))}
              </nav>
              <AuthButton className="mt-6" />
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
