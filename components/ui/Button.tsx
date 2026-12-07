// 버튼 (PRD 5.2 컴포넌트 규칙): Primary 56px(데스크톱 52px), Secondary 48px, 텍스트 버튼 44px
// Primary = 옐로우 면 + 잉크 테두리·글자(옐로우는 글자색으로 쓰지 않는다), Secondary = 잉크 선, Text = 밑줄 링크

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

type Variant = "primary" | "secondary" | "text";

const base =
  "inline-flex items-center justify-center gap-2 select-none transition-[background-color,color,border-color] duration-150 disabled:cursor-not-allowed";
const variants: Record<Variant, string> = {
  primary:
    "h-14 lg:h-[52px] w-full lg:w-auto lg:min-w-60 px-8 rounded-btn border-[1.5px] border-fg bg-accent text-fg text-base font-extrabold tracking-[-0.01em] hover:bg-accent-hover active:bg-fg active:text-bg disabled:border-disabled disabled:bg-bg-subtle disabled:text-fg-muted",
  secondary:
    "h-12 px-6 rounded-btn border-[1.5px] border-fg bg-transparent text-fg text-label font-bold hover:bg-fg hover:text-bg active:bg-primary-pressed active:text-bg disabled:border-disabled disabled:text-fg-muted disabled:hover:bg-transparent",
  text: "ink-link h-11 px-2 text-label font-bold text-fg disabled:text-fg-muted disabled:no-underline",
};

export function buttonClass(variant: Variant = "primary", extra?: string) {
  return cn(base, variants[variant], extra);
}

function Spinner() {
  return (
    <svg className="size-5 animate-spin" viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeOpacity="0.3" strokeWidth="3" />
      <path d="M21 12a9 9 0 0 0-9-9" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Button({
  variant = "primary",
  loading,
  className,
  children,
  ...props
}: ComponentProps<"button"> & { variant?: Variant; loading?: boolean }) {
  return (
    <button
      type="button"
      {...props}
      aria-busy={loading || undefined}
      disabled={props.disabled || loading}
      className={buttonClass(variant, className)}
    >
      {loading && <Spinner />}
      {children}
    </button>
  );
}

export function ButtonLink({
  variant = "primary",
  className,
  children,
  ...props
}: ComponentProps<typeof Link> & { variant?: Variant; children: ReactNode }) {
  return (
    <Link {...props} className={buttonClass(variant, className)}>
      {children}
    </Link>
  );
}
