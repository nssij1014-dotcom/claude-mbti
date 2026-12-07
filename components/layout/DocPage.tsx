// 문서형 페이지 레이아웃 (PRD S-10): 단일 칼럼 최대 720px, 목차 앵커

import type { ReactNode } from "react";

export function DocPage({ title, toc, children }: { title: string; toc: { id: string; label: string }[]; children: ReactNode }) {
  return (
    <article className="container-result page-x pt-12 lg:pt-20">
      <h1 className="text-display-sm font-black lg:text-display-lg">{title}</h1>
      <nav aria-label="목차" className="mt-10 border-y border-fg py-4">
        <ol className="flex flex-col text-body font-bold">
          {toc.map((t, i) => (
            <li key={t.id}>
              <a href={`#${t.id}`} className="flex h-11 items-center gap-4 underline-offset-4 hover:underline">
                <span className="w-5 text-fg-muted">{i + 1}</span>
                {t.label}
              </a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="doc mt-14 flex max-w-[64ch] flex-col gap-14 [&_h2]:text-h2 [&_h2]:font-extrabold [&_h2]:lg:text-h2-lg [&_li]:mt-2 [&_p]:mt-4 [&_ul]:mt-4 [&_ul]:list-disc [&_ul]:pl-5 [&_ul]:marker:text-fg-muted">
        {children}
      </div>
    </article>
  );
}
