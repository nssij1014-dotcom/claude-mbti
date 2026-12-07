"use client";
// 하단 고정 액션 바 (PRD S-04, S-05): 기준 요소가 화면 위로 사라지면 노출, 푸터 영역 진입 시 숨김. 데스크톱(≥1024px) 미노출.

import { useEffect, useState, type ReactNode, type RefObject } from "react";

export function StickyBar({ anchorRef, children, always }: { anchorRef: RefObject<HTMLElement | null>; children: ReactNode; always?: boolean }) {
  const [anchorHidden, setAnchorHidden] = useState(Boolean(always));
  const [footerVisible, setFooterVisible] = useState(false);

  useEffect(() => {
    const anchor = anchorRef.current;
    const footer = document.getElementById("site-footer");
    const ios: IntersectionObserver[] = [];
    if (anchor && !always) {
      const io = new IntersectionObserver(([e]) => setAnchorHidden(!e!.isIntersecting && e!.boundingClientRect.top < 0));
      io.observe(anchor);
      ios.push(io);
    }
    if (footer) {
      const io = new IntersectionObserver(([e]) => setFooterVisible(e!.isIntersecting));
      io.observe(footer);
      ios.push(io);
    }
    return () => ios.forEach((io) => io.disconnect());
  }, [anchorRef, always]);

  if (!anchorHidden || footerVisible) return null;
  return (
    <div className="anim-fade fixed inset-x-0 bottom-0 z-30 border-t border-line bg-bg/95 pb-safe shadow-[0_-4px_16px_rgba(0,0,0,0.06)] backdrop-blur lg:hidden">
      <div className="container-result page-x flex h-[72px] items-center gap-3">{children}</div>
    </div>
  );
}
