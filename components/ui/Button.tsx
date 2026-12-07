// 버튼 (PRD 5.2 컴포넌트 규칙): Primary 56px(데스크톱 52px), Secondary 48px, 텍스트 버튼 44px

import Link from "next/link";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "./cn";

type Variant = "primary" | "secondary" | "text";

const base =
  "inline-flex items-center justify-center gap-2 select-none transition-[background-color,transform,filter] duration-100 disabled:cursor-not-allowed";
const variants: Record<Variant, string> = {
  primary:
    "h-14 lg:h-[52px] w-full lg:w-auto lg:min-w-60 px-6 rounded-btn bg-primary text-white text-base font-bold hover:brightness-95 active:bg-primary-pressed active:scale-[0.98] disabled:bg-disabled disabled:text-white disabled:active:scale-100 disabled:hover:brightness-100",
  secondary:
    "h-12 px-5 rounded-btn border-[1.5px] border-primary bg-bg text-primary text-label font-semibold hover:bg-primary-soft active:scale-[0.98] disabled:border-disabled disabled:text-disabled",
  text: "h-11 px-2 text-label font-semibold text-primary hover:underline disabled:text-disabled",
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
