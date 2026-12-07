import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { COPY } from "@/lib/copy";

export function ErrorScreen({ kind }: { kind: "404" | "500" }) {
  return (
    <div className="container-test page-x flex flex-col items-center py-16 text-center">
      <svg viewBox="0 0 160 160" className="size-40" aria-hidden="true">
        <rect width="160" height="160" rx="48" className="fill-bg-subtle" />
        <circle cx="80" cy="70" r="30" className="fill-primary-soft" />
        <circle cx="70" cy="66" r="4" className="fill-primary" />
        <circle cx="90" cy="66" r="4" className="fill-primary" />
        <path d="M70 82q10-6 20 0" fill="none" className="stroke-primary" strokeWidth="3" strokeLinecap="round" />
        <path d="M40 128q20-14 40 0t40 0" fill="none" className="stroke-line-strong" strokeWidth="3" strokeDasharray="6 6" />
      </svg>
      <h1 className="mt-6 text-h1 font-bold lg:text-h1-lg">{kind === "404" ? COPY.notFound : COPY.serverError}</h1>
      <p className="mt-2 text-body text-fg-muted">
        {kind === "404" ? "링크가 잘못되었거나 삭제된 결과예요." : "잠시 후 다시 시도해 주세요."}
      </p>
      <ButtonLink href="/test" className="mt-8">나도 테스트하기</ButtonLink>
      <Link href="/" className="mt-2 inline-flex h-11 items-center text-label font-semibold text-primary hover:underline">홈으로 가기</Link>
    </div>
  );
}
