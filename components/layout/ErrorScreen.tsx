import Link from "next/link";
import { ButtonLink } from "@/components/ui/Button";
import { COPY } from "@/lib/copy";

export function ErrorScreen({ kind }: { kind: "404" | "500" }) {
  return (
    <div className="container-result page-x flex flex-col items-start pb-8 pt-16 lg:pt-24">
      <p className="text-mega font-black leading-none tracking-[-0.04em] lg:text-mega-lg" aria-hidden="true">
        <span className="bg-accent px-2">{kind}</span>
      </p>
      <h1 className="mt-10 text-h1 font-extrabold lg:text-h1-lg">{kind === "404" ? COPY.notFound : COPY.serverError}</h1>
      <p className="mt-3 text-body text-fg-muted">
        {kind === "404" ? "링크가 잘못되었거나 삭제된 결과예요." : "잠시 후 다시 시도해 주세요."}
      </p>
      <ButtonLink href="/test" className="mt-10">나도 테스트하기</ButtonLink>
      <Link href="/" className="ink-link mt-3 inline-flex h-11 items-center text-label font-bold">홈으로 가기</Link>
    </div>
  );
}
