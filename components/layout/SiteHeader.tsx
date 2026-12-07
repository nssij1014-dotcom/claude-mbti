"use client";
// 글로벌 헤더 (PRD 5.1): 모바일 56px + 햄버거 슬라이드 패널, 태블릿 이상 64px + 텍스트 메뉴

import * as Dialog from "@radix-ui/react-dialog";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { buttonClass } from "@/components/ui/Button";
import { cn } from "@/components/ui/cn";
import { IS_STATIC_EXPORT } from "@/lib/deploy";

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
    <Link href="/" className="flex items-center gap-2 text-[19px] font-extrabold tracking-tight" aria-label="TypeLog 홈">
      <svg viewBox="0 0 28 28" className="size-7" aria-hidden="true">
        <rect width="28" height="28" rx="8" className="fill-primary" />
        <circle cx="10" cy="10" r="3.5" fill="#fff" />
        <rect x="15.5" y="6.5" width="7" height="7" rx="1.5" fill="#fff" />
        <path d="M10 15.5l4 6.5H6z" fill="#fff" />
        <path d="M19 22c-3-2-4.5-3.5-4.5-5a2 2 0 0 1 4.5-.8 2 2 0 0 1 4.5.8c0 1.5-1.5 3-4.5 5z" fill="#fff" />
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
    <header className="sticky top-0 z-40 border-b border-line/60 bg-bg/95 backdrop-blur">
      <div className="container-wide page-x flex h-14 items-center justify-between md:h-16">
        <Logo />
        <nav aria-label="주 메뉴" className="hidden items-center gap-6 md:flex">
          {MENU.map((m) => (
            <Link
              key={m.href}
              href={m.href}
              aria-current={pathname.startsWith(m.href) ? "page" : undefined}
              className={cn("text-label font-semibold hover:underline", pathname.startsWith(m.href) && "text-primary")}
            >
              {m.label}
            </Link>
          ))}
          <Link href="/test" className={buttonClass("secondary", "h-10")}>테스트 시작</Link>
        </nav>

        <Dialog.Root open={open} onOpenChange={setOpen}>
          <Dialog.Trigger className="-mr-3 grid size-12 place-items-center md:hidden" aria-label="메뉴 열기">
            <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
              <path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
            </svg>
          </Dialog.Trigger>
          <Dialog.Portal>
            <Dialog.Overlay className="anim-fade fixed inset-0 z-50 bg-black/40" />
            <Dialog.Content className="anim-panel fixed inset-y-0 right-0 z-50 flex w-4/5 max-w-[320px] flex-col bg-bg p-5 shadow-xl outline-none">
              <div className="flex items-center justify-between">
                <Dialog.Title className="text-h3 font-semibold">메뉴</Dialog.Title>
                <Dialog.Close className="-mr-3 grid size-12 place-items-center" aria-label="메뉴 닫기">
                  <svg viewBox="0 0 24 24" className="size-6" aria-hidden="true">
                    <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  </svg>
                </Dialog.Close>
              </div>
              <Dialog.Description className="sr-only">사이트 메뉴</Dialog.Description>
              <nav aria-label="모바일 메뉴" className="mt-4 flex flex-col">
                {PANEL.map((m) => (
                  <Link key={m.href} href={m.href} className="flex h-12 items-center border-b border-line text-body font-semibold">
                    {m.label}
                  </Link>
                ))}
              </nav>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    </header>
  );
}
