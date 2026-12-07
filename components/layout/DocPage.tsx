// 문서형 페이지 레이아웃 (PRD S-10): 단일 칼럼 최대 720px, 목차 앵커

import type { ReactNode } from "react";

export function DocPage({ title, toc, children }: { title: string; toc: { id: string; label: string }[]; children: ReactNode }) {
  return (
    <article className="container-result page-x pt-8 lg:pt-12">
      <h1 className="text-h1 font-bold lg:text-h1-lg">{title}</h1>
      <nav aria-label="목차" className="mt-5 rounded-card bg-bg-subtle p-5">
        <ol className="flex flex-col gap-1 text-label">
          {toc.map((t, i) => (
            <li key={t.id}>
              <a href={`#${t.id}`} className="inline-flex h-9 items-center text-primary hover:underline">{i + 1}. {t.label}</a>
            </li>
          ))}
        </ol>
      </nav>
      <div className="doc mt-8 flex flex-col gap-10 [&_h2]:text-h2 [&_h2]:font-bold [&_h2]:lg:text-h2-lg [&_li]:mt-1 [&_p]:mt-3 [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:pl-5">
        {children}
      </div>
    </article>
  );
}
